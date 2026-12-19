/// <reference types="npm:@types/node" />
import { Buffer } from 'node:buffer'
import { createHmac, timingSafeEqual } from 'node:crypto'

// Edge Runtime has no global Buffer. An unqualified Buffer.from throws
// ReferenceError, and Deno.serve turns that into a plain 500.
export function signaturesMatch(expected: string, actual: string): boolean {
  const a = Buffer.from(expected)
  const b = Buffer.from(actual)
  if (a.length !== b.length) {
    return false
  }
  return timingSafeEqual(a, b)
}

export function invalidSignatureResponse(): Response {
  return new Response(JSON.stringify({ error: 'invalid signature' }), {
    status: 400,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** 400 when the HMAC is missing or wrong. Null when the body is authentic. */
export function rejectUnsignedWebhook(
  raw: string,
  signature: string,
  secret: string
): Response | null {
  const expected = createHmac('sha256', secret).update(raw).digest('hex')
  if (!signaturesMatch(expected, signature)) {
    return invalidSignatureResponse()
  }
  return null
}
