/**
 * Park the Thought — one calm line for a worry. Body: { text: string } (max 600 chars).
 * Returns { calm, tag } or { crisis: true }. Non-clinical: never diagnoses, never advises on medication,
 * and any sign of risk skips the model and returns crisis so the app shows real helplines.
 * Nothing is stored or logged: the text is sent to Gemini once and dropped. GEMINI_API_KEY is a function secret.
 */
const cors: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const CRISIS = [
  /\bsuicid/i, /\bkill (my ?self|me)\b/i, /\bend (it all|my life)\b/i, /\bwant to die\b/i, /\bself[- ]?harm/i,
  /\bhurt (my ?self)\b/i, /\bcut(ting)? myself\b/i, /\bno reason to live\b/i, /\bbetter off (dead|without me)\b/i,
  /\boverdose\b/i, /\babuse[ds]?\b/i, /\bunsafe at home\b/i, /मरना|आत्महत्या|खुदकुशी/, /தற்கொலை|சாக வேண்டும்/,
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
  const body = await req.json().catch(() => ({}))
  const text = String(body?.text ?? '').trim().slice(0, 600)
  if (text.length < 2) return json({ error: 'Empty' }, 400)
  if (CRISIS.some((r) => r.test(text))) return json({ crisis: true })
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
                risk: { type: 'BOOLEAN', description: 'true ONLY for self-harm, suicide, harm to others, abuse or danger. Work stress, deadlines and conflict are false.' },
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
    if (!calm || words > 45 || /therap|medicat|diagnos|disorder|\bHR\b/i.test(calm)) return json({ error: 'Unavailable' }, 503)
    const tag = TAGS.includes(out?.tag) ? out.tag : 'other'
    return json({ calm, tag })
  } catch {
    return json({ error: 'Unavailable' }, 503)
  }
})
