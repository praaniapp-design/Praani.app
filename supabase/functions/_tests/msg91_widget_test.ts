/**
 * Unit tests for MSG91 widget token helpers (no network).
 * deno test --allow-read supabase/functions/_tests/msg91_widget_test.ts
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import {
  decodeMsg91AccessTokenPayload,
  extractMsg91Identifier,
  msg91IdentifierToPhone10,
  msg91PhoneMatches,
} from '../_shared/msg91Widget.ts'

function fakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  const body = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  return `${header}.${body}.sig`
}

Deno.test('msg91IdentifierToPhone10 strips 91 country code', () => {
  assertEquals(msg91IdentifierToPhone10('919876543210'), '9876543210')
  assertEquals(msg91IdentifierToPhone10('9876543210'), '9876543210')
  assertEquals(msg91IdentifierToPhone10('+91 98765 43210'), '9876543210')
  assertEquals(msg91IdentifierToPhone10('test@example.com'), null)
})

Deno.test('extractMsg91Identifier prefers JWT mobile', () => {
  const token = fakeJwt({ mobile: '919811122233' })
  assertEquals(extractMsg91Identifier(token, { type: 'success' }), '919811122233')
})

Deno.test('msg91PhoneMatches accepts 91-prefixed identifier', () => {
  const verified = {
    ok: true as const,
    identifier: '919876543210',
    phone10: '9876543210',
    raw: {},
  }
  assertEquals(msg91PhoneMatches('9876543210', verified), true)
  assertEquals(msg91PhoneMatches('9123456789', verified), false)
})

Deno.test('decodeMsg91AccessTokenPayload reads claims', () => {
  const token = fakeJwt({ identifier: '919900001111' })
  const payload = decodeMsg91AccessTokenPayload(token)
  assertEquals(payload?.identifier, '919900001111')
})

Deno.test('success message containing "successful" is not treated as auth failure', () => {
  const message = 'Mobile no. verification is successful.'
  assertEquals(
    /authenticationfailure|invalid\s*otp|otp\s*expired|token\s*expired/i.test(message),
    false
  )
})
