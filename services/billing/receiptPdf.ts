/**
 * Receipt PDF construction. Kept free of React Native imports so the layout
 * can be unit tested and rendered outside the app.
 */
import { line, rect, text, textCenter, textRight } from './pdfText'

export type ReceiptFields = {
  invoiceNumber: string
  memberName: string
  mobile: string
  organization: string
  billingCity?: string
  billingState?: string
  amountPaise: number
  plan: string | null | undefined
  paymentId: string
  orderId: string
  paidAt: string
}
function rupeesFromPaise(paise: number): string {
  return (paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`
  }
  return raw || '-'
}

function planCopy(plan: string | null | undefined): { name: string; sub: string } {
  if (plan === 'annual_corporate') {
    return { name: 'Annual Membership', sub: 'Corporate plan' }
  }
  if (plan === 'annual_test') {
    return { name: 'Annual Membership', sub: 'Internal plan' }
  }
  if (plan === 'annual_full') {
    return { name: 'Annual Membership', sub: 'Standard plan' }
  }
  return { name: 'Annual Membership', sub: 'Membership' }
}

/** Words kept lowercase mid-name, so orgs read "Bank of Baroda". */
const PARTICLES = new Set(['of', 'and', 'the', 'for', 'at', 'in', 'on', 'to', 'de', 'da'])

/** Names arrive as typed ("bala", "bob"); a receipt should not shout or mumble. */
export function titleCase(raw: string): string {
  const words = raw.trim().split(/\s+/).filter(Boolean)
  return words
    .map((w, i) => {
      // Leave existing acronyms alone: "BOB", "TCS", "HDFC".
      if (w.length <= 4 && w === w.toUpperCase() && /[A-Z]/.test(w)) {
        return w
      }
      const lower = w.toLowerCase()
      if (i > 0 && PARTICLES.has(lower)) {
        return lower
      }
      return lower[0].toUpperCase() + lower.slice(1)
    })
    .join(' ')
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** en-IN short month yields "Sept"; invoices use the three-letter form. */
export function formatDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) {
    return '-'
  }
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const month = MONTHS[Number(get('month')) - 1] ?? ''
  return `${get('day')} ${month} ${get('year')}`
}

// prettier-ignore
const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function twoDigits(n: number): string {
  if (n < 20) {
    return ONES[n]
  }
  const t = TENS[Math.floor(n / 10)]
  const o = ONES[n % 10]
  return o ? `${t} ${o}` : t
}

/** Indian numbering (crore / lakh / thousand), as expected on invoices here. */
function numberToWords(n: number): string {
  if (n === 0) {
    return 'Zero'
  }
  const groups: string[] = []
  const crore = Math.floor(n / 10000000)
  const lakh = Math.floor((n % 10000000) / 100000)
  const thousand = Math.floor((n % 100000) / 1000)
  const hundred = Math.floor((n % 1000) / 100)
  const rest = n % 100

  if (crore) {
    groups.push(`${numberToWords(crore)} Crore`)
  }
  if (lakh) {
    groups.push(`${twoDigits(lakh)} Lakh`)
  }
  if (thousand) {
    groups.push(`${twoDigits(thousand)} Thousand`)
  }
  if (hundred) {
    groups.push(`${ONES[hundred]} Hundred`)
  }
  if (rest) {
    groups.push(twoDigits(rest))
  }
  return groups.join(' ')
}

export function amountInWords(paise: number): string {
  const rupees = Math.floor(paise / 100)
  const p = paise % 100
  const head = `Indian Rupees ${numberToWords(rupees)}`
  return p ? `${head} and ${twoDigits(p)} Paise Only` : `${head} Only`
}

function addYear(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) {
    return '-'
  }
  d.setFullYear(d.getFullYear() + 1)
  return formatDate(d.toISOString())
}

export function formatBillingPlace(city?: string, state?: string): string {
  const c = titleCase(city || '')
  const s = (state || '').trim()
  if (c && s) {
    return `${c}, ${s}`
  }
  return c || s
}
export function buildReceiptPdfBytes(fields: ReceiptFields): Uint8Array {
  const amount = `INR ${rupeesFromPaise(fields.amountPaise)}`
  const paidDate = formatDate(fields.paidAt)
  const validTill = addYear(fields.paidAt)
  const plan = planCopy(fields.plan)
  const org = titleCase(fields.organization) || '-'
  const member = titleCase(fields.memberName) || 'Member'
  const place = formatBillingPlace(fields.billingCity, fields.billingState)

  // A4 is 595 wide. Content runs edge-to-edge between these margins.
  const L = 56
  const R = 539
  const C1 = 330 // period / label column
  const C2 = 360 // right-hand label column for meta + totals
  const INK = '0.10 0.17 0.15 rg'
  const MUTED = '0.42 0.49 0.46 rg'
  const RULE = '0.85 0.87 0.86 RG'

  const ops = [
    // Header band
    '0.12 0.31 0.25 rg',
    rect(0, 742, 595, 100),
    '1 1 1 rg',
    text('F2', 24, L, 792, 'praani'),
    text('F1', 9.5, L, 776, 'praani.app'),
    textRight('F2', 13, R, 792, 'PAYMENT RECEIPT'),
    textRight('F1', 9.5, R, 776, fields.invoiceNumber),

    // Paid badge
    '0.16 0.42 0.34 rg',
    rect(R - 74, 752, 74, 18),
    '1 1 1 rg',
    textCenter('F2', 8.5, R - 37, 757.5, 'PAID'),

    // Bill-to column
    MUTED,
    text('F2', 8, L, 706, 'BILLED TO'),
    INK,
    text('F2', 13, L, 687, member),
    MUTED,
    text('F1', 9.5, L, 670, formatMobile(fields.mobile)),
    text('F1', 9.5, L, 656, org),
    ...(place ? [MUTED, text('F1', 9.5, L, 642, place)] : []),

    // Meta column, sharing the table's right-hand grid
    MUTED,
    text('F2', 8, C2, 706, 'RECEIPT DETAILS'),
    text('F1', 9.5, C2, 687, 'Receipt date'),
    text('F1', 9.5, C2, 671, 'Payment mode'),
    text('F1', 9.5, C2, 655, 'Membership valid till'),
    INK,
    textRight('F1', 9.5, R, 687, paidDate),
    textRight('F1', 9.5, R, 671, 'Razorpay (Online)'),
    textRight('F1', 9.5, R, 655, validTill),

    // Line-item table
    '0.75 w',
    RULE,
    line(L, 620, R, 620),
    MUTED,
    text('F2', 8, L, 606, 'DESCRIPTION'),
    text('F2', 8, C1, 606, 'PERIOD'),
    textRight('F2', 8, R, 606, 'AMOUNT'),
    RULE,
    line(L, 598, R, 598),

    INK,
    text('F2', 11, L, 578, plan.name),
    MUTED,
    text('F1', 9, L, 564, plan.sub),
    INK,
    text('F1', 9.5, C1, 578, '12 months'),
    textRight('F1', 11, R, 578, amount),

    RULE,
    line(L, 546, R, 546),

    // Totals
    MUTED,
    text('F1', 9.5, C2, 528, 'Subtotal'),
    INK,
    textRight('F1', 9.5, R, 528, amount),
    MUTED,
    text('F1', 9.5, C2, 512, 'Tax'),
    INK,
    textRight('F1', 9.5, R, 512, 'Not applicable'),
    RULE,
    line(C2, 500, R, 500),
    INK,
    text('F2', 12, C2, 482, 'Total paid'),
    textRight('F2', 12, R, 482, amount),

    // Amount in words, tinted to close the gap under the totals
    '0.95 0.96 0.95 rg',
    rect(L, 440, R - L, 26),
    MUTED,
    text('F1', 8, L + 12, 455, 'AMOUNT IN WORDS'),
    INK,
    text('F2', 9.5, L + 12, 445, amountInWords(fields.amountPaise)),

    // Reference block
    MUTED,
    text('F2', 8, L, 408, 'PAYMENT REFERENCE'),
    text('F1', 9, L, 390, 'Payment ID'),
    text('F1', 9, L, 376, 'Order ID'),
    INK,
    text('F1', 9, 150, 390, fields.paymentId),
    text('F1', 9, 150, 376, fields.orderId),

    // Terms sit just above the footer so the page reads top-weighted,
    // rather than trailing off into a void.
    MUTED,
    text('F2', 8, L, 176, 'TERMS & NOTES'),
    text('F1', 8.5, L, 159, 'Computer-generated acknowledgement \u00B7 no signature required.'),
    text('F1', 8.5, L, 146, 'Confirms payment received in full for the membership shown above.'),
    text('F1', 8.5, L, 133, 'This is a payment receipt and not a GST tax invoice.'),
    text(
      'F1',
      8.5,
      L,
      120,
      'Queries \u00B7 support@praani.app \u00B7 quote the receipt number above.'
    ),

    // Footer
    RULE,
    line(L, 92, R, 92),
    MUTED,
    text('F1', 8, L, 78, 'Retain this receipt for your records.'),
    textCenter('F1', 8, (L + R) / 2, 78, 'Page 1 of 1'),
    textRight('F1', 8, R, 78, 'Praani \u00B7 praani.app'),
  ]
  const stream = ops.join('\n')
  const enc = new TextEncoder()
  const streamLen = enc.encode(stream).length

  const objs = [
    '1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n',
    '2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n',
    '3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>endobj\n',
    `4 0 obj<< /Length ${streamLen} >>stream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>endobj\n',
    '6 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>endobj\n',
  ]

  let body = '%PDF-1.4\n'
  const offsets: number[] = [0]
  for (const obj of objs) {
    offsets.push(enc.encode(body).length)
    body += obj
  }
  const xrefStart = enc.encode(body).length
  let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  for (let i = 1; i <= objs.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  body += xref
  body += `trailer<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  return enc.encode(body)
}
