/** Dev-only: render sample receipt PDFs so layout and FY logic can be eyeballed. */
import { mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'
import { buildReceiptPdfBytes } from '../services/billing/receiptPdf'

const BASE = {
  memberName: 'bala',
  mobile: '9994276939',
  organization: 'bob',
  employeeId: 'EC-1024',
  billingAddress: 'No. 14, MG Road, Bengaluru, Karnataka 560001',
  billingMobile: '9994276939',
  amountPaise: 199900,
  plan: 'annual_corporate' as const,
  paymentId: 'pay_TXFhPNfU5y9yUT',
  orderId: 'order_TXFg6efDHLy2EB',
}

const SCENARIOS = [
  { name: 'fy-2026-apr', invoiceNumber: 'PRAANI-2026-000001', paidAt: '2026-04-01T00:00:00+05:30' },
  { name: 'fy-2026-sep', invoiceNumber: 'PRAANI-2026-000001', paidAt: '2026-09-02T10:30:00.000Z' },
  { name: 'fy-2026-mar', invoiceNumber: 'PRAANI-2026-000001', paidAt: '2027-03-15T06:30:00.000Z' },
  { name: 'fy-2027-apr', invoiceNumber: 'PRAANI-2027-000002', paidAt: '2027-04-01T00:00:00+05:30' },
]

const requested = process.argv[2]

if (requested?.endsWith('.pdf')) {
  const bytes = buildReceiptPdfBytes({
    ...BASE,
    invoiceNumber: 'PRAANI-2026-000001',
    paidAt: '2026-09-02T10:30:00.000Z',
  })
  writeFileSync(requested, bytes)
  console.log(`wrote ${requested} (${bytes.length} bytes)`)
} else {
  const dir = requested ?? 'tmp/receipt-preview'
  mkdirSync(dir, { recursive: true })
  for (const scenario of SCENARIOS) {
    const bytes = buildReceiptPdfBytes({
      ...BASE,
      invoiceNumber: scenario.invoiceNumber,
      paidAt: scenario.paidAt,
    })
    const out = join(dir, `${scenario.name}.pdf`)
    writeFileSync(out, bytes)
    console.log(`wrote ${out} (${bytes.length} bytes)`)
  }
}
