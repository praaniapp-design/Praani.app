/**
 * Membership auth: register + OTP login (mobile is prime identity).
 * PIN/DOB unlock paths are retired (410).
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { cleanPhone, isValidIndianMobile } from '../_shared/indianPhone.ts'
import { msg91PhoneMatches, verifyMsg91AccessToken } from '../_shared/msg91Widget.ts'
import { syntheticMemberEmail } from '../_shared/pinHash.ts'
import { isValidOrganizationEmail } from '../_shared/organizationEmail.ts'
import { PERSONAL_EMAIL_MESSAGE } from '../_shared/personalEmailDomains.ts'
import { WORK_EMAIL_DECLARATION_VERSION } from '../_shared/workEmailDeclaration.ts'
import { clientIp, otpRules, takeRateLimit, tooManyMessage } from '../_shared/rateLimit.ts'
import { ensureGoogleMember, memberNeedsMobile } from '../_shared/googleMember.ts'

function cleanName(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .slice(0, 80)
}

function cleanAddress(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 220)
}

function cleanEmployeeId(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 80)
}

/**
 * Fail-closed: OTP/attestation required unless explicitly disabled for local demos.
 * Accepts false / 0 / no (case-insensitive). Missing or any other value → require.
 */
function msg91OtpRequired(): boolean {
  const raw = (Deno.env.get('MSG91_REQUIRE_OTP') ?? 'true').toLowerCase().trim()
  return raw !== 'false' && raw !== '0' && raw !== 'no'
}

function randomPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  let s = ''
  for (const b of bytes) s += b.toString(16).padStart(2, '0')
  return s
}

// deno-lint-ignore no-explicit-any
type Admin = ReturnType<typeof createClient<any>>

/** Declaration fields when the person ticked the work-email box (additive columns). */
function declarationFields(body: Record<string, unknown> | null): Record<string, string> {
  if (body?.workEmailDeclared !== true) return {}
  return {
    work_email_declared_at: new Date().toISOString(),
    work_email_declaration_version: WORK_EMAIL_DECLARATION_VERSION,
  }
}

/** How long an onboarding OTP on this install can cover membership register/login. */
const OTP_ATTESTATION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

/**
 * Record MSG91-verified phone on the onboarding lead for this install.
 * MSG91 access-tokens are one-shot — attestation lets Pay Now skip a second SMS.
 */
async function recordPhoneOtpAttestation(
  admin: Admin,
  phone: string,
  installId: string | null
): Promise<void> {
  const nowIso = new Date().toISOString()
  const row = {
    mobile: phone,
    install_id: installId,
    phone_verified_at: nowIso,
    updated_at: nowIso,
    source: 'onboarding_otp',
  }
  const { data: existing, error: findErr } = await admin
    .from('onboarding_leads')
    .select('id')
    .eq('mobile', phone)
    .maybeSingle()
  if (findErr) {
    console.error('recordPhoneOtpAttestation: find failed', findErr.message)
  }
  if (existing?.id) {
    const { error: updErr } = await admin.from('onboarding_leads').update(row).eq('id', existing.id)
    if (updErr) {
      console.error('recordPhoneOtpAttestation: update failed', updErr.message)
    }
    return
  }
  const { error: insErr } = await admin.from('onboarding_leads').insert({
    ...row,
    full_name: null,
    status: 'new',
  })
  if (insErr) {
    console.error('recordPhoneOtpAttestation: insert failed', insErr.message)
  }
}

