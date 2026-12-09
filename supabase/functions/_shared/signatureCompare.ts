/**
 * Constant-time comparison of two signature strings.
 * Pure Web APIs only: the Supabase Edge Runtime has no global Node Buffer,
 * so Buffer.from here would throw ReferenceError (a plain 500).
 */
export function signaturesMatch(expected: string, actual: string): boolean {
  const a = new TextEncoder().encode(expected)
  const b = new TextEncoder().encode(actual)
  if (a.length === 0 || a.length !== b.length) {
    return false
  }
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i]
  }
  return diff === 0
}

/** HMAC-SHA256 hex digest via Web Crypto (same output as Razorpay's signature). */
export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
  return Array.from(new Uint8Array(mac), (x) => x.toString(16).padStart(2, '0')).join('')
}
