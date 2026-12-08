import type { SupabaseClient } from '@supabase/supabase-js'
import { BACKEND_V2 } from './backendCompat'
import { Platform } from 'react-native'
import { MEMBERSHIP_PRODUCT_NAME, planFromMemberType } from '../../constants/MembershipPricing'
import type { MemberType, MembershipPlan } from '../../constants/MembershipPricing'
import { authEmailOf, isGoogleAuthUser } from '../auth/googleIdentity'
import { edgeFunctionErrorMessage } from './edgeFunctionError'
import { getOrCreateInstallId } from './installId'
import { linkGoogleMember } from './memberAuth'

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
    /** TEMPORARY: `annual_test` (₹2). Plan id only; the server decides the amount. */
    planOverride?: string
    /** Trusted phone / name so Razorpay never re-asks for contact. */
    prefill?: { contact?: string; name?: string }
  }
): Promise<{ paymentRowId: string; plan: MembershipPlan }> {
  if (Platform.OS !== 'web') {
    throw new Error('Payment is available in the web / installed app')
  }

  const plan =
    (options?.planOverride as MembershipPlan | undefined) ?? planFromMemberType(memberType)
  const installId = await getOrCreateInstallId()
  const idempotencyKey = checkoutIdempotencyKey(plan)

  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('Sign in before paying.')
  }
  if (isGoogleAuthUser(session.user)) {
    await linkGoogleMember(supabase)
  }
  const payerEmail = authEmailOf(session.user)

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
      description: `${
        chargedPlan === 'annual_test' ? 'Test payment' : 'Membership'
      } · ₹${chargedRupees.toLocaleString('en-IN')}`,
      order_id: data.orderId,
      theme: { color: '#2E5E4E' },
      ...(hasTrustedContact || prefillName || payerEmail
        ? {
            prefill: {
              ...(hasTrustedContact ? { contact: contactDigits } : {}),
              ...(prefillName ? { name: prefillName } : {}),
              ...(payerEmail ? { email: payerEmail } : {}),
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
  // Razorpay already took money. If verify's HTTP call fails (mobile network /
  // FunctionsFetchError), ask reconcile + poll before showing an error.
  if (verifyErr || !verified?.ok || !verified.paymentId) {
    const recovered = await recoverOpenPayment(supabase)
    if (recovered !== 'captured') {
      const capturedAnyway = await pollForCapturedPayment(supabase, payment.razorpay_order_id, 8, 1500)
      if (!capturedAnyway) {
        throw new Error(
          await edgeFunctionErrorMessage(
            verifyErr,
            verified?.error ??
              'Payment received — we’re confirming it now. Give it a moment, then try again from Membership.'
          )
        )
      }
    }
  } else {
    // R-008: Poll until the captured row is readable by the current user's
    // RLS context. Do not advance UI to "paid" until this succeeds.
    const captured = await pollForCapturedPayment(supabase, payment.razorpay_order_id)
    if (!captured) {
      throw new Error(
        'Payment received — we’re confirming it now. Give it a moment, then try again from Membership.'
      )
    }
  }

  clearCheckoutIdempotencyKey(plan)
  let paymentRowId = verified?.paymentId ?? ''
  if (!paymentRowId) {
    const { data: row } = await supabase
      .from('kit_payments')
      .select('id')
      .eq('razorpay_order_id', payment.razorpay_order_id)
      .eq('status', 'captured')
      .maybeSingle()
    paymentRowId = row?.id ?? payment.razorpay_payment_id
  }
  return { paymentRowId, plan: chargedPlan }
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

export type OwnClaim = {
  id: string
  status: string
  createdAt: string | null
  packedAt: string | null
  shippedAt: string | null
  deliveredAt: string | null
  courier: string | null
  trackingRef: string | null
  name: string
  street: string
  line2: string
  city: string
  state: string
  pin: string
  mobile: string
}

export type DeliveryFields = {
  name: string
  street: string
  line2: string
  city: string
  state: string
  pin: string
  mobile: string
}

/** Thrown by claim calls; `fields` carries per-field messages from the server. */
export class ClaimError extends Error {
  fields?: Record<string, string>
  status?: number
  constructor(message: string, fields?: Record<string, string>, status?: number) {
    super(message)
    this.fields = fields
    this.status = status
  }
}

export async function fetchOwnHeadphoneClaim(supabase: SupabaseClient): Promise<OwnClaim | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return null
  }
  const { data } = await supabase
    .from('welcome_kit_claims')
    .select<string, Record<string, string | null>>(
      BACKEND_V2
        ? 'id, status, created_at, packed_at, shipped_at, delivered_at, courier, tracking_ref, full_name, address_line1, address_line2, city, state, pincode, mobile, branch_address'
        : 'id, status, created_at, full_name, mobile, branch_address'
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (!data) {
    return null
  }
  const row = data as Record<string, string | null>
  return {
    id: String(row.id),
    status: String(row.status ?? 'pending'),
    createdAt: row.created_at ?? null,
    packedAt: row.packed_at ?? null,
    shippedAt: row.shipped_at ?? null,
    deliveredAt: row.delivered_at ?? null,
    courier: row.courier ?? null,
    trackingRef: row.tracking_ref ?? null,
    name: row.full_name ?? '',
    // Older rows only have the printable address; show it in the street field.
    street: row.address_line1 ?? row.branch_address ?? '',
    line2: row.address_line2 ?? '',
    city: row.city ?? '',
    state: row.state ?? '',
    pin: row.pincode ?? '',
    mobile: row.mobile ?? '',
  }
}

async function invokeClaimFn(
  supabase: SupabaseClient,
  fn: string,
  body: Record<string, unknown>
): Promise<{ claimId?: string }> {
  const { data, error } = await supabase.functions.invoke<{
    ok?: boolean
    claimId?: string
    error?: string
    fields?: Record<string, string>
  }>(fn, { body })
  let payload = data
  let status: number | undefined
  if (error) {
    const ctx = (error as { context?: Response }).context
    status = ctx?.status
    if (ctx && typeof ctx.json === 'function') {
      payload = await ctx.json().catch(() => null)
    }
    throw new ClaimError(
      payload?.error ?? error.message ?? 'Claim failed',
      payload?.fields,
      status
    )
  }
  if (!payload?.ok) {
    throw new ClaimError(payload?.error ?? 'Claim failed', payload?.fields)
  }
  return { claimId: payload.claimId }
}

export async function submitHeadphoneClaim(
  supabase: SupabaseClient,
  fields: DeliveryFields & { organizationEmail: string; ecNo: string; workEmailDeclared?: boolean }
): Promise<{ claimId: string }> {
  const out = await invokeClaimFn(supabase, 'submit-welcome-kit-claim', {
    fullName: fields.name,
    organizationEmail: fields.organizationEmail,
    ecNo: fields.ecNo,
    // Older backend reads one combined address; newer one reads the parts below.
    branchAddress: [fields.street, fields.line2, `${fields.city}, ${fields.state} ${fields.pin}`]
      .filter(Boolean)
      .join('\n'),
    street: fields.street,
    line2: fields.line2,
    city: fields.city,
    state: fields.state,
    pin: fields.pin,
    mobile: fields.mobile,
    workEmailDeclared: fields.workEmailDeclared === true,
  })
  if (!out.claimId) {
    throw new ClaimError('Claim failed')
  }
  return { claimId: out.claimId }
}

export async function updateHeadphoneClaim(
  supabase: SupabaseClient,
  fields: DeliveryFields
): Promise<void> {
  await invokeClaimFn(supabase, 'update-welcome-kit-claim', { ...fields })
}