/** True when this install already proved the phone via OTP (lead or member). */
async function hasRecentPhoneOtpAttestation(
  admin: Admin,
  phone: string,
  installId: string
): Promise<boolean> {
  const id = String(installId ?? '').trim()
  if (!id || id.length < 8) return false

  // Returning member who OTP-signed-in on this install — do not demand a second SMS.
  const { data: member } = await admin
    .from('member_accounts')
    .select('last_install_id')
    .eq('username', phone)
    .maybeSingle()
  if (member && String(member.last_install_id ?? '') === id) {
    return true
  }

  const { data } = await admin
    .from('onboarding_leads')
    .select('phone_verified_at, install_id')
    .eq('mobile', phone)
    .maybeSingle()
  if (!data?.phone_verified_at || !data.install_id) return false
  if (String(data.install_id) !== id) return false
  const verifiedAt = Date.parse(String(data.phone_verified_at))
  if (!Number.isFinite(verifiedAt)) return false
  return Date.now() - verifiedAt <= OTP_ATTESTATION_MAX_AGE_MS
}

/**
 * Require a fresh MSG91 JWT, or a recent same-install onboarding attestation.
 * Returns an error response body when verification fails.
 */
async function requireMsg91OrInstallAttestation(
  admin: Admin,
  fields: {
    phone: string
    accessToken: string
    installId: string
    requireMsg91Otp: boolean
  }
): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  const token = fields.accessToken.trim()
  if (token) {
    const verified = await verifyMsg91AccessToken(token, undefined, fields.phone)
    if (!verified.ok) {
      return { ok: false, error: verified.error, status: verified.status }
    }
    if (!msg91PhoneMatches(fields.phone, verified)) {
      return { ok: false, error: 'Verified number does not match.', status: 401 }
    }
    await recordPhoneOtpAttestation(admin, fields.phone, fields.installId || null)
    return { ok: true }
  }
  if (
    fields.requireMsg91Otp &&
    (await hasRecentPhoneOtpAttestation(admin, fields.phone, fields.installId))
  ) {
    return { ok: true }
  }
  if (fields.requireMsg91Otp || token) {
    return {
      ok: false,
      error: 'Verify your mobile with OTP before continuing.',
      status: 400,
    }
  }
  return { ok: true }
}

async function mintSession(
  supabaseUrl: string,
  anonKey: string,
  email: string,
  password: string
): Promise<{ access_token: string; refresh_token: string } | null> {
  const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })
  const body = await res.json()
  if (!res.ok || !body?.access_token || !body?.refresh_token) return null
  return { access_token: body.access_token, refresh_token: body.refresh_token }
}

async function issueMember(
  admin: Admin,
  supabaseUrl: string,
  supabaseAnon: string,
  fields: {
    phone: string
    fullName: string
    organizationName?: string
    memberType?: 'corporate' | 'other'
    workEmail?: string
    pinHash?: string | null
    dobHash?: string | null
    installId?: string
    guest: { id: string } | null
  }
): Promise<
  | { error: string; status: number }
  | {
      body: {
        ok: true
        username: string
        fullName: string | null
        organizationName: string | null
        memberType: string | null
        access_token: string
        refresh_token: string
      }
    }
