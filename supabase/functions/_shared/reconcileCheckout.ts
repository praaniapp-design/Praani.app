/**
 * Decide what to do with a local `created` order after asking Razorpay
 * for the payments on that order. Pure: no HTTP.
 *
 * Empty payment list stays pending. Never mark failed without a failed
 * payment, and never capture an amount that does not match the order row.
 */

export type RazorpayPaymentSnapshot = {
  id: string
  status: string
  amount: number
}

export type ReconcileDecision =
  | { kind: 'pending' }
  | { kind: 'capture'; paymentId: string }
  | { kind: 'failed' }
  | { kind: 'amount_mismatch'; paymentId: string }

export function decideReconcile(input: {
  expectedAmountPaise: number
  payments: RazorpayPaymentSnapshot[]
}): ReconcileDecision {
  const captured = input.payments.filter((p) => p.status === 'captured' && p.id)
  if (captured.length) {
    const match = captured.find((p) => p.amount === input.expectedAmountPaise)
    if (match) {
      return { kind: 'capture', paymentId: match.id }
    }
    return { kind: 'amount_mismatch', paymentId: captured[0].id }
  }

  const stillOpen = input.payments.some((p) => p.status === 'created' || p.status === 'authorized')
  if (
    input.payments.length > 0 &&
    !stillOpen &&
    input.payments.every((p) => p.status === 'failed')
  ) {
    return { kind: 'failed' }
  }

  return { kind: 'pending' }
}
