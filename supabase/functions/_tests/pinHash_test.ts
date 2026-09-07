import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { hashSecret, verifySecret } from '../_shared/pinHash.ts'

Deno.test('hashSecret / verifySecret roundtrip', async () => {
  const secret = '482913'
  const stored = await hashSecret(secret)
  assertEquals(await verifySecret(secret, stored), true)
  assertEquals(await verifySecret('000000', stored), false)
  assertEquals(await verifySecret(secret, 'pbkdf2$1$not$valid'), false)
})
