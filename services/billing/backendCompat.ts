/**
 * Backend compatibility switch for the claim and receipt-email features that need the
 * 20261015 Supabase migrations and the update-welcome-kit-claim / new get-payment-receipt
 * edge functions.
 *
 * Default OFF so a build that ships before those are deployed keeps working against the
 * older backend: delivery details are still sent in the older shape, the claim read uses
 * only older columns, and the "edit address" and "email me the receipt" actions stay hidden.
 *
 * Set EXPO_PUBLIC_BACKEND_V2=true at build time ONLY after the migrations and functions
 * are deployed to the live Supabase project.
 */
export function isBackendV2(env: Record<string, string | undefined> = process.env): boolean {
  const v = String(env.EXPO_PUBLIC_BACKEND_V2 ?? '')
    .trim()
    .toLowerCase()
  return v === 'true' || v === '1' || v === 'yes'
}

// The member access must be written literally: the Expo web bundler only inlines
// process.env.EXPO_PUBLIC_* when it is read as a property, not through the whole object.
export const BACKEND_V2 = isBackendV2({
  EXPO_PUBLIC_BACKEND_V2: process.env.EXPO_PUBLIC_BACKEND_V2,
})

/**
 * Delete-account function switch. Default OFF. Set EXPO_PUBLIC_DELETE_ACCOUNT_FN=true at build time
 * once the delete-account edge function is deployed; until then "Delete my account" stays an email request.
 */
export function isDeleteAccountFn(env: Record<string, string | undefined> = process.env): boolean {
  const v = String(env.EXPO_PUBLIC_DELETE_ACCOUNT_FN ?? '')
    .trim()
    .toLowerCase()
  return v === 'true' || v === '1' || v === 'yes'
}

export const DELETE_ACCOUNT_FN = isDeleteAccountFn({
  EXPO_PUBLIC_DELETE_ACCOUNT_FN: process.env.EXPO_PUBLIC_DELETE_ACCOUNT_FN,
})
