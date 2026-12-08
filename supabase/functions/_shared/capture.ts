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

/**
 * TEMPORARY ₹2 end-to-end payment test plan (remove after the Razorpay check).
 * Single switch for client + server. To remove: set TEST_PLAN_ENABLED = false,
 * redeploy create-razorpay-order, then delete this block, the `isTestPlan` branch
 * in create-razorpay-order, and the test row/option in KitJoinScreen
 * (search for TEST_PLAN). `annual_test` is already allowed by kit_payments_plan_check.
 * The amount is decided here on the server; the client only sends the plan id.
 */
export const TEST_PLAN_ENABLED = true
export const TEST_PLAN_ID = 'annual_test'
export const TEST_PLAN_PAISE = 200
export const TEST_PLAN_PERIOD_MS = 24 * 60 * 60 * 1000

export type PaymentRow = {
  id: string
  status: string
  period_end: string | null
  plan?: string | null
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

export type IndianFinancialYear = {
  startYear: number
  endYear: number
  /** e.g. FY 2026–27 */
  label: string
  /** e.g. 01 Apr 2026 */
  periodStartLabel: string
  /** e.g. 31 Mar 2027 */
  periodEndLabel: string
  /** e.g. 01 Apr 2026 – 31 Mar 2027 */
  periodLabel: string
}

/**
 * Indian financial year containing `now` in Asia/Kolkata:
 * 1 April – 31 March. Apr–Dec belong to FY starting this calendar year;
 * Jan–Mar belong to FY starting the previous calendar year.
 */
export function indianFinancialYearFromDate(now: Date): IndianFinancialYear {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now)
  const y = Number(parts.find((p) => p.type === 'year')?.value)
  const m = Number(parts.find((p) => p.type === 'month')?.value)
  const startYear =
    !Number.isFinite(y) || !Number.isFinite(m) ? now.getUTCFullYear() : m <= 3 ? y - 1 : y
  const endYear = startYear + 1
  return {
    startYear,
    endYear,
    label: `FY ${startYear}\u2013${String(endYear).slice(-2)}`,
    periodStartLabel: `01 Apr ${startYear}`,
    periodEndLabel: `31 Mar ${endYear}`,
    periodLabel: `01 Apr ${startYear} \u2013 31 Mar ${endYear}`,
  }
}

/**
 * End of the Indian financial year that contains `now` (Asia/Kolkata):
 * 31 March 23:59:59.999 IST.
 * Apr–Dec → 31 Mar next calendar year; Jan–Mar → 31 Mar this calendar year.
 */
export function corporateFinancialYearEnd(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now)
  const y = Number(parts.find((p) => p.type === 'year')?.value)
  const m = Number(parts.find((p) => p.type === 'month')?.value)
  if (!Number.isFinite(y) || !Number.isFinite(m)) {
    return new Date(now.getTime() + MEMBERSHIP_PERIOD_MS).toISOString()
  }
  const endYear = m <= 3 ? y : y + 1
  // 31 Mar 23:59:59.999 IST = 31 Mar 18:29:59.999 UTC
  return new Date(Date.UTC(endYear, 2, 31, 18, 29, 59, 999)).toISOString()
}

/** End of a freshly purchased membership period. */
export function memberTypeForPaidPlan(plan: string | null | undefined): 'corporate' | 'other' {
  return plan === 'annual_corporate' ? 'corporate' : 'other'
}

export function membershipPeriodEnd(
  now: Date,
  plan: string | null | undefined = 'annual_full'
): string {
  if (plan === 'annual_corporate') {
    return corporateFinancialYearEnd(now)
  }
  if (plan === TEST_PLAN_ID) {
    return new Date(now.getTime() + TEST_PLAN_PERIOD_MS).toISOString()
  }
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
  membershipPlan?: string | null
}): CaptureDecision {
  const { existing, activeOther, now, membershipPlan } = input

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
  const plan = membershipPlan ?? existing.plan ?? 'annual_full'
  return { kind: 'capture', periodEnd: membershipPeriodEnd(now, plan) }
}

type CaptureResult = {
  data: PaymentRow | null
  error: { message: string } | null
}

/** Minimal shape of the PostgREST builder we use; the real client satisfies it. */
/* eslint-disable @typescript-eslint/no-explicit-any */
// deno-lint-ignore no-explicit-any
export type CaptureClient = {
  from: (table: string) => any
  rpc?: (
    fn: string,
    args: Record<string, unknown>
  ) => Promise<{ data: unknown; error: { message: string } | null }>
}

/**
 * Mark an order captured — and *only* if it is still awaiting payment.
 *
 * `status = 'created'` is non-negotiable: without it a cancelled or superseded
 * order can be captured by a stale checkout completing later.
 *
 * After a successful capture, allocates `invoice_number` via RPC when available
 * so the next client screen can show the invoice without waiting for PDF download.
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
    /** Second successful charge while another membership is already active. */
    markDuplicate?: boolean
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
      ...(opts.markDuplicate ? { duplicate_payment: true } : {}),
    })
    .eq('razorpay_order_id', opts.orderId)

  if (opts.userId) {
    query = query.eq('user_id', opts.userId)
  }

  query = query.eq('status', 'created')

  if (opts.requireNullPeriodEnd) {
    query = query.is('period_end', null)
  }

  const result = (await query.select('id, status, period_end').maybeSingle()) as CaptureResult

  if (result.data?.id && typeof admin.rpc === 'function') {
    try {
      const { error: allocErr } = await admin.rpc('allocate_invoice_number', {
        p_payment_id: result.data.id,
      })
      if (allocErr) {
        console.error('allocate_invoice_number after capture', allocErr.message)
      }
    } catch (e) {
      console.error('allocate_invoice_number after capture', e)
    }
  }

  return result
}

/** Set member_type from the plan that was actually paid. Profile edits cannot do this. */
export async function applyPaidMemberType(
  admin: CaptureClient,
  userId: string,
  plan: string | null | undefined,
  now: Date
): Promise<void> {
  // The ₹2 test plan must not change a member's real type (corporate / other).
  if (plan === TEST_PLAN_ID) {
    return
  }
  const { error } = await admin
    .from('member_accounts')
    .update({
      member_type: memberTypeForPaidPlan(plan),
      updated_at: now.toISOString(),
    })
    .eq('user_id', userId)
  if (error) {
    console.error('applyPaidMemberType failed', error.message)
  }
}
