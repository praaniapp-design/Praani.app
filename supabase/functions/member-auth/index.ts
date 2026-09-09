/**
 * Membership auth: register, unlock (PIN on new device),
 * reset-pin (DOB), change-pin (current PIN), support-reset, me, update-profile.
 * Session persists in the browser/PWA — PIN is not asked every open.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import {
  cleanPhone,
  isValidIndianMobile,
  isValidPin,
  normalizeDob,
} from '../_shared/indianPhone.ts'
import { hashSecret, syntheticMemberEmail, verifySecret } from '../_shared/pinHash.ts'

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

function randomPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  let s = ''
  for (const b of bytes) s += b.toString(16).padStart(2, '0')
  return s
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

type Admin = ReturnType<typeof createClient>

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
        organization_name: fields.organizationName || existing?.organization_name || null,
        member_type: fields.memberType || existing?.member_type || 'other',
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

    const { error: insertErr } = await admin.from('member_accounts').insert({
      user_id: userId,
      username: fields.phone,
      full_name: fields.fullName || null,
      organization_name: fields.organizationName || null,
      member_type: fields.memberType || 'other',
      work_email: fields.workEmail || null,
      pin_hash: pinHash,
      dob_hash: dobHash,
      pin_set_at: pinSetAt,
      last_install_id: fields.installId || null,
    })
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

// ─── In-memory rate limiter for check-phone (R-010) ─────────────────────────
// Protects phone enumeration: 5 requests per IP per 2-minute window.
// State is per warm instance; sufficient to deter automated enumeration.
interface RateBucket {
  count: number
  resetAt: number
}
const RATE_WINDOW_MS = 2 * 60 * 1000
const RATE_MAX = 5
const rateBuckets = new Map<string, RateBucket>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const bucket = rateBuckets.get(ip)
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return true
  }
  if (bucket.count >= RATE_MAX) {
    return false
  }
  bucket.count++
  return true
}
// ─────────────────────────────────────────────────────────────────────────────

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
        'username, full_name, organization_name, member_type, work_email, work_email_verified_at, pin_hash, billing_city, billing_state, billing_address, billing_address_line2, billing_pincode, billing_mobile, billing_employee_id'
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
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      req.headers.get('cf-connecting-ip') ??
      'unknown'
    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    if (!checkRateLimit(`phone:${phone}`) || !checkRateLimit(`ip:${clientIp}`)) {
      return json({ error: 'Too many requests. Try again shortly.' }, 429)
    }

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

  if (action === 'register') {
    const phone = cleanPhone(body?.phone)
    const fullName = cleanName(body?.fullName)
    const organizationName = cleanName(body?.organizationName).slice(0, 160)
    const memberType = body?.memberType === 'corporate' ? 'corporate' : 'other'
    const workEmail = String(body?.workEmail ?? '')
      .trim()
      .toLowerCase()
      .slice(0, 160)
    const pin = String(body?.pin ?? '').trim()
    const dob = normalizeDob(body?.dob)
    const installId = String(body?.installId ?? '')
      .trim()
      .slice(0, 64)

    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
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
    // PIN + DOB optional at signup (frictionless pay). Can be set later via set-pin.
    let pinHash: string | null = null
    let dobHash: string | null = null
    if (pin) {
      if (!isValidPin(pin)) {
        return json({ error: 'PIN must be 4–6 digits.' }, 400)
      }
      pinHash = await hashSecret(pin)
    }
    if (dob) {
      dobHash = await hashSecret(dob)
    }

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

    // Mark matching free-onboarding lead as converted (best-effort).
    const { data: convertedMember } = await admin
      .from('member_accounts')
      .select('user_id')
      .eq('username', phone)
      .maybeSingle()
    await admin
      .from('onboarding_leads')
      .update({
        status: 'converted',
        converted_user_id: convertedMember?.user_id ?? null,
        converted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('mobile', phone)
      .in('status', ['new', 'contacted'])

    return json(issued.body)
  }

  if (action === 'unlock') {
    const MAX_PIN_ATTEMPTS = 5
    const LOCKOUT_MS = 15 * 60 * 1000
    const AUTH_FAIL = 'Unable to sign in with those details.'

    const phone = cleanPhone(body?.phone)
    const pin = String(body?.pin ?? '').trim()
    const installId = String(body?.installId ?? '')
      .trim()
      .slice(0, 64)

    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    if (!isValidPin(pin)) {
      return json({ error: 'Enter your PIN.' }, 400)
    }

    const { data: member } = await admin
      .from('member_accounts')
      .select(
        'user_id, full_name, organization_name, member_type, pin_hash, pin_failed_attempts, pin_locked_until'
      )
      .eq('username', phone)
      .maybeSingle()

    if (!member?.user_id || !member.pin_hash) {
      return json({ error: AUTH_FAIL }, 401)
    }

    const lockedUntil = member.pin_locked_until ? new Date(member.pin_locked_until).getTime() : 0
    if (lockedUntil > Date.now()) {
      const mins = Math.ceil((lockedUntil - Date.now()) / 60000)
      return json(
        { error: `Too many attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.` },
        429
      )
    }

    const ok = await verifySecret(pin, member.pin_hash)
    if (!ok) {
      const attempts = (member.pin_failed_attempts ?? 0) + 1
      const patch: Record<string, unknown> = {
        pin_failed_attempts: attempts,
        updated_at: new Date().toISOString(),
      }
      if (attempts >= MAX_PIN_ATTEMPTS) {
        patch.pin_locked_until = new Date(Date.now() + LOCKOUT_MS).toISOString()
        patch.pin_failed_attempts = 0
      }
      await admin.from('member_accounts').update(patch).eq('user_id', member.user_id)
      if (attempts >= MAX_PIN_ATTEMPTS) {
        return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429)
      }
      return json({ error: AUTH_FAIL }, 401)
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
    if (!session) return json({ error: 'Could not start a session.', status: 500 })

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

  if (action === 'reset-pin') {
    const MAX_PIN_ATTEMPTS = 5
    const LOCKOUT_MS = 15 * 60 * 1000
    const AUTH_FAIL = 'Unable to reset PIN with those details.'

    const phone = cleanPhone(body?.phone)
    const dob = normalizeDob(body?.dob)
    const newPin = String(body?.newPin ?? '').trim()

    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    if (!dob) {
      return json({ error: 'Enter the date of birth used at signup.' }, 400)
    }
    if (!isValidPin(newPin)) {
      return json({ error: 'PIN must be 4–6 digits.' }, 400)
    }

    const { data: member } = await admin
      .from('member_accounts')
      .select('user_id, dob_hash, pin_failed_attempts, pin_locked_until')
      .eq('username', phone)
      .maybeSingle()

    if (!member?.user_id) {
      return json({ error: AUTH_FAIL }, 401)
    }
    if (!member.dob_hash) {
      return json(
        {
          error:
            'No date of birth is on file for this account. Use Change PIN with your current PIN, or contact support.',
        },
        400
      )
    }

    const lockedUntil = member.pin_locked_until ? new Date(member.pin_locked_until).getTime() : 0
    if (lockedUntil > Date.now()) {
      const mins = Math.ceil((lockedUntil - Date.now()) / 60000)
      return json(
        { error: `Too many attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.` },
        429
      )
    }

    const ok = await verifySecret(dob, member.dob_hash)
    if (!ok) {
      const attempts = (member.pin_failed_attempts ?? 0) + 1
      const patch: Record<string, unknown> = {
        pin_failed_attempts: attempts,
        updated_at: new Date().toISOString(),
      }
      if (attempts >= MAX_PIN_ATTEMPTS) {
        patch.pin_locked_until = new Date(Date.now() + LOCKOUT_MS).toISOString()
        patch.pin_failed_attempts = 0
      }
      await admin.from('member_accounts').update(patch).eq('user_id', member.user_id)
      if (attempts >= MAX_PIN_ATTEMPTS) {
        return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429)
      }
      return json({ error: AUTH_FAIL }, 401)
    }

    const pinHash = await hashSecret(newPin)
    const password = randomPassword()
    const email = syntheticMemberEmail(phone)
    const { error: updAuth } = await admin.auth.admin.updateUserById(member.user_id, {
      email,
      password,
      email_confirm: true,
    })
    if (updAuth) {
      return json({ error: updAuth.message }, 400)
    }

    const { error: updMember } = await admin
      .from('member_accounts')
      .update({
        pin_hash: pinHash,
        pin_set_at: new Date().toISOString(),
        pin_failed_attempts: 0,
        pin_locked_until: null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', member.user_id)
    if (updMember) {
      return json({ error: updMember.message }, 500)
    }

    const session = await mintSession(supabaseUrl, supabaseAnon, email, password)
    if (!session) {
      // PIN was saved; session mint failed — ask them to unlock rather than 500.
      return json({ ok: true, username: phone, pinUpdated: true, signInAgain: true })
    }

    return json({
      ok: true,
      username: phone,
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    })
  }

  if (action === 'change-pin') {
    const MAX_PIN_ATTEMPTS = 5
    const LOCKOUT_MS = 15 * 60 * 1000
    const AUTH_FAIL = 'Unable to change PIN with those details.'

    const phone = cleanPhone(body?.phone)
    const currentPin = String(body?.currentPin ?? '').trim()
    const newPin = String(body?.newPin ?? '').trim()

    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }
    if (!isValidPin(currentPin) || !isValidPin(newPin)) {
      return json({ error: 'PIN must be 4–6 digits.' }, 400)
    }
    if (currentPin === newPin) {
      return json({ error: 'Choose a new PIN that is different from the current one.' }, 400)
    }

    const { data: member } = await admin
      .from('member_accounts')
      .select('user_id, pin_hash, pin_failed_attempts, pin_locked_until')
      .eq('username', phone)
      .maybeSingle()

    if (!member?.user_id || !member.pin_hash) {
      return json({ error: AUTH_FAIL }, 401)
    }

    const lockedUntil = member.pin_locked_until ? new Date(member.pin_locked_until).getTime() : 0
    if (lockedUntil > Date.now()) {
      const mins = Math.ceil((lockedUntil - Date.now()) / 60000)
      return json(
        { error: `Too many attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.` },
        429
      )
    }

    const ok = await verifySecret(currentPin, member.pin_hash)
    if (!ok) {
      const attempts = (member.pin_failed_attempts ?? 0) + 1
      const patch: Record<string, unknown> = {
        pin_failed_attempts: attempts,
        updated_at: new Date().toISOString(),
      }
      if (attempts >= MAX_PIN_ATTEMPTS) {
        patch.pin_locked_until = new Date(Date.now() + LOCKOUT_MS).toISOString()
        patch.pin_failed_attempts = 0
      }
      await admin.from('member_accounts').update(patch).eq('user_id', member.user_id)
      if (attempts >= MAX_PIN_ATTEMPTS) {
        return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429)
      }
      return json({ error: AUTH_FAIL }, 401)
    }

    const pinHash = await hashSecret(newPin)
    const password = randomPassword()
    const email = syntheticMemberEmail(phone)
    const { error: updAuth } = await admin.auth.admin.updateUserById(member.user_id, {
      email,
      password,
      email_confirm: true,
    })
    if (updAuth) {
      return json({ error: updAuth.message }, 400)
    }

    const { error: updMember } = await admin
      .from('member_accounts')
      .update({
        pin_hash: pinHash,
        pin_set_at: new Date().toISOString(),
        pin_failed_attempts: 0,
        pin_locked_until: null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', member.user_id)
    if (updMember) {
      return json({ error: updMember.message }, 500)
    }

    const session = await mintSession(supabaseUrl, supabaseAnon, email, password)
    if (!session) {
      return json({ ok: true, username: phone, pinUpdated: true, signInAgain: true })
    }

    return json({
      ok: true,
      username: phone,
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    })
  }

  if (action === 'support-reset') {
    const fullName = cleanName(body?.fullName)
    const phone = cleanPhone(body?.phone)
    const organizationName = cleanName(body?.organizationName).slice(0, 160)
    const organizationEmail = String(body?.organizationEmail ?? '')
      .trim()
      .toLowerCase()
      .slice(0, 160)
    const note = String(body?.note ?? '')
      .trim()
      .slice(0, 500)

    if (!fullName || fullName.length < 2) {
      return json({ error: 'Enter your name.' }, 400)
    }
    if (!isValidIndianMobile(phone)) {
      return json({ error: 'Enter a valid mobile number.' }, 400)
    }

    const { data, error } = await admin
      .from('support_pin_resets')
      .insert({
        full_name: fullName,
        mobile: phone,
        organization_name: organizationName || null,
        organization_email: organizationEmail || null,
        note: note || null,
        status: 'pending',
      })
      .select('id')
      .single()

    if (error) return json({ error: error.message }, 500)
    return json({ ok: true, requestId: data.id })
  }

  if (action === 'set-pin') {
    /** Logged-in legacy members without PIN. */
    const user = await currentUser()
    if (!user) return json({ error: 'Unauthorized' }, 401)
    const pin = String(body?.pin ?? '').trim()
    const dob = normalizeDob(body?.dob)
    if (!isValidPin(pin) || !dob) {
      return json({ error: 'Enter a valid PIN and date of birth.' }, 400)
    }
    const { data: member } = await admin
      .from('member_accounts')
      .select('pin_hash')
      .eq('user_id', user.id)
      .maybeSingle()
    if (member?.pin_hash) {
      return json({ error: 'PIN already set.' }, 409)
    }
    const pinHash = await hashSecret(pin)
    const dobHash = await hashSecret(dob)
    await admin
      .from('member_accounts')
      .update({
        pin_hash: pinHash,
        dob_hash: dobHash,
        pin_set_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
    return json({ ok: true })
  }

  if (action === 'update-profile') {
    const user = await currentUser()
    if (!user) return json({ error: 'Unauthorized' }, 401)
    const memberType = body?.memberType === 'corporate' ? 'corporate' : 'other'
    const fullName = cleanName(body?.fullName)

    const patch: Record<string, unknown> = {
      member_type: memberType,
      updated_at: new Date().toISOString(),
    }
    if (body?.organizationName !== undefined && body?.organizationName !== null) {
      patch.organization_name = cleanName(body.organizationName).slice(0, 160) || null
    }
    if (fullName) patch.full_name = fullName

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

    if (organizationName.length < 2) {
      return json({ error: 'Enter your organization name.' }, 400)
    }
    if (billingEmployeeId.length < 2) {
      return json({ error: 'Enter employee ID number.' }, 400)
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

    const now = new Date().toISOString()
    const memberPatch: Record<string, unknown> = {
      organization_name: organizationName,
      billing_address: addressToStore,
      billing_address_line2: billingAddressLine2 || null,
      billing_city: billingCity,
      billing_state: billingState,
      billing_pincode: billingPincode,
      billing_mobile: billingMobile,
      billing_employee_id: billingEmployeeId,
      updated_at: now,
    }
    if (workEmail) {
      memberPatch.work_email = workEmail
      // Post-pay collects org email on the same step as claim — treat as confirmed for shipping.
      memberPatch.work_email_verified_at = now
      memberPatch.work_email_pending = null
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
          billing_organization: organizationName,
          billing_address: addressToStore,
          billing_address_line2: billingAddressLine2 || null,
          billing_city: billingCity,
          billing_state: billingState,
          billing_pincode: billingPincode,
          billing_mobile: billingMobile,
          billing_employee_id: billingEmployeeId,
          updated_at: now,
        })
        .eq('id', payment.id)
        .eq('user_id', user.id)
      if (payErr) return json({ error: 'Could not save billing details.' }, 500)
    }

    return json({
      ok: true,
      organizationName,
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
