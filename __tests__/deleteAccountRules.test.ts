import {
  anonymizedEmail,
  authAction,
  claimBlocksDeletion,
  isConfirmed,
  scrubbedClaimFields,
} from '../supabase/functions/_shared/deleteAccountRules'
import { isDeleteAccountFn } from '../services/billing/backendCompat'
import fs from 'fs'
import path from 'path'

describe('delete-account rules', () => {
  it('needs the typed word DELETE', () => {
    expect(isConfirmed({ confirm: 'DELETE' })).toBe(true)
    expect(isConfirmed({ confirm: ' delete ' })).toBe(true)
    expect(isConfirmed({})).toBe(false)
    expect(isConfirmed(null)).toBe(false)
    expect(isConfirmed({ confirm: true })).toBe(false)
  })
  it('blocks while a parcel is still moving', () => {
    for (const s of ['pending', 'packed', 'shipped', 'dispatched'])
      expect(claimBlocksDeletion(s)).toBe(true)
    for (const s of ['delivered', 'cancelled']) expect(claimBlocksDeletion(s)).toBe(false)
  })
  it('keeps the login row (renamed and locked) when a legal record exists', () => {
    expect(authAction({ payments: 0, claims: 0, subscriptions: 0 })).toBe('delete')
    expect(authAction({ payments: 1, claims: 0, subscriptions: 0 })).toBe('anonymize')
    expect(authAction({ payments: 0, claims: 1, subscriptions: 0 })).toBe('anonymize')
    expect(authAction({ payments: 0, claims: 0, subscriptions: 2 })).toBe('anonymize')
    expect(anonymizedEmail('abc')).toBe('deleted-abc@deleted.invalid')
  })
  it('scrubs personal fields on a finished claim and leaves fulfilment fields alone', () => {
    const f = scrubbedClaimFields()
    expect(f.full_name).toBe('Deleted member')
    expect(f.address_line1).toBeNull()
    expect(Object.keys(f)).not.toEqual(
      expect.arrayContaining(['status', 'courier', 'tracking_ref', 'payment_id'])
    )
  })
  it('function never touches payments or the OTP flow', () => {
    const src = fs.readFileSync(
      path.join(__dirname, '../supabase/functions/delete-account/index.ts'),
      'utf8'
    )
    expect(src).not.toMatch(/from\('kit_payments'\)\s*\.(delete|update)/)
    expect(src).not.toMatch(/razorpay/i)
    expect(src).toMatch(/Unauthorized/)
  })
  it('app flag defaults off', () => {
    expect(isDeleteAccountFn({})).toBe(false)
    expect(isDeleteAccountFn({ EXPO_PUBLIC_DELETE_ACCOUNT_FN: 'true' })).toBe(true)
  })
})
