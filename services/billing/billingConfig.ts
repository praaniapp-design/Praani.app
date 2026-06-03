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

export function getBillingExtra(): BillingExtra {
  const extra = readExtra()
  return {
    supabaseUrl: extra.supabaseUrl ?? '',
    supabaseAnonKey: extra.supabaseAnonKey ?? '',
    stripePublishableKey: extra.stripePublishableKey ?? '',
    stripePriceId: extra.stripePriceId ?? '',
    stripeAnnualPriceId: extra.stripeAnnualPriceId ?? extra.stripePriceId ?? '',
    billingSiteUrl: extra.billingSiteUrl ?? AppConfig.siteUrl,
    freeMeditoTrackIds: extra.freeMeditoTrackIds ?? '',
    freeEssentialsTrackIds: extra.freeEssentialsTrackIds ?? '',
    freeYogaCourseIds: extra.freeYogaCourseIds ?? '',
    freeBreathingTechniqueIds: extra.freeBreathingTechniqueIds ?? '',
  }
}

/** True when user explicitly turns off subscriptions (preview / before Stripe is ready). */
export function isBillingExplicitlyDisabled(): boolean {
  const extra = readExtra()
  const flag = (extra.billingDisabled ?? '').toLowerCase()
  return flag === 'true' || flag === '1' || flag === 'yes'
}

/** Supabase auth + sync is wired (may still be preview mode without Stripe). */
export function isBillingConfigured(): boolean {
  const b = getBillingExtra()
  return Boolean(b.supabaseUrl && b.supabaseAnonKey)
}

/**
 * Paywall + paid tiers only when Supabase AND Stripe price are configured.
 * If Stripe is not set up yet, the app stays fully unlocked (no checkout prompts).
 */
export function isPaywallEnabled(): boolean {
  if (isBillingExplicitlyDisabled()) return false
  const b = getBillingExtra()
  return Boolean(b.supabaseUrl && b.supabaseAnonKey && b.stripePriceId && b.stripePublishableKey)
}

export function parseIdList(csv: string | undefined | null): string[] {
  if (!csv || !csv.trim()) return []
  return csv
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}
