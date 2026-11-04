import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import {
  planFromMemberType,
  priceForPlan,
  FULL_PAISE,
  CORPORATE_PAISE,
  KIT_ORDER_PAISE,
} from '../_shared/pricing.ts'

Deno.test('catalog matches the live test amounts', () => {
  assertEquals(FULL_PAISE, 399900)
  assertEquals(CORPORATE_PAISE, 199900)
  assertEquals(KIT_ORDER_PAISE, 100)
})

Deno.test('planFromMemberType maps corporate to corporate paise', () => {
  const priced = planFromMemberType('corporate')
  assertEquals(priced.plan, 'annual_corporate')
  assertEquals(priced.amountPaise, CORPORATE_PAISE)
  assertEquals(priced.amountPaise, 199900)
  assertEquals(priced.memberType, 'corporate')
})

Deno.test('priceForPlan accepts only catalog plans and rejects spoofed values', () => {
  assertEquals(priceForPlan('annual_corporate')?.amountPaise, CORPORATE_PAISE)
  assertEquals(priceForPlan('annual_full')?.amountPaise, FULL_PAISE)
  assertEquals(priceForPlan('annual_test'), null)
  assertEquals(priceForPlan('corporate'), null)
  assertEquals(priceForPlan('1'), null)
  assertEquals(priceForPlan(null), null)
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
