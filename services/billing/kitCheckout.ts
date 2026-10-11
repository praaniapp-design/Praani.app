import type { SupabaseClient } from '@supabase/supabase-js'
import { Platform } from 'react-native'
import { MEMBERSHIP_PRODUCT_NAME, planFromMemberType } from '../../constants/MembershipPricing'
import type { MemberType, MembershipPlan } from '../../constants/MembershipPricing'
import { edgeFunctionErrorMessage } from './edgeFunctionError'
import { getOrCreateInstallId } from './installId'

type OrderResponse = {
  orderId: string
  amount: number
  currency: string
  keyId: string
  plan?: MembershipPlan
  error?: string
}

type VerifyResponse = {
  ok?: boolean
  paymentId?: string
  error?: string
}

type RazorpaySuccess = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

type RazorpayFailed = {
  error?: {
    description?: string
    reason?: string
    code?: string
  }
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, handler: (response: RazorpayFailed) => void) => void
    }
  }
}

function loadRazorpayScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay only works on web'))
  }
  if (window.Razorpay) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-razorpay]')
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Razorpay script failed')))
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.dataset.razorpay = '1'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Razorpay script failed'))
    document.body.appendChild(script)
  })
}

/** Warm the Razorpay script before Pay — shrinks wait after “Pay now”. */
export function preloadRazorpayCheckout(): void {
  if (Platform.OS !== 'web') {
    return
  }
  void loadRazorpayScript().catch(() => {
    /* best-effort */
  })
}

export async function startMembershipCheckout(
  supabase: SupabaseClient,
  memberType?: MemberType,
  options?: {
    onCheckoutReady?: () => void
    /** Trusted phone / name so Razorpay never re-asks for contact. */
    prefill?: { contact?: string; name?: string }
  }
): Promise<{ paymentRowId: string; plan: MembershipPlan }> {
  if (Platform.OS !== 'web') {
    throw new Error('Payment is available in the web / installed app')
  }

  const plan = planFromMemberType(memberType)
  const installId = await getOrCreateInstallId()
  const idempotencyKey = checkoutIdempotencyKey(plan)

  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('Sign in with your mobile number before paying.')
  }

  // Load script in parallel with order creation.
  const scriptReady = loadRazorpayScript()

  const { data, error } = await supabase.functions.invoke<OrderResponse>('create-razorpay-order', {
    body: { installId, plan, idempotencyKey },
  })
  if (error) {
    throw new Error(await edgeFunctionErrorMessage(error, data?.error ?? 'Could not create order'))
  }
  if (!data?.orderId || !data.keyId) {
    throw new Error(data?.error ?? 'Invalid order response')
  }

  const chargedPlan = data.plan ?? plan
  const chargedRupees = Math.round(Number(data.amount) / 100)
  await scriptReady
  if (!window.Razorpay) {
    throw new Error('Checkout could not load. Refresh the page and try again.')
  }

  options?.onCheckoutReady?.()
  // Let React unmount the preparing overlay before Razorpay's iframe mounts.
  // Opening checkout under a covering layer blocks the first tap and looks frozen.
  await new Promise<void>((resolve) => {
    const done = () => resolve()
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setTimeout(done, 40))
      })
    } else {
      setTimeout(done, 80)
    }
  })

  const contactDigits = String(options?.prefill?.contact ?? '')
    .replace(/\D/g, '')
    .slice(-10)
  const prefillName = options?.prefill?.name?.trim() || undefined
  const hasTrustedContact = contactDigits.length === 10

  const payment = await new Promise<RazorpaySuccess>((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: data.keyId,
      amount: data.amount,
      currency: data.currency,
      name: MEMBERSHIP_PRODUCT_NAME,
      description: `Membership · ₹${chargedRupees.toLocaleString('en-IN')}`,
      order_id: data.orderId,
      theme: { color: '#2E5E4E' },
      ...(hasTrustedContact || prefillName
        ? {
            prefill: {
              ...(hasTrustedContact ? { contact: contactDigits } : {}),
              ...(prefillName ? { name: prefillName } : {}),
            },
          }
        : {}),
      ...(hasTrustedContact
        ? {
            readonly: { contact: true },
            hidden: { contact: true },
          }
        : {}),
      handler: (response: RazorpaySuccess) => resolve(response),
      modal: {
        ondismiss: () => reject(new Error('Payment cancelled')),
      },
    })
    rzp.on('payment.failed', (response: RazorpayFailed) => {
      const message =
        response.error?.description ?? response.error?.reason ?? 'Payment failed. Please try again.'
      reject(new Error(message))
    })
    rzp.open()
  })

  const { data: verified, error: verifyErr } = await supabase.functions.invoke<VerifyResponse>(
    'verify-razorpay-payment',
    {
      body: {
        razorpay_order_id: payment.razorpay_order_id,
        razorpay_payment_id: payment.razorpay_payment_id,
        razorpay_signature: payment.razorpay_signature,
      },
    }
  )
  if (verifyErr) {
    throw new Error(
      await edgeFunctionErrorMessage(verifyErr, verified?.error ?? 'Payment verification failed')
    )
  }
  if (!verified?.ok || !verified.paymentId) {
    throw new Error(verified?.error ?? 'Payment not confirmed')
  }

  // R-008: Poll until the captured row is readable by the current user's
  // RLS context. Do not advance UI to "paid" until this succeeds.
  const captured = await pollForCapturedPayment(supabase, payment.razorpay_order_id)
  if (!captured) {
    throw new Error(
      'Payment received — we’re confirming it now. Give it a moment, then try again from Membership.'
    )
  }

  clearCheckoutIdempotencyKey(plan)
  return { paymentRowId: verified.paymentId, plan: chargedPlan }
}

