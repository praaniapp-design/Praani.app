/**
 * log-client-error — Accept crash / API / payment / auth / otp reports from the app.
 * Writes to public.app_error_logs via service role. No auth required (errors can
 * happen before a session exists). Rate-limited per install_id / IP.
 *
 * Body: { installId?, errorType, message, context?, appVersion? }
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'

const ALLOWED_TYPES = new Set(['crash', 'api', 'payment', 'auth', 'otp', 'unknown'])

const hits = new Map<string, { n: number; t: number }>()

function rateLimited(key: string, max = 30, windowMs = 60_000): boolean {
  const now = Date.now()
  const cur = hits.get(key)
  if (!cur || now - cur.t > windowMs) {
    hits.set(key, { n: 1, t: now })
    return false
  }
  cur.n += 1
  return cur.n > max
}

function cleanMessage(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .slice(0, 2000)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  if (!supabaseUrl || !serviceKey) {
    return json({ error: 'Server misconfigured' }, 500)
  }

  const ip =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'

  let body: Record<string, unknown> = {}
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }

  const installId =
    String(body.installId ?? '')
      .trim()
      .slice(0, 80) || null
  const rateKey = `err:${installId || ip}`
  if (rateLimited(rateKey)) {
    return json({ error: 'Too many requests' }, 429)
  }

  const errorTypeRaw = String(body.errorType ?? 'unknown')
    .trim()
    .toLowerCase()
  const errorType = ALLOWED_TYPES.has(errorTypeRaw) ? errorTypeRaw : 'unknown'
  const message = cleanMessage(body.message)
  if (!message) {
    return json({ error: 'message required' }, 400)
  }

  const appVersion =
    String(body.appVersion ?? '')
      .trim()
      .slice(0, 40) || null

  let context: Record<string, unknown> | null = null
  if (body.context && typeof body.context === 'object' && !Array.isArray(body.context)) {
    try {
      // Cap serialized size
      const raw = JSON.stringify(body.context)
      context = JSON.parse(raw.slice(0, 4000)) as Record<string, unknown>
    } catch {
      context = null
    }
  }

  let userId: string | null = null
  const authHeader = req.headers.get('Authorization')
  if (authHeader && supabaseAnon) {
    try {
      const userClient = createClient(supabaseUrl, supabaseAnon, {
        global: { headers: { Authorization: authHeader } },
      })
      const {
        data: { user },
      } = await userClient.auth.getUser()
      userId = user?.id ?? null
    } catch {
      /* ignore — errors can happen without a valid session */
    }
  }

  const admin = createClient(supabaseUrl, serviceKey)
  const { error } = await admin.from('app_error_logs').insert({
    install_id: installId,
    user_id: userId,
    error_type: errorType,
    message,
    context,
    app_version: appVersion,
  })

  if (error) {
    console.error('log-client-error insert failed', error.message)
    return json({ error: 'Could not store error' }, 500)
  }

  return json({ ok: true })
})
