import { decideReconcile } from '../supabase/functions/_shared/reconcileCheckout'

describe('decideReconcile', () => {
  it('stays pending when Razorpay has no payments yet', () => {
    expect(decideReconcile({ expectedAmountPaise: 199900, payments: [] })).toEqual({
      kind: 'pending',
    })
  })

  it('captures only when the paid amount matches the order', () => {
    expect(
      decideReconcile({
        expectedAmountPaise: 199900,
        payments: [{ id: 'pay_1', status: 'captured', amount: 199900 }],
      })
    ).toEqual({ kind: 'capture', paymentId: 'pay_1' })
  })

  it('does not capture a mismatched amount', () => {
    expect(
      decideReconcile({
        expectedAmountPaise: 199900,
        payments: [{ id: 'pay_1', status: 'captured', amount: 100 }],
      })
    ).toEqual({ kind: 'amount_mismatch', paymentId: 'pay_1' })
  })

  it('marks failed only when every payment failed', () => {
    expect(
      decideReconcile({
        expectedAmountPaise: 199900,
        payments: [{ id: 'pay_1', status: 'failed', amount: 199900 }],
      })
    ).toEqual({ kind: 'failed' })
  })

  it('stays pending while a payment is still authorized', () => {
    expect(
      decideReconcile({
        expectedAmountPaise: 199900,
        payments: [
          { id: 'pay_1', status: 'failed', amount: 199900 },
          { id: 'pay_2', status: 'authorized', amount: 199900 },
        ],
      })
    ).toEqual({ kind: 'pending' })
  })
})