const CHECKOUT_KEY_PREFIX = 'praani.checkout.idempotency.'

function browserSessionStorage(): {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
} | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null
  }
  return window.sessionStorage
}

function checkoutIdempotencyKey(plan: string): string {
  const storage = browserSessionStorage()
  if (!storage) {
    return `${plan}-${Date.now()}`
  }
  const storageKey = `${CHECKOUT_KEY_PREFIX}${plan}`
  const existing = storage.getItem(storageKey)
  if (existing) {
    return existing
  }
  const randomUUID = window.crypto?.randomUUID?.bind(window.crypto)
  const key = typeof randomUUID === 'function' ? randomUUID() : `${plan}-${Date.now()}`
  storage.setItem(storageKey, key)
  return key
}

function clearCheckoutIdempotencyKey(plan: string): void {
  browserSessionStorage()?.removeItem(`${CHECKOUT_KEY_PREFIX}${plan}`)
}

export type PaymentRecovery = 'none' | 'pending' | 'captured' | 'failed'

/** Ask the server whether an open checkout was already paid. Does not create a charge. */
export async function recoverOpenPayment(supabase: SupabaseClient): Promise<PaymentRecovery> {
  const { data, error } = await supabase.functions.invoke<{ state?: string }>(
    'reconcile-membership-payment',
    { body: {} }
  )
  if (error || !data?.state) {
    return 'none'
  }
  if (data.state === 'captured' || data.state === 'pending' || data.state === 'failed') {
    return data.state
  }
  return 'none'
}

/** @deprecated Use startMembershipCheckout */
export const startKitCheckout = startMembershipCheckout

/**
 * R-008: After verify-razorpay-payment returns ok, the Supabase row update
 * may take a few milliseconds to be visible via RLS. Poll for the captured row
 * so callers can confidently update UI without a stale-read race.
 */
export async function pollForCapturedPayment(
  supabase: SupabaseClient,
  orderId: string,
  maxRetries = 6,
  intervalMs = 1500
): Promise<boolean> {
  for (let i = 0; i < maxRetries; i++) {
    const { data } = await supabase
      .from('kit_payments')
      .select('status')
      .eq('razorpay_order_id', orderId)
      .eq('status', 'captured')
      .maybeSingle()
    if (data) {
      return true
    }
    if (i < maxRetries - 1) {
      await new Promise((res) => setTimeout(res, intervalMs))
    }
  }
  return false
}

export async function fetchCapturedKitPaymentId(supabase: SupabaseClient): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return null
  }
  const nowIso = new Date().toISOString()
  const { data } = await supabase
    .from('kit_payments')
    .select('id')
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .gt('period_end', nowIso)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  return data?.id ?? null
}

export async function fetchOwnHeadphoneClaim(
  supabase: SupabaseClient
): Promise<{ id: string; status: string } | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return null
  }
  const { data } = await supabase
    .from('welcome_kit_claims')
    .select('id, status')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  return data ?? null
}

export async function submitHeadphoneClaim(
  supabase: SupabaseClient,
  fields: {
    fullName: string
    organizationEmail: string
    ecNo: string
    branchAddress: string
    mobile: string
  }
): Promise<{ claimId: string }> {
  const { data, error } = await supabase.functions.invoke<{
    ok?: boolean
    claimId?: string
    error?: string
  }>('submit-welcome-kit-claim', { body: fields })
  if (error) {
    const msg =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : error.message
    throw new Error(msg ?? 'Claim failed')
  }
  if (!data?.ok || !data.claimId) {
    throw new Error(data?.error ?? 'Claim failed')
  }
  return { claimId: data.claimId }
}
