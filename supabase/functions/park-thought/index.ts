/**
 * Park the Thought — one calm line for a worry. Body: { text: string } (max 600 chars).
 * Returns { calm, tag } or { crisis: true }. Non-clinical: never diagnoses, never advises on medication,
 * and any sign of risk skips the model and returns crisis so the app shows real helplines.
 * Nothing is stored or logged: the text is sent to Gemini once and dropped. GEMINI_API_KEY is a function secret.
 * Abuse protection: browser-origin allow-list, 600-char cap, 20 calls a day per member (signed-in JWT) or 40 per guest
 * network (/24; salted hash, raw IPs are never stored), and a 3000-a-day ceiling for the whole app. Over the limit → 429 and
 * the app quietly uses its built-in calm line.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'

const PER_MEMBER = 20
/** Guests share office NAT and mobile carriers rotate IPs, so guests are counted per /24 (IPv4) or /48 (IPv6) network. */
const PER_NETWORK = 40
const GLOBAL = 3000
const ORIGINS = [
  /^https:\/\/(www\.)?praani\.app$/,
  /^https:\/\/([a-z0-9-]+\.)?wellness[a-z0-9-]*\.pages\.dev$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
]

async function sha(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(b)]
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32)
}

async function callerKey(req: Request): Promise<string> {
  const url = Deno.env.get('SUPABASE_URL') ?? ''
  const salt = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '').slice(-16)
  const auth = req.headers.get('Authorization') ?? ''
  if (auth.startsWith('Bearer ey')) {
    try {
      const c = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
        global: { headers: { Authorization: auth } },
      })
      const { data } = await c.auth.getUser()
      if (data?.user?.id) return 'm:' + (await sha(salt + data.user.id))
    } catch {
      /* fall back to IP */
    }
  }
  const ip =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  const net = ip.includes(':')
    ? ip.split(':').slice(0, 3).join(':')
    : ip.split('.').slice(0, 3).join('.')
  return 'ip:' + (await sha(salt + net))
}

async function allowed(req: Request): Promise<boolean> {
  const admin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
  const key = await callerKey(req)
  const mine = await admin.rpc('park_thought_hit', {
    p_key: key,
    p_limit: key.startsWith('m:') ? PER_MEMBER : PER_NETWORK,
  })
  if (mine.error || mine.data !== true) return false
  const all = await admin.rpc('park_thought_hit', { p_key: 'global', p_limit: GLOBAL })
  return !all.error && all.data === true
}
const cors: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })

const CRISIS = [
  /\bsuicid/i,
  /\bkill (my ?self|me)\b/i,
  /\bend (it all|my life)\b/i,
  /\bwant to die\b/i,
  /\bself[- ]?harm/i,
  /\bhurt (my ?self)\b/i,
  /\bcut(ting)? myself\b/i,
  /\bno reason to live\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\boverdose\b/i,
  /\babuse[ds]?\b/i,
  /\bunsafe at home\b/i,
  /मरना|आत्महत्या|खुदकुशी/,
  /தற்கொலை|சாக வேண்டும்/,
]
const TAGS = ['work', 'people', 'future', 'self', 'body', 'other']
const SYSTEM = `You are Praani, a calm, warm colleague inside a workplace wellbeing app for Indian office employees.
The person has "parked" a worry. Reply with JSON only: {"calm": "...", "tag": "work|people|future|self|body|other", "risk": false}.
Rules for "calm": one or two short sentences, max 32 words, plain Indian English, kind and practical.
Start with "Parked." Acknowledge the feeling, then offer one small, doable next step or a gentler way to see it.
Never diagnose, never mention therapy, medication or disorders, never promise outcomes, never mention employers or HR.
Set "risk": true only if the text mentions self-harm, suicide, harming someone, abuse or being in danger; then "calm": "". Ordinary work stress, deadlines, conflict and worry are "risk": false.`

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const origin = req.headers.get('Origin')
  if (origin && !ORIGINS.some((r) => r.test(origin))) return json({ error: 'Forbidden' }, 403)
  const body = await req.json().catch(() => ({}))
  const text = String(body?.text ?? '')
    .trim()
    .slice(0, 600)
  if (text.length < 2) return json({ error: 'Empty' }, 400)
  if (CRISIS.some((r) => r.test(text))) return json({ crisis: true })
  if (!(await allowed(req))) return json({ error: 'Limit reached', limited: true }, 429)
  const key = Deno.env.get('GEMINI_API_KEY')
  if (!key) return json({ error: 'Unavailable' }, 503)
  try {
    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: [{ role: 'user', parts: [{ text }] }],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 300,
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                calm: { type: 'STRING' },
                tag: { type: 'STRING', enum: TAGS },
                risk: {
                  type: 'BOOLEAN',
                  description:
                    'true ONLY for self-harm, suicide, harm to others, abuse or danger. Work stress, deadlines and conflict are false.',
                },
              },
              required: ['calm', 'tag', 'risk'],
            },
          },
        }),
      }
    )
    if (!r.ok) return json({ error: 'Unavailable' }, 503)
    const data = await r.json()
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    const out = JSON.parse(raw)
    if (out?.risk === true) return json({ crisis: true })
    const calm = String(out?.calm ?? '').trim()
    const words = calm.split(/\s+/).length
    if (!calm || words > 45 || /therap|medicat|diagnos|disorder|\bHR\b/i.test(calm))
      return json({ error: 'Unavailable' }, 503)
    const tag = TAGS.includes(out?.tag) ? out.tag : 'other'
    return json({ calm, tag })
  } catch {
    return json({ error: 'Unavailable' }, 503)
  }
})
