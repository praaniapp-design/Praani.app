import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { planFromMemberType, FULL_PAISE, CORPORATE_PAISE } from '../_shared/pricing.ts'

Deno.test('planFromMemberType maps corporate to corporate paise', () => {
  const priced = planFromMemberType('corporate')
  assertEquals(priced.plan, 'annual_corporate')
  assertEquals(priced.amountPaise, CORPORATE_PAISE)
  assertEquals(priced.amountPaise, 199900)
  assertEquals(priced.memberType, 'corporate')
})

Deno.test('planFromMemberType maps other/null/test to full paise (not ₹1)', () => {
  for (const type of ['other', null, 'test', undefined, 'unknown'] as const) {
    const priced = planFromMemberType(type)
    assertEquals(priced.plan, 'annual_full')
    assertEquals(priced.amountPaise, FULL_PAISE)
    assertEquals(priced.amountPaise, 399900)
    assertEquals(priced.memberType, 'other')
  }
})
