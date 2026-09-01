import * as Linking from 'expo-linking'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getBillingExtra } from './billingConfig'

export type CheckoutInvokeResult = { url?: string; error?: string }

export type CheckoutOptions = {
  priceId?: string
  /** Stripe subscription trial length in days */
  trialPeriodDays?: number
}

export async function startSubscriptionCheckout(
  supabase: SupabaseClient,
  options?: CheckoutOptions
): Promise<void> {
  const body: { priceId?: string; trialPeriodDays?: number } = {}
  if (options?.priceId) {
    body.priceId = options.priceId
  }
  if (options?.trialPeriodDays != null) {
    body.trialPeriodDays = options.trialPeriodDays
  }

  const { data, error } = await supabase.functions.invoke<CheckoutInvokeResult>(
    'create-checkout-session',
    { body }
  )

  if (error) {
    throw new Error(error.message ?? 'Checkout failed')
  }
  const url = data?.url
  if (!url) {
    throw new Error(data?.error ?? 'No checkout URL returned')
  }

  const canOpen = await Linking.canOpenURL(url)
  if (!canOpen) {
    throw new Error('Cannot open checkout URL')
  }
  await Linking.openURL(url)
}

export async function openCustomerPortal(supabase: SupabaseClient): Promise<void> {
  const { data, error } = await supabase.functions.invoke<CheckoutInvokeResult>(
    'create-portal-session',
    { body: {} }
  )
  if (error) {
    throw new Error(error.message ?? 'Portal failed')
  }
  const url = data?.url
  if (!url) {
    throw new Error(data?.error ?? 'No portal URL')
  }
  await Linking.openURL(url)
}

export function getDefaultStripePriceId(): string {
  return getBillingExtra().stripePriceId
}

export function getAnnualStripePriceId(): string {
  return getBillingExtra().stripeAnnualPriceId
}
