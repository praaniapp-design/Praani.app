/**
 * Wave 0 P0 regressions on the money path:
 *  - the webhook captured orders that were already cancelled
 *  - a second concurrent payment extended the membership period again
 *
 * The previous Deno tests only grepped the handler source, so a *wrong* guard
 * would still have passed. These run the real logic against a fake PostgREST
 * client that applies filters to in-memory rows.
 */
import {
  MEMBERSHIP_PERIOD_MS,
  captureCreatedOrder,
  receiptPeriodText,
  membershipPeriodEnd,
  planCapture,
} from '../supabase/functions/_shared/capture'

type Row = Record<string, unknown>

/** Fake `kit_payments` table honouring eq / is filters, like PostgREST does. */
function fakeAdmin(rows: Row[]) {
  return {
    rows,
    from(table: string) {
      if (table !== 'kit_payments') {
        throw new Error(`unexpected table ${table}`)
      }
      return {
        update(values: Row) {
          const filters: ((row: Row) => boolean)[] = []
          const builder = {
            eq(column: string, value: unknown) {
              filters.push((row) => row[column] === value)
              return builder
            },
            is(column: string, value: unknown) {
              filters.push((row) => row[column] === value)
              return builder
            },
            select() {
              return builder
            },
            maybeSingle() {
              const matched = rows.filter((row) => filters.every((f) => f(row)))
              for (const row of matched) {
                Object.assign(row, values)
              }
              return Promise.resolve({ data: (matched[0] ?? null) as never, error: null })
            },
          }
          return builder
        },
      }
    },
  }
}

const NOW = new Date('2026-09-08T12:00:00.000Z')
const ORDER = 'order_abc'

function createdRow(overrides: Row = {}): Row {
  return {
    id: 'pay_1',
    user_id: 'member-a',
    razorpay_order_id: ORDER,
    razorpay_payment_id: null,
    status: 'created',
    period_end: null,
    ...overrides,
  }
}

describe('captureCreatedOrder', () => {
  it('captures an order that is still awaiting payment', async () => {
    const row = createdRow()
    const admin = fakeAdmin([row])

    const { data } = await captureCreatedOrder(admin, {
      orderId: ORDER,
      paymentId: 'rzp_pay_1',
      periodEnd: membershipPeriodEnd(NOW),
      now: NOW,
      requireNullPeriodEnd: true,
    })

    expect(data).not.toBeNull()
    expect(row.status).toBe('captured')
    expect(row.razorpay_payment_id).toBe('rzp_pay_1')
    expect(row.period_end).toBe('2027-09-08T12:00:00.000Z')
  })

  it('does not capture a cancelled order when a stale checkout completes', async () => {
    const row = createdRow({ status: 'cancelled' })
    const admin = fakeAdmin([row])

    const { data } = await captureCreatedOrder(admin, {
      orderId: ORDER,
      paymentId: 'rzp_stale',
      periodEnd: membershipPeriodEnd(NOW),
      now: NOW,
      requireNullPeriodEnd: true,
    })

    expect(data).toBeNull()
    expect(row.status).toBe('cancelled')
    expect(row.razorpay_payment_id).toBeNull()
    expect(row.period_end).toBeNull()
  })

  it('does not re-capture an already captured order', async () => {
    const row = createdRow({
      status: 'captured',
      period_end: '2027-01-01T00:00:00.000Z',
      razorpay_payment_id: 'rzp_first',
    })
    const admin = fakeAdmin([row])

    const { data } = await captureCreatedOrder(admin, {
      orderId: ORDER,
      paymentId: 'rzp_second',
      periodEnd: membershipPeriodEnd(NOW),
      now: NOW,
      requireNullPeriodEnd: true,
    })

    expect(data).toBeNull()
    expect(row.period_end).toBe('2027-01-01T00:00:00.000Z')
    expect(row.razorpay_payment_id).toBe('rzp_first')
  })

  it('will not capture one member\u2019s order on behalf of another', async () => {
    const row = createdRow()
    const admin = fakeAdmin([row])

    const { data } = await captureCreatedOrder(admin, {
      orderId: ORDER,
      paymentId: 'rzp_pay_1',
      periodEnd: membershipPeriodEnd(NOW),
      now: NOW,
      userId: 'member-b',
    })

    expect(data).toBeNull()
    expect(row.status).toBe('created')
  })

  it('ignores rows for other orders', async () => {
    const mine = createdRow()
    const other = createdRow({ id: 'pay_2', razorpay_order_id: 'order_xyz' })
    const admin = fakeAdmin([mine, other])

    await captureCreatedOrder(admin, {
      orderId: ORDER,
      paymentId: 'rzp_pay_1',
      periodEnd: membershipPeriodEnd(NOW),
      now: NOW,
      userId: 'member-a',
    })

    expect(mine.status).toBe('captured')
    expect(other.status).toBe('created')
  })
  it('allocates an invoice number after a successful capture when rpc is available', async () => {
    const row = createdRow()
    const admin = {
      ...fakeAdmin([row]),
      rpc: jest.fn(async () => {
        row.invoice_number = 'PRAANI-2026-000042'
        return { data: 'PRAANI-2026-000042', error: null }
      }),
    }

    const { data } = await captureCreatedOrder(admin, {
      orderId: ORDER,
      paymentId: 'rzp_pay_1',
      periodEnd: membershipPeriodEnd(NOW),
      now: NOW,
    })

    expect(data).not.toBeNull()
    expect(admin.rpc).toHaveBeenCalledWith('allocate_invoice_number', { p_payment_id: 'pay_1' })
    expect(row.invoice_number).toBe('PRAANI-2026-000042')
  })
})

