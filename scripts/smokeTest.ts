/**
 * Membership smoke outline — expected Supabase side-effects for launch QA.
 * Print with: npx ts-node scripts/smokeTest.ts
 * (Or open docs/qa/launch-test-checklist.md for the full manual path.)
 */

export const SMOKE_STEPS = [
  {
    id: 'lead',
    title: 'Fresh install soft lead',
    expect: 'onboarding_leads row with full_name and/or mobile; phone_verified_at null',
  },
  {
    id: 'otp',
    title: 'OTP verify',
    expect: 'onboarding_leads.phone_verified_at set via member-auth verify-otp-token',
  },
  {
    id: 'register',
    title: 'Member register',
    expect: 'member_accounts row for user_id; lead status converted when paid path registers',
  },
  {
    id: 'order',
    title: 'Razorpay order create',
    expect: 'kit_payments row status=created with razorpay_order_id',
  },
  {
    id: 'capture',
    title: 'Webhook capture',
    expect: 'kit_payments status=captured and period_end set',
  },
  {
    id: 'claim',
    title: 'Welcome Kit claim',
    expect: 'welcome_kit_claims row for payment_id (not headphone_claims)',
  },
  {
    id: 'entitle',
    title: 'Entitlement sync',
    expect: 'fetchEntitlements returns isPro=true for captured period',
  },
  {
    id: 'relogin',
    title: 'Sign out + OTP login',
    expect: 'Same mobile restores isPro from kit_payments',
  },
  {
    id: 'errors',
    title: 'Client error log',
    expect: 'log-client-error writes app_error_logs row',
  },
] as const

// eslint-disable-next-line no-console
console.log('Membership smoke steps:')
for (const step of SMOKE_STEPS) {
  // eslint-disable-next-line no-console
  console.log(`- [${step.id}] ${step.title}: ${step.expect}`)
}
