/** Dev-only: render a sample receipt PDF so layout changes can be eyeballed. */
import { writeFileSync } from 'fs'
import { buildReceiptPdfBytes } from '../services/billing/receiptPdf'

const bytes = buildReceiptPdfBytes({
  invoiceNumber: 'PRAANI-2026-000001',
  memberName: 'bala',
  mobile: '9994276939',
  organization: 'bob',
  amountPaise: 200000,
  plan: 'annual_corporate',
  paymentId: 'pay_TXFhPNfU5y9yUT',
  orderId: 'order_TXFg6efDHLy2EB',
  paidAt: '2026-09-02T10:30:00.000Z',
})

const out = process.argv[2] ?? 'sample-receipt.pdf'
writeFileSync(out, bytes)
console.log(`wrote ${out} (${bytes.length} bytes)`)