> {
  const password = randomPassword()
  const email = syntheticMemberEmail(fields.phone)

  const { data: existing } = await admin
    .from('member_accounts')
    .select('user_id, full_name, organization_name, member_type, pin_hash')
    .eq('username', fields.phone)
    .maybeSingle()

  // Never silent-takeover an existing username — sign in or support instead.
  if (existing?.user_id) {
    return {
      error: existing.pin_hash
        ? 'This mobile is already registered. Please sign in.'
        : 'This mobile is already registered. Please sign in or contact support.',
      status: 409,
    }
  }

  let userId = existing?.user_id ?? null
  const nowIso = new Date().toISOString()
  const pinHash = fields.pinHash ?? null
  const dobHash = fields.dobHash ?? null
  const pinSetAt = pinHash ? nowIso : null

  if (userId) {
    const { error } = await admin.auth.admin.updateUserById(userId, {
      email,
      password,
      email_confirm: true,
    })
    if (error) return { error: error.message, status: 400 }
    await admin
      .from('member_accounts')
      .update({
        full_name: fields.fullName || existing?.full_name || null,
        billing_name_confirmed: Boolean(fields.fullName),
        organization_name: fields.organizationName || existing?.organization_name || null,
        member_type: existing?.member_type ?? null,
        work_email: fields.workEmail || null,
        pin_hash: pinHash,
        dob_hash: dobHash,
        pin_set_at: pinSetAt,
        last_install_id: fields.installId || null,
        updated_at: nowIso,
      })
      .eq('user_id', userId)
  } else {
    const guest = fields.guest
    if (guest) {
      const { data: taken } = await admin
        .from('member_accounts')
        .select('username')
        .eq('user_id', guest.id)
        .maybeSingle()
      if (!taken) {
        const { error } = await admin.auth.admin.updateUserById(guest.id, {
          email,
          password,
          email_confirm: true,
        })
        if (error) return { error: error.message, status: 400 }
        userId = guest.id
      }
    }
    if (!userId) {
      const { data: created, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      })
      if (error || !created.user) {
        return { error: error?.message ?? 'Could not create account', status: 400 }
      }
      userId = created.user.id
    }

    const { error: insertErr } = await admin.from('member_accounts').upsert({
      user_id: userId,
      username: fields.phone,
      full_name: fields.fullName || null,
      billing_name_confirmed: Boolean(fields.fullName),
      organization_name: fields.organizationName || null,
      member_type: null,
      work_email: fields.workEmail || null,
      pin_hash: pinHash,
      dob_hash: dobHash,
      pin_set_at: pinSetAt,
      last_install_id: fields.installId || null,
    }, { onConflict: 'user_id' })
    if (insertErr) {
      console.error('member-auth: member insert failed', insertErr.message)
      return { error: 'Could not create your account. Try again.', status: 500 }
    }
  }

  const session = await mintSession(supabaseUrl, supabaseAnon, email, password)
  if (!session) return { error: 'Could not start a session.', status: 500 }

  const { data: profile } = await admin
    .from('member_accounts')
    .select('username, full_name, organization_name, member_type')
    .eq('user_id', userId)
    .maybeSingle()

  return {
    body: {
      ok: true,
      username: profile?.username ?? fields.phone,
      fullName: profile?.full_name ?? fields.fullName,
      organizationName: profile?.organization_name ?? null,
      memberType: profile?.member_type ?? null,
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    },
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  if (!supabaseUrl || !supabaseAnon || !serviceKey) {
    console.error('member-auth: Supabase env missing')
    return json({ error: 'Sign-in is temporarily unavailable. Try again shortly.' }, 503)
  }

  const admin = createClient(supabaseUrl, serviceKey)
  const body = await req.json().catch(() => ({}))
  const action = String(body?.action ?? '')

  async function limited(rules: Parameters<typeof takeRateLimit>[1]): Promise<Response | null> {
    const wait = await takeRateLimit(admin, rules)
    if (wait <= 0) return null
    return json({ error: tooManyMessage(wait), retryAfterSec: wait }, 429)
  }

  const authHeader = req.headers.get('Authorization')
  const authed = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: authHeader ? { Authorization: authHeader } : {} },
  })

  async function currentUser() {
    if (!authHeader) return null
    const {
      data: { user },
    } = await authed.auth.getUser()
    return user
  }

  if (action === 'me') {
    const user = await currentUser()
    if (!user) return json({ username: null })
    const { data } = await admin
      .from('member_accounts')
      .select(
        'username, full_name, organization_name, member_type, work_email, work_email_verified_at, pin_hash, billing_city, billing_state, billing_address, billing_address_line2, billing_pincode, billing_mobile, billing_employee_id, auth_email, auth_provider, reminder_mobile'
      )
      .eq('user_id', user.id)
      .maybeSingle()
    return json({
      username: data?.username ?? null,
      fullName: data?.full_name ?? null,
      organizationName: data?.organization_name ?? null,
      memberType: data?.member_type ?? null,
      workEmail: data?.work_email ?? null,
      workEmailVerified: Boolean(data?.work_email_verified_at && data?.work_email),
      workEmailVerifiedAt: data?.work_email_verified_at ?? null,
      hasPin: Boolean(data?.pin_hash),
      authEmail: data?.auth_email ?? null,
      authProvider: data?.auth_provider ?? null,
      reminderMobile: data?.reminder_mobile ?? null,
      needsMobile: data ? memberNeedsMobile(data) : false,
      billingCity: data?.billing_city ?? null,
      billingState: data?.billing_state ?? null,
      billingAddress: data?.billing_address ?? null,
      billingAddressLine2: data?.billing_address_line2 ?? null,
      billingPincode: data?.billing_pincode ?? null,
      billingMobile: data?.billing_mobile ?? null,
      billingEmployeeId: data?.billing_employee_id ?? null,
    })
  }

  if (action === 'check-phone') {
    // Rate-limit by phone (primary) and IP (secondary) to raise enumeration cost.
    const phone = cleanPhone(body?.phone)
    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    const block = await limited(otpRules('check', phone, clientIp(req), '', 2))
    if (block) return block

    const { data } = await admin
      .from('member_accounts')
      .select('pin_hash')
      .eq('username', phone)
      .maybeSingle()
    // Always return the same shape; clients still need exists/hasPin for join UX.
    // Enumeration is mitigated by phone+IP rate limits above.
    return json({
      ok: true,
      exists: Boolean(data),
      hasPin: Boolean(data?.pin_hash),
    })
  }

  /**
   * MSG91 OTP Widget — server verification.
   * Client: widget verifyOtp → JWT access-token → this action.
   * Confirms token with MSG91 AuthKey and binds it to the claimed phone.
   */
  if (action === 'verify-otp-token') {
    const phone = cleanPhone(body?.phone)
    const accessToken = String(body?.accessToken ?? body?.['access-token'] ?? '').trim()
    const installId = String(body?.installId ?? '')
      .trim()
      .slice(0, 64)

    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    if (!accessToken) {
      return json({ error: 'Missing OTP verification token.' }, 400)
    }
    const block = await limited(otpRules('otp', phone, clientIp(req), installId))
    if (block) return block

    const verified = await verifyMsg91AccessToken(accessToken, undefined, phone)
    if (!verified.ok) {
      return json({ error: verified.error }, verified.status)
    }
    if (!msg91PhoneMatches(phone, verified)) {
      return json({ error: 'Verified number does not match.' }, 401)
    }

    // Bind this install so Pay Now can skip a second SMS (JWT is one-shot).
    await recordPhoneOtpAttestation(admin, phone, installId || null)

    const { data: member } = await admin
      .from('member_accounts')
      .select('pin_hash')
      .eq('username', phone)
      .maybeSingle()

    return json({
      ok: true,
      phoneVerified: true,
      phone,
      exists: Boolean(member),
      hasPin: Boolean(member?.pin_hash),
      attested: Boolean(installId),
    })
  }

  /** Sign in with MSG91-verified phone OTP (no PIN). */
  if (action === 'otp-login') {
    const phone = cleanPhone(body?.phone)
    const accessToken = String(body?.accessToken ?? body?.['access-token'] ?? '').trim()
    const installId = String(body?.installId ?? '')
      .trim()
      .slice(0, 64)

    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    const block = await limited(otpRules('login', phone, clientIp(req), installId, 2))
    if (block) return block

    const gate = await requireMsg91OrInstallAttestation(admin, {
      phone,
      accessToken,
      installId,
      // Sign-in always needs MSG91 or same-install onboarding attestation.
      requireMsg91Otp: true,
    })
    if (!gate.ok) {
      return json({ error: gate.error }, gate.status)
    }

    const { data: member } = await admin
      .from('member_accounts')
      .select('user_id, full_name, organization_name, member_type, auth_provider')
      .eq('username', phone)
      .maybeSingle()

    if (!member?.user_id) {
      return json({ error: 'No account for this mobile. Please register.' }, 404)
    }

    if (String(member.auth_provider ?? '') === 'google') {
      return json({ error: 'Continue with Google.' }, 409)
    }
    if (String(member.auth_provider ?? '') === 'email') {
      return json({ error: 'Continue with email sign-in.' }, 409)
    }

    const password = randomPassword()
    const email = syntheticMemberEmail(phone)
    const { error: updAuth } = await admin.auth.admin.updateUserById(member.user_id, {
      email,
      password,
      email_confirm: true,
    })
    if (updAuth) return json({ error: updAuth.message }, 400)

    await admin
      .from('member_accounts')
      .update({
        last_install_id: installId || null,
        pin_failed_attempts: 0,
        pin_locked_until: null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', member.user_id)

    const session = await mintSession(supabaseUrl, supabaseAnon, email, password)
    if (!session) return json({ error: 'Could not start a session.' }, 500)

    return json({
      ok: true,
      username: phone,
      fullName: member.full_name,
      organizationName: member.organization_name,
      memberType: member.member_type,
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    })
  }

  if (action === 'register') {
    const phone = cleanPhone(body?.phone)
    const fullName = cleanName(body?.fullName)
    const organizationName = cleanName(body?.organizationName).slice(0, 160)
    const memberType = body?.memberType === 'corporate' ? 'corporate' : 'other'
    const workEmail = String(body?.workEmail ?? '')
      .trim()
      .toLowerCase()
      .slice(0, 160)
    const installId = String(body?.installId ?? '')
      .trim()
      .slice(0, 64)
    const accessToken = String(body?.accessToken ?? body?.['access-token'] ?? '').trim()
    const requireMsg91Otp = msg91OtpRequired()

    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    const regBlock = await limited(otpRules('register', phone, clientIp(req), installId))
    if (regBlock) return regBlock
    const gate = await requireMsg91OrInstallAttestation(admin, {
      phone,
      accessToken,
      installId,
      requireMsg91Otp,
    })
    if (!gate.ok) {
      return json({ error: gate.error }, gate.status)
    }
    if (!fullName || fullName.length < 2) {
      return json({ error: 'Enter your name.' }, 400)
    }
    if (memberType === 'corporate' && !organizationName) {
      return json({ error: 'Enter your organization name.' }, 400)
    }
    if (memberType === 'corporate' && !workEmail) {
      return json({ error: 'Enter your organization email id for the corporate plan.' }, 400)
    }
    if (workEmail && !isValidOrganizationEmail(workEmail)) {
      return json({ error: PERSONAL_EMAIL_MESSAGE }, 400)
    }
    // Mobile OTP is the sole auth factor — no PIN/DOB.
    const pinHash: string | null = null
    const dobHash: string | null = null

    const issued = await issueMember(admin, supabaseUrl, supabaseAnon, {
      phone,
      fullName,
      organizationName: organizationName || undefined,
      memberType,
      workEmail: workEmail || undefined,
      pinHash,
      dobHash,
      installId: installId || undefined,
      guest: await currentUser(),
    })
    if ('error' in issued) return json({ error: issued.error }, issued.status)
    const regDeclaration = declarationFields(body)
    if (workEmail && Object.keys(regDeclaration).length) {
      await admin.from('member_accounts').update(regDeclaration).eq('username', phone)
    }

    // The lead is marked converted only after a captured payment (sync_lead_conversions).
    return json(issued.body)
  }

  if (action === 'link-google' || action === 'link-email' || action === 'link-session') {
    const user = await currentUser()
    if (!user) return json({ error: 'Unauthorized' }, 401)
    const installId = String(body?.installId ?? '')
      .trim()
      .slice(0, 64)
    const linked = await ensureGoogleMember(admin, user, installId || null)
    if (!linked.ok) return json({ error: linked.error }, linked.status)
    return json({
      ok: true,
      username: linked.username,
      fullName: linked.fullName,
      organizationName: linked.organizationName,
      memberType: linked.memberType,
      workEmail: linked.workEmail,
      authEmail: linked.authEmail,
      authProvider: linked.authProvider,
      needsMobile: linked.needsMobile,
    })
  }

  if (action === 'save-reminder-mobile') {
    const user = await currentUser()
    if (!user) return json({ error: 'Unauthorized' }, 401)
    const phone = cleanPhone(body?.phone)
    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    const { data: owner } = await admin
      .from('member_accounts')
      .select('user_id')
      .eq('username', phone)
      .maybeSingle()
    if (owner?.user_id && owner.user_id !== user.id) {
      return json({ error: 'This mobile is already registered.' }, 409)
    }
    const { error: saveErr } = await admin
      .from('member_accounts')
      .update({ reminder_mobile: phone, updated_at: new Date().toISOString() })
      .eq('user_id', user.id)
    if (saveErr) return json({ error: 'Could not save your mobile.' }, 500)
    return json({ ok: true, reminderMobile: phone, needsMobile: false })
  }

  const PIN_RETIRED = 'PIN sign-in is retired. Use mobile OTP to sign in.'

  if (
    action === 'unlock' ||
    action === 'reset-pin' ||
    action === 'change-pin' ||
    action === 'set-pin' ||
    action === 'support-reset'
  ) {
    return json({ error: PIN_RETIRED }, 410)
  }

  if (action === 'update-profile') {
    const user = await currentUser()
    if (!user) return json({ error: 'Unauthorized' }, 401)
    // member_type is set only when a payment is captured. A name edit must not change it.
    const fullName = cleanName(body?.fullName)

    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }
    if (body?.organizationName !== undefined && body?.organizationName !== null) {
      patch.organization_name = cleanName(body.organizationName).slice(0, 160) || null
    }
    if (fullName) {
      patch.full_name = fullName
      // Name entered at checkout is the receipt name — no second Google-name surprise.
      patch.billing_name_confirmed = true
    }

    if (typeof body?.workEmail === 'string') {
      const workEmail = String(body.workEmail).trim().toLowerCase().slice(0, 160)
      if (workEmail && !isValidOrganizationEmail(workEmail)) {
        return json({ error: PERSONAL_EMAIL_MESSAGE }, 400)
      }
      if (workEmail) {
        const { data: current } = await admin
          .from('member_accounts')
          .select('work_email')
          .eq('user_id', user.id)
          .maybeSingle()
        const previous = String(current?.work_email ?? '')
          .trim()
          .toLowerCase()
        patch.work_email = workEmail
        if (previous !== workEmail) {
          patch.work_email_verified_at = null
          patch.work_email_pending = workEmail
        }
        Object.assign(patch, declarationFields(body))
      }
    }

    const { error: updErr } = await admin
      .from('member_accounts')
      .update(patch)
      .eq('user_id', user.id)
    if (updErr) return json({ error: updErr.message }, 500)

    const { data } = await admin
      .from('member_accounts')
      .select('username, full_name, organization_name, member_type')
      .eq('user_id', user.id)
      .maybeSingle()
    return json({
      ok: true,
      username: data?.username ?? null,
      fullName: data?.full_name ?? null,
      organizationName: data?.organization_name ?? null,
      memberType: data?.member_type ?? null,
    })
  }

  if (action === 'save-billing-details') {
    const user = await currentUser()
    if (!user) return json({ error: 'Unauthorized' }, 401)

    const { data: memberRow } = await admin
      .from('member_accounts')
      .select('member_type, organization_name, work_email')
      .eq('user_id', user.id)
      .maybeSingle()
    const isCorporate = memberRow?.member_type === 'corporate'

    const organizationName = cleanName(body?.organizationName).slice(0, 160)
    const billingAddressLine2 = cleanAddress(body?.billingAddressLine2 ?? '').slice(0, 200)
    const billingCity = cleanName(body?.billingCity ?? '').slice(0, 80)
    const billingState = cleanName(body?.billingState ?? '').slice(0, 80)
    const billingPincode = String(body?.billingPincode ?? '')
      .replace(/\D/g, '')
      .slice(0, 6)
    const billingAddressRaw = cleanAddress(body?.billingAddress)
    const cityStatePin =
      billingCity && billingState && billingPincode
        ? `${billingCity}, ${billingState} ${billingPincode}`
        : [billingCity, billingState, billingPincode].filter(Boolean).join(', ')
    const addressToStore = [billingAddressRaw, billingAddressLine2, cityStatePin]
      .filter(Boolean)
      .join('\n')
    const billingMobile = cleanPhone(body?.billingMobile)
    const billingEmployeeId = cleanEmployeeId(body?.billingEmployeeId)
    const workEmail = String(body?.workEmail ?? '')
      .trim()
      .toLowerCase()
      .slice(0, 160)

    if (isCorporate && organizationName.length < 2) {
      return json({ error: 'Enter your organization name.' }, 400)
    }
    if (isCorporate && billingEmployeeId.length < 2) {
      return json({ error: 'Enter employee ID number.' }, 400)
    }
    if (isCorporate && !workEmail) {
      return json({ error: 'Enter your organization email id.' }, 400)
    }
    if (workEmail && !isValidOrganizationEmail(workEmail)) {
      return json({ error: PERSONAL_EMAIL_MESSAGE }, 400)
    }
    if (addressToStore.length < 8) {
      return json({ error: 'Enter full address.' }, 400)
    }
    if (!isValidIndianMobile(billingMobile)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    if (billingCity.length < 2) {
      return json({ error: 'Enter city.' }, 400)
    }
    if (billingState.length < 2) {
      return json({ error: 'Select state / UT.' }, 400)
    }
    if (billingPincode.length !== 6) {
      return json({ error: 'Enter a 6-digit PIN code.' }, 400)
    }

    const orgForStore =
      organizationName ||
      (typeof memberRow?.organization_name === 'string' ? memberRow.organization_name : '') ||
      ''

    const now = new Date().toISOString()
    const memberPatch: Record<string, unknown> = {
      billing_address: addressToStore,
      billing_address_line2: billingAddressLine2 || null,
      billing_city: billingCity,
      billing_state: billingState,
      billing_pincode: billingPincode,
      billing_mobile: billingMobile,
      updated_at: now,
    }
    if (orgForStore) {
      memberPatch.organization_name = orgForStore
    }
    if (billingEmployeeId) {
      memberPatch.billing_employee_id = billingEmployeeId
    }
    if (workEmail) {
      Object.assign(memberPatch, declarationFields(body))
      memberPatch.work_email = workEmail
      const previous = String(memberRow?.work_email ?? '')
        .trim()
        .toLowerCase()
      if (previous !== workEmail) {
        // A typed address is not a verified address. Only the email OTP may verify it.
        memberPatch.work_email_verified_at = null
        memberPatch.work_email_pending = workEmail
      }
    }

    const { error: memberErr } = await admin
      .from('member_accounts')
      .update(memberPatch)
      .eq('user_id', user.id)
    if (memberErr) return json({ error: 'Could not save billing details.' }, 500)

    const { data: payment } = await admin
      .from('kit_payments')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'captured')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (payment?.id) {
      const { error: payErr } = await admin
        .from('kit_payments')
        .update({
          billing_organization: orgForStore || null,
          billing_address: addressToStore,
          billing_address_line2: billingAddressLine2 || null,
          billing_city: billingCity,
          billing_state: billingState,
          billing_pincode: billingPincode,
          billing_mobile: billingMobile,
          billing_employee_id: billingEmployeeId || null,
          updated_at: now,
        })
        .eq('id', payment.id)
        .eq('user_id', user.id)
      if (payErr) return json({ error: 'Could not save billing details.' }, 500)
    }

    return json({
      ok: true,
      organizationName: orgForStore,
      billingAddress: addressToStore,
      billingAddressLine2,
      billingCity,
      billingState,
      billingPincode,
      billingMobile,
      billingEmployeeId,
      workEmail: workEmail || null,
    })
  }

  return json({ error: 'Unknown action' }, 400)
})