describe('planCapture', () => {
  const activeOther = { id: 'pay_0', period_end: '2027-01-01T00:00:00.000Z' }

  it('grants a full period on a first capture', () => {
    const decision = planCapture({ existing: createdExisting(), activeOther: null, now: NOW })

    expect(decision.kind).toBe('capture')
    if (decision.kind === 'capture') {
      expect(new Date(decision.periodEnd).getTime() - NOW.getTime()).toBe(MEMBERSHIP_PERIOD_MS)
    }
  })

  it('gives the corporate plan 12 months from payment, whatever the month', () => {
    for (const [paid, end] of [
      ['2026-09-08T12:00:00.000Z', '2027-09-08T12:00:00.000Z'],
      ['2026-03-30T12:00:00.000Z', '2027-03-30T12:00:00.000Z'],
    ]) {
      const decision = planCapture({
        existing: { id: 'pay_1', status: 'created', period_end: null, plan: 'annual_corporate' },
        activeOther: null,
        now: new Date(paid),
      })
      expect(decision).toEqual({ kind: 'capture', periodEnd: end })
    }
  })

  it('records a duplicate capture without extending the membership', () => {
    const decision = planCapture({ existing: createdExisting(), activeOther, now: NOW })

    expect(decision.kind).toBe('duplicate')
    if (decision.kind === 'duplicate') {
      // Money was taken, so the row is still written — but it grants nothing.
      expect(decision.periodEnd).toBe(NOW.toISOString())
      expect(decision.refundSuggested).toBe(true)
    }
  })

  it('treats a replay of a captured order as a no-op', () => {
    const decision = planCapture({
      existing: { id: 'pay_1', status: 'captured', period_end: '2027-01-01T00:00:00.000Z' },
      activeOther: null,
      now: NOW,
    })

    expect(decision.kind).toBe('replayed')
  })

  it('never captures a cancelled row', () => {
    const decision = planCapture({
      existing: { id: 'pay_1', status: 'cancelled', period_end: null },
      activeOther: null,
      now: NOW,
    })

    expect(decision.kind).toBe('processing')
  })

  it('reports a missing order rather than creating entitlement', () => {
    expect(planCapture({ existing: null, activeOther: null, now: NOW }).kind).toBe('not_found')
  })

  function createdExisting() {
    return { id: 'pay_1', status: 'created', period_end: null }
  }
})

describe('receiptPeriodText', () => {
  const day = (iso: string) => iso.slice(0, 10)
  it('prints 12 months with both dates', () => {
    expect(receiptPeriodText('2026-12-23T06:00:00Z', '2027-12-23T06:00:00Z', day)).toBe(
      '12 months \u00B7 2026-12-23 \u2013 2027-12-23'
    )
  })
  it('keeps the real end date on a receipt for an older, shorter term', () => {
    expect(receiptPeriodText('2026-12-01T06:00:00Z', '2027-03-31T18:29:59Z', day)).toBe(
      '2026-12-01 \u2013 2027-03-31'
    )
  })
})
