/**
 * Durable rate limits stored in Postgres (auth_rate_take). Works across every
 * edge isolate. If the database call fails, falls back to an in-memory window so
 * sign-in never breaks because of the limiter itself.
 */
export type RateRule = { key: string; window: number; max: number }

type RpcClient = {
  rpc: (
    fn: string,
    args: Record<string, unknown>
  ) => PromiseLike<{ data: unknown; error: { message: string } | null }>
}

const memory = new Map<string, number[]>()

export function memoryTake(rules: RateRule[], now = Date.now()): number {
  let wait = 0
  for (const r of rules) {
    const hits = (memory.get(r.key) ?? []).filter((t) => now - t < r.window * 1000)
    memory.set(r.key, hits)
    if (hits.length >= r.max) {
      const oldest = hits[hits.length - r.max]
      wait = Math.max(wait, Math.ceil((oldest + r.window * 1000 - now) / 1000), 1)
    }
  }
  if (wait > 0) return wait
  for (const r of rules) memory.get(r.key)!.push(now)
  return 0
}

export async function takeRateLimit(admin: RpcClient, rules: RateRule[]): Promise<number> {
  try {
    const { data, error } = await admin.rpc('auth_rate_take', { p_rules: rules })
    if (error) throw new Error(error.message)
    const n = Number(data)
    return Number.isFinite(n) ? n : 0
  } catch (e) {
    console.error('rateLimit: durable store unavailable, using memory', String(e))
    return memoryTake(rules)
  }
}

export function tooManyMessage(waitSec: number): string {
  const mins = Math.ceil(waitSec / 60)
  if (waitSec < 60) return 'Too many tries. Try again in a minute.'
  if (mins >= 120) return `Too many tries today. Try again in about ${Math.round(mins / 60)} hours.`
  return `Too many tries. Try again in ${mins} min.`
}

export function clientIp(req: Request): string {
  // Supabase's edge sets x-forwarded-for to the caller; cf-connecting-ip is the proxy hop.
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('cf-connecting-ip') ||
    'unknown'
  )
}

/** Rules for an action: per phone (10 min + day), per network, per install. */
export function otpRules(
  action: string,
  phone: string,
  ip: string,
  installId: string,
  scale = 1
): RateRule[] {
  const rules: RateRule[] = [
    { key: `${action}:phone:${phone}`, window: 600, max: 5 * scale },
    { key: `${action}:phone-day:${phone}`, window: 86400, max: 10 * scale },
  ]
  if (ip && ip !== 'unknown')
    rules.push({ key: `${action}:ip:${ip}`, window: 600, max: 150 * scale })
  if (installId) rules.push({ key: `${action}:install:${installId}`, window: 600, max: 5 * scale })
  return rules
}
