import Constants from 'expo-constants'
import { AppConfig } from '../../constants/AppConfig'

export type BillingExtra = {
  supabaseUrl: string
  supabaseAnonKey: string
  stripePublishableKey: string
  stripePriceId: string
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
    billingSiteUrl: extra.billingSiteUrl ?? AppConfig.siteUrl,
    freeMeditoTrackIds: extra.freeMeditoTrackIds ?? '',
    freeEssentialsTrackIds: extra.freeEssentialsTrackIds ?? '',
    freeYogaCourseIds: extra.freeYogaCourseIds ?? '',
    freeBreathingTechniqueIds: extra.freeBreathingTechniqueIds ?? '',
  }
}

/** Billing / Supabase is configured (enforces free tier + paywall when not Pro). */
export function isBillingConfigured(): boolean {
  const b = getBillingExtra()
  return Boolean(b.supabaseUrl && b.supabaseAnonKey)
}

export function parseIdList(csv: string | undefined | null): string[] {
  if (!csv || !csv.trim()) return []
  return csv
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}
