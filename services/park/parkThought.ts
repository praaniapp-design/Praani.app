/**
 * Park the Thought client. With EXPO_PUBLIC_PARK_AI=true it asks the park-thought edge function for one calm
 * line (Gemini, server-side key). Otherwise, offline, or on any error it uses the local calm line.
 * Crisis wording is caught here first and never leaves the device.
 */
import { isCrisis, localCalmLine, type ParkTag } from '../../moment/next/logic/park'

export type ParkResult =
  | { crisis: true }
  | { crisis: false; calm: string; tag: ParkTag; source: 'ai' | 'local' }

export function parkAiEnabled(): boolean {
  return String(process.env.EXPO_PUBLIC_PARK_AI ?? '').trim() === 'true'
}

export async function parkThought(text: string): Promise<ParkResult> {
  if (isCrisis(text)) return { crisis: true }
  const local = localCalmLine(text)
  const url = String(process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim()
  const key = String(
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
      ''
  ).trim()
  if (!parkAiEnabled() || !url || !key) return { crisis: false, ...local, source: 'local' }
  try {
    const ctl = new AbortController()
    const t = setTimeout(() => ctl.abort(), 6000)
    const r = await fetch(`${url}/functions/v1/park-thought`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify({ text }),
      signal: ctl.signal,
    })
    clearTimeout(t)
    const j = await r.json().catch(() => ({}))
    if (j?.crisis) return { crisis: true }
    if (r.ok && typeof j?.calm === 'string' && j.calm) {
      return { crisis: false, calm: j.calm, tag: (j.tag as ParkTag) ?? local.tag, source: 'ai' }
    }
  } catch {
    /* offline or slow: local line */
  }
  return { crisis: false, ...local, source: 'local' }
}
