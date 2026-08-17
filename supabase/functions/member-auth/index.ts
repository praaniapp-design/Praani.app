/**
 * Membership account without OTP.
 * Actions: register | me | update-profile
 * send-otp / verify-otp remain for older clients.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { hashSecret, syntheticMemberEmail, verifySecret } from '../_shared/pinHash.ts'
import { sendOtpSms } from '../_shared/sms.ts'

const PHONE_RE = /^[6-9]\d{9}$/
const OTP_RE = /^\d{6}$/
const OTP_TTL_MS = 5 * 60 * 1000
const MAX_ATTEMPTS = 5

function cleanPhone(raw: unknown): string {
  let digits = String(raw ?? '').replace(/\D/g, '')
  if (digits.startsWith('0')) digits = digits.replace(/^0+/, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  return digits
}

function cleanName(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .slice(0, 80)
}

function randomPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  let s = ''
  for (const b of bytes) s += b.toString(16).padStart(2, '0')
  return s
}

function sixDigitOtp(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000
  return String(n).padStart(6, '0')
}

async function issueMember(
  admin: ReturnType<typeof createClient>,
  supabaseUrl: string,
  supabaseAnon: string,
  fields: {
    phone: string
    fullName: string
    organizationName?: string
    memberType?: 'corporate' | 'other'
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
    .select('user_id, full_name, organization_name, member_type')
    .eq('username', fields.phone)
    .maybeSingle()

  let userId = existing?.user_id ?? null
  if (userId) {
    const { error } = await admin.auth.admin.updateUserById(userId, {
      email,
      password,
      email_confirm: true,
    })
    if (error) return { error: error.message, status: 400 }
    const patch: Record<string, unknown> = {
      full_name: fields.fullName || existing?.full_name || null,
      updated_at: new Date().toISOString(),
    }
    if (fields.organizationName) patch.organization_name = fields.organizationName
    if (fields.memberType) patch.member_type = fields.memberType
    await admin.from('member_accounts').update(patch).eq('user_id', userId)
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
    })
    if (insertErr) return { error: insertErr.message, status: 500 }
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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  if (!supabaseUrl || !supabaseAnon || !serviceKey) {
    return json({ error: 'Auth is not configured' }, 500)
  }

  const admin = createClient(supabaseUrl, serviceKey)
  const body = await req.json().catch(() => ({}))
  const action = String(body?.action ?? '')

  const authHeader = req.headers.get('Authorization')
  const authed = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: authHeader ? { Authorization: authHeader } : {} },
  })

  const currentUser = async () => {
    if (!authHeader) return null
    const { data, error } = await authed.auth.getUser()
    if (error || !data.user) return null
    return data.user
  }

  if (action === 'me') {
    const user = await currentUser()
    if (!user) return json({ username: null })
    const { data } = await admin
      .from('member_accounts')
      .select('username, full_name, organization_name, member_type, work_email')
      .eq('user_id', user.id)
      .maybeSingle()
    return json({
      username: data?.username ?? null,
      fullName: data?.full_name ?? null,
      organizationName: data?.organization_name ?? null,
      memberType: data?.member_type ?? null,
      workEmail: data?.work_email ?? null,
    })
  }

  if (action === 'send-otp') {
    const phone = cleanPhone(body?.phone)
    const fullName = cleanName(body?.fullName)
    if (!PHONE_RE.test(phone)) {
      return json({ error: 'Enter a valid 10-digit Indian mobile number.' }, 400)
    }
    if (!fullName || fullName.length < 2) {
      return json({ error: 'Enter your name.' }, 400)
    }

    const otp = sixDigitOtp()
    const otpHash = await hashSecret(otp)
    const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString()

    const { error: upsertErr } = await admin.from('member_otp_challenges').upsert({
      phone,
      otp_hash: otpHash,
      full_name: fullName,
      expires_at: expiresAt,
      attempts: 0,
    })
    if (upsertErr) return json({ error: upsertErr.message }, 500)

    const sent = await sendOtpSms(phone, otp).catch(() => false)
    return json({
      ok: true,
      phone,
      debugOtp: sent ? undefined : otp,
    })
  }

  if (action === 'verify-otp') {
    const phone = cleanPhone(body?.phone)
    const otp = String(body?.otp ?? '').trim()
    if (!PHONE_RE.test(phone) || !OTP_RE.test(otp)) {
      return json({ error: 'Enter the 6-digit code sent to your phone.' }, 400)
    }

    const { data: challenge } = await admin
      .from('member_otp_challenges')
      .select('otp_hash, full_name, expires_at, attempts')
      .eq('phone', phone)
      .maybeSingle()
    if (!challenge) return json({ error: 'Request a new code.' }, 400)
    if (new Date(challenge.expires_at).getTime() < Date.now()) {
      return json({ error: 'That code has expired. Request a new one.' }, 400)
    }
    if ((challenge.attempts ?? 0) >= MAX_ATTEMPTS) {
      return json({ error: 'Too many attempts. Request a new code.' }, 429)
    }

    const ok = await verifySecret(otp, challenge.otp_hash)
    if (!ok) {
      await admin
        .from('member_otp_challenges')
        .update({ attempts: (challenge.attempts ?? 0) + 1 })
        .eq('phone', phone)
      return json({ error: 'That code is incorrect.' }, 401)
    }

    await admin.from('member_otp_challenges').delete().eq('phone', phone)

    const issued = await issueMember(admin, supabaseUrl, supabaseAnon, {
      phone,
      fullName: cleanName(challenge.full_name),
      guest: await currentUser(),
    })
    if ('error' in issued) return json({ error: issued.error }, issued.status)
    return json(issued.body)
  }

  if (action === 'register') {
    const phone = cleanPhone(body?.phone)
    const fullName = cleanName(body?.fullName)
    const organizationName = cleanName(body?.organizationName).slice(0, 160)
    const memberType = body?.memberType === 'corporate' ? 'corporate' : 'other'
    if (!PHONE_RE.test(phone)) {
      return json({ error: 'Enter a valid 10-digit Indian mobile number.' }, 400)
    }
    if (!fullName || fullName.length < 2) {
      return json({ error: 'Enter your name.' }, 400)
    }
    if (!organizationName) {
      return json({ error: 'Enter your organization.' }, 400)
    }

    const issued = await issueMember(admin, supabaseUrl, supabaseAnon, {
      phone,
      fullName,
      organizationName,
      memberType,
      guest: await currentUser(),
    })
    if ('error' in issued) return json({ error: issued.error }, issued.status)
    return json(issued.body)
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

  return json({ error: 'Unknown action' }, 400)
})
