/**
 * Membership capture rules, shared by `verify-razorpay-payment` and
 * `razorpay-webhook`.
 *
 * The `status = 'created'` guard used to be copy-pasted per call site, and the
 * webhook was missing it — a stale Razorpay checkout could revive a cancelled
 * order. It now exists once, here, and is covered by
 * `__tests__/paymentCapture.test.ts`.
 *
 * Deliberately free of Deno / npm imports so both Deno and Jest can load it.
 */

export const MEMBERSHIP_PERIOD_MS = 365 * 24 * 60 * 60 * 1000

export type PaymentRow = {
  id: string
  status: string
  period_end: string | null
}

export type ActiveMembershipRow = {
  id: string
  period_end: string | null
}

export type CaptureDecision =
  /** No `kit_payments` row for this order and member. */
  | { kind: 'not_found' }
  /** Already captured — return the existing row, never extend the period. */
  | { kind: 'replayed' }
  /** Row is neither `created` nor `captured` (e.g. cancelled, refunded). */
  | { kind: 'processing' }
  /**
   * Member already has an active membership from another order. The money was
   * taken, so the capture is recorded, but `period_end` is set to now so
   * entitlement is not extended and ops can refund.
   */
  | { kind: 'duplicate'; periodEnd: string; refundSuggested: true }
  /** Normal first capture. */
  | { kind: 'capture'; periodEnd: string }

/** End of a freshly purchased membership period. */
export function membershipPeriodEnd(now: Date): string {
  return new Date(now.getTime() + MEMBERSHIP_PERIOD_MS).toISOString()
}

/**
 * Decide what a verify request should do. Pure: no I/O, so every branch is
 * directly testable.
 */
export function planCapture(input: {
  existing: PaymentRow | null
  activeOther: ActiveMembershipRow | null
  now: Date
}): CaptureDecision {
  const { existing, activeOther, now } = input

  if (!existing) {
    return { kind: 'not_found' }
  }
  if (existing.status === 'captured') {
    return { kind: 'replayed' }
  }
  if (existing.status !== 'created') {
    return { kind: 'processing' }
  }
  if (activeOther) {
    return { kind: 'duplicate', periodEnd: now.toISOString(), refundSuggested: true }
  }
  return { kind: 'capture', periodEnd: membershipPeriodEnd(now) }
}

type CaptureResult = {
  data: PaymentRow | null
  error: { message: string } | null
}

/** Minimal shape of the PostgREST builder we use; the real client satisfies it. */
/* eslint-disable @typescript-eslint/no-explicit-any */
// deno-lint-ignore no-explicit-any
export type CaptureClient = { from: (table: string) => any }

/**
 * Mark an order captured — and *only* if it is still awaiting payment.
 *
 * `status = 'created'` is non-negotiable: without it a cancelled or superseded
 * order can be captured by a stale checkout completing later.
 */
export async function captureCreatedOrder(
  admin: CaptureClient,
  opts: {
    orderId: string
    paymentId: string
    periodEnd: string
    now: Date
    /** Scope to one member (verify path); webhooks are not user-scoped. */
    userId?: string
    /** Webhook-only extra idempotency: never touch a row that already has a period. */
    requireNullPeriodEnd?: boolean
  }
): Promise<CaptureResult> {
  const nowIso = opts.now.toISOString()

  let query = admin
    .from('kit_payments')
    .update({
      status: 'captured',
      razorpay_payment_id: opts.paymentId,
      period_end: opts.periodEnd,
      updated_at: nowIso,
    })
    .eq('razorpay_order_id', opts.orderId)

  if (opts.userId) {
    query = query.eq('user_id', opts.userId)
  }

  query = query.eq('status', 'created')

  if (opts.requireNullPeriodEnd) {
    query = query.is('period_end', null)
  }

  return (await query.select('id, status, period_end').maybeSingle()) as CaptureResult
}
