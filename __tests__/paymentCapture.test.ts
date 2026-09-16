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
  indianFinancialYearFromDate,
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

  it('ends corporate membership on 31 March of the current financial year', () => {
    const midYear = new Date('2026-09-08T12:00:00.000Z')
    const decision = planCapture({
      existing: { id: 'pay_1', status: 'created', period_end: null, plan: 'annual_corporate' },
      activeOther: null,
      now: midYear,
    })

    expect(decision.kind).toBe('capture')
    if (decision.kind === 'capture') {
      // 31 Mar 2027 23:59:59.999 IST
      expect(decision.periodEnd).toBe('2027-03-31T18:29:59.999Z')
    }

    const inQ4 = new Date('2026-02-10T12:00:00.000Z')
    const q4 = planCapture({
      existing: { id: 'pay_2', status: 'created', period_end: null, plan: 'annual_corporate' },
      activeOther: null,
      now: inQ4,
    })
    expect(q4.kind).toBe('capture')
    if (q4.kind === 'capture') {
      // Still FY 2025–26 → 31 Mar 2026
      expect(q4.periodEnd).toBe('2026-03-31T18:29:59.999Z')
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

describe('indianFinancialYearFromDate', () => {
  it('maps April 2026 to FY 2026–27', () => {
    const fy = indianFinancialYearFromDate(new Date('2026-04-01T00:00:00+05:30'))
    expect(fy.label).toBe('FY 2026\u201327')
    expect(fy.periodStartLabel).toBe('01 Apr 2026')
    expect(fy.periodEndLabel).toBe('31 Mar 2027')
  })

  it('maps September 2026 to FY 2026–27', () => {
    const fy = indianFinancialYearFromDate(new Date('2026-09-02T10:30:00.000Z'))
    expect(fy.label).toBe('FY 2026\u201327')
    expect(fy.periodLabel).toBe('01 Apr 2026 \u2013 31 Mar 2027')
  })

  it('maps March 2027 to FY 2026–27', () => {
    const fy = indianFinancialYearFromDate(new Date('2027-03-15T06:30:00.000Z'))
    expect(fy.label).toBe('FY 2026\u201327')
    expect(fy.periodLabel).toBe('01 Apr 2026 \u2013 31 Mar 2027')
  })

  it('maps April 2027 to FY 2027–28', () => {
    const fy = indianFinancialYearFromDate(new Date('2027-04-01T00:00:00+05:30'))
    expect(fy.label).toBe('FY 2027\u201328')
    expect(fy.periodLabel).toBe('01 Apr 2027 \u2013 31 Mar 2028')
  })
})
