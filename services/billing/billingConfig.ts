import Constants from 'expo-constants'
import { AppConfig } from '../../constants/AppConfig'

export type BillingExtra = {
  supabaseUrl: string
  supabaseAnonKey: string
  stripePublishableKey: string
  stripePriceId: string
  stripeAnnualPriceId: string
  billingSiteUrl: string
  freeMeditoTrackIds: string
  freeEssentialsTrackIds: string
  freeYogaCourseIds: string
  freeBreathingTechniqueIds: string
}

function readExtra(): Record<string, string | undefined> {
  return (Constants.expoConfig?.extra ??
    (Constants as { manifest?: { extra?: Record<string, string> } }).manifest?.extra ??
    {}) as Record<string, string | undefined>
}

function firstNonEmpty(...values: (string | undefined | null)[]): string {
  for (const value of values) {
    const trimmed = String(value ?? '').trim()
    if (trimmed) {
      return trimmed
    }
  }
  return ''
}

function publicEnv(
  name:
    | 'EXPO_PUBLIC_SUPABASE_URL'
    | 'EXPO_PUBLIC_SUPABASE_ANON_KEY'
    | 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY'
    | 'EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY'
    | 'EXPO_PUBLIC_STRIPE_PRICE_ID'
    | 'EXPO_PUBLIC_STRIPE_ANNUAL_PRICE_ID'
    | 'EXPO_PUBLIC_SITE_URL'
    | 'EXPO_PUBLIC_BILLING_SITE_URL'
    | 'EXPO_PUBLIC_BILLING_DISABLED'
): string {
  if (typeof process === 'undefined' || !process.env) {
    return ''
  }
  switch (name) {
    case 'EXPO_PUBLIC_SUPABASE_URL':
      return String(process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim()
    case 'EXPO_PUBLIC_SUPABASE_ANON_KEY':
      return String(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim()
    case 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY':
      return String(process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim()
    case 'EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY':
      return String(process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '').trim()
    case 'EXPO_PUBLIC_STRIPE_PRICE_ID':
      return String(process.env.EXPO_PUBLIC_STRIPE_PRICE_ID ?? '').trim()
    case 'EXPO_PUBLIC_STRIPE_ANNUAL_PRICE_ID':
      return String(process.env.EXPO_PUBLIC_STRIPE_ANNUAL_PRICE_ID ?? '').trim()
    case 'EXPO_PUBLIC_SITE_URL':
      return String(process.env.EXPO_PUBLIC_SITE_URL ?? '').trim()
    case 'EXPO_PUBLIC_BILLING_SITE_URL':
      return String(process.env.EXPO_PUBLIC_BILLING_SITE_URL ?? '').trim()
    case 'EXPO_PUBLIC_BILLING_DISABLED':
      return String(process.env.EXPO_PUBLIC_BILLING_DISABLED ?? '').trim()
    default:
      return ''
  }
}

export function getBillingExtra(): BillingExtra {
  const extra = readExtra()
  return {
    supabaseUrl: firstNonEmpty(extra.supabaseUrl, publicEnv('EXPO_PUBLIC_SUPABASE_URL')),
    supabaseAnonKey: firstNonEmpty(
      extra.supabaseAnonKey,
      publicEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY'),
      publicEnv('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY')
    ),
    stripePublishableKey: firstNonEmpty(
      extra.stripePublishableKey,
      publicEnv('EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY')
    ),
    stripePriceId: firstNonEmpty(extra.stripePriceId, publicEnv('EXPO_PUBLIC_STRIPE_PRICE_ID')),
    stripeAnnualPriceId: firstNonEmpty(
      extra.stripeAnnualPriceId,
      extra.stripePriceId,
      publicEnv('EXPO_PUBLIC_STRIPE_ANNUAL_PRICE_ID'),
      publicEnv('EXPO_PUBLIC_STRIPE_PRICE_ID')
    ),
    billingSiteUrl: firstNonEmpty(
      extra.billingSiteUrl,
      publicEnv('EXPO_PUBLIC_SITE_URL'),
      publicEnv('EXPO_PUBLIC_BILLING_SITE_URL'),
      AppConfig.siteUrl
    ),
    freeMeditoTrackIds: extra.freeMeditoTrackIds ?? '',
    freeEssentialsTrackIds: extra.freeEssentialsTrackIds ?? '',
    freeYogaCourseIds: extra.freeYogaCourseIds ?? '',
    freeBreathingTechniqueIds: extra.freeBreathingTechniqueIds ?? '',
  }
}

/** True when user explicitly turns off membership paywall (preview / before Razorpay is live). */
export function isBillingExplicitlyDisabled(): boolean {
  const extra = readExtra()
  const flag = firstNonEmpty(
    extra.billingDisabled,
    publicEnv('EXPO_PUBLIC_BILLING_DISABLED')
  ).toLowerCase()
  return flag === 'true' || flag === '1' || flag === 'yes'
}

/** Supabase auth + sync is wired (may still be preview mode with paywall off). */
export function isBillingConfigured(): boolean {
  const b = getBillingExtra()
  return Boolean(b.supabaseUrl && b.supabaseAnonKey)
}

/**
 * Paywall + paid tiers when Supabase is configured and billing is not disabled.
 * Razorpay yearly membership is the checkout; Stripe keys are optional leftovers.
 */
export function isPaywallEnabled(): boolean {
  if (isBillingExplicitlyDisabled()) {
    return false
  }
  return isBillingConfigured()
}

export function parseIdList(csv: string | undefined | null): string[] {
  if (!csv || !csv.trim()) {
    return []
  }
  return csv
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}
