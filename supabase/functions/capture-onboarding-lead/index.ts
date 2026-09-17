/**
 * Capture free-onboarding name + mobile for sales follow-up.
 * Does NOT create member_accounts or a paid session.
 *
 * Body: { fullName?: string, mobile?: string, installId?: string, source?: string }
 *
 * Security: never rebind install_id / phone_verified_at on an existing mobile
 * row. OTP attestation is written only by member-auth verify-otp-token.
 * Allowing anonymous install_id updates would enable attestation hijack.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { cleanPhone, isValidIndianMobile } from '../_shared/indianPhone.ts'

const hits = new Map<string, { n: number; t: number }>()

function rateLimited(key: string, max = 20, windowMs = 60_000): boolean {
  const now = Date.now()
  const cur = hits.get(key)
  if (!cur || now - cur.t > windowMs) {
    hits.set(key, { n: 1, t: now })
    return false
  }
  cur.n += 1
  return cur.n > max
}

function cleanName(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 120)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  if (!supabaseUrl || !serviceKey) {
    return json({ error: 'Server misconfigured' }, 500)
  }

  const ip =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  if (rateLimited(`lead:${ip}`)) {
    return json({ error: 'Too many requests' }, 429)
  }

  let body: Record<string, unknown> = {}
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }

  const fullName = cleanName(body.fullName)
  const phoneRaw = cleanPhone(body.mobile)
  const mobile = isValidIndianMobile(phoneRaw) ? phoneRaw : null
  const installId =
    String(body.installId ?? '')
      .trim()
      .slice(0, 80) || null
  const source =
    String(body.source ?? 'onboarding')
      .trim()
      .slice(0, 40) || 'onboarding'

  if (!mobile && fullName.length < 2) {
    return json({ ok: true, skipped: true, reason: 'no_contact' })
  }
  if (phoneRaw && !mobile) {
    return json({ error: 'Enter a valid Indian mobile number.' }, 400)
  }

  let userId: string | null = null
  const authHeader = req.headers.get('Authorization')
  if (authHeader && supabaseAnon) {
    const userClient = createClient(supabaseUrl, supabaseAnon, {
      global: { headers: { Authorization: authHeader } },
    })
    const {
      data: { user },
    } = await userClient.auth.getUser()
    userId = user?.id ?? null
  }

  const admin = createClient(supabaseUrl, serviceKey)
  const nowIso = new Date().toISOString()

  let error: { message: string } | null = null
  let id: string | null = null

  if (mobile) {
    const { data: existing } = await admin
      .from('onboarding_leads')
      .select('id, install_id, phone_verified_at')
      .eq('mobile', mobile)
      .maybeSingle()
    if (existing?.id) {
      // Name/source/user only — never steal OTP attestation by rebinding install_id.
      const safeUpdate: Record<string, unknown> = {
        updated_at: nowIso,
        source,
      }
      if (fullName.length >= 2) {
        safeUpdate.full_name = fullName
      }
      if (userId) {
        safeUpdate.user_id = userId
      }
      const { data, error: updErr } = await admin
        .from('onboarding_leads')
        .update(safeUpdate)
        .eq('id', existing.id)
        .select('id')
        .maybeSingle()
      error = updErr
      id = data?.id ?? existing.id
    } else {
      // New lead: may store install_id for sales follow-up, but phone_verified_at
      // stays null until member-auth verify-otp-token.
      const { data, error: insErr } = await admin
        .from('onboarding_leads')
        .insert({
          full_name: fullName.length >= 2 ? fullName : null,
          mobile,
          install_id: installId,
          user_id: userId,
          source,
          updated_at: nowIso,
        })
        .select('id')
        .maybeSingle()
      error = insErr
      id = data?.id ?? null
    }
  } else if (installId) {
    const { data: existing } = await admin
      .from('onboarding_leads')
      .select('id')
      .eq('install_id', installId)
      .is('mobile', null)
      .maybeSingle()
    if (existing?.id) {
      const safeUpdate: Record<string, unknown> = {
        updated_at: nowIso,
        source,
      }
      if (fullName.length >= 2) {
        safeUpdate.full_name = fullName
      }
      if (userId) {
        safeUpdate.user_id = userId
      }
      const { data, error: updErr } = await admin
        .from('onboarding_leads')
        .update(safeUpdate)
        .eq('id', existing.id)
        .select('id')
        .maybeSingle()
      error = updErr
      id = data?.id ?? existing.id
    } else {
      const { data, error: insErr } = await admin
        .from('onboarding_leads')
        .insert({
          full_name: fullName.length >= 2 ? fullName : null,
          mobile: null,
          install_id: installId,
          user_id: userId,
          source,
          updated_at: nowIso,
        })
        .select('id')
        .maybeSingle()
      error = insErr
      id = data?.id ?? null
    }
  } else {
    const { data, error: insErr } = await admin
      .from('onboarding_leads')
      .insert({
        full_name: fullName.length >= 2 ? fullName : null,
        mobile: null,
        install_id: null,
        user_id: userId,
        source,
        updated_at: nowIso,
      })
      .select('id')
      .maybeSingle()
    error = insErr
    id = data?.id ?? null
  }

  if (error) {
    console.error('capture-onboarding-lead failed', error.message)
    return json({ error: 'Could not save details.' }, 500)
  }

  return json({ ok: true, id })
})
