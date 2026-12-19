/**
 * Receipt PDF construction. Kept free of React Native imports so the layout
 * can be unit tested and rendered outside the app.
 */
import {
  image,
  line,
  rect,
  roundedRect,
  text,
  textCenter,
  textRight,
  textWidth,
  type PdfFont,
} from './pdfText'
import {
  RECEIPT_LOGO_JPEG_HEIGHT,
  RECEIPT_LOGO_JPEG_HEX,
  RECEIPT_LOGO_JPEG_WIDTH,
} from './receiptLogoJpeg'
import { indianFinancialYearFromDate } from '../../supabase/functions/_shared/capture'

export type ReceiptFields = {
  invoiceNumber: string
  memberName: string
  mobile: string
  organization: string
  employeeId?: string
  billingAddress?: string
  billingAddressLine2?: string
  billingMobile?: string
  billingCity?: string
  billingState?: string
  billingPincode?: string
  organizationEmail?: string
  amountPaise: number
  plan: string | null | undefined
  paymentId: string
  orderId: string
  paidAt: string
  /** From the server: 'Tax invoice' once business details are configured, else 'Payment receipt'. */
  docTitle?: string
  supplierLines?: string[]
  taxLine?: string | null
  docNote?: string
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

function planCopy(plan: string | null | undefined): {
  type: string
  description: string
} {
  if (plan === 'annual_corporate') {
    return {
      type: 'Corporate Employee Wellness Plan',
      description: 'Praani Annual Wellness Membership',
    }
  }
  if (plan === 'annual_test') {
    return {
      type: 'Internal Wellness Plan',
      description: 'Praani Annual Wellness Membership',
    }
  }
  if (plan === 'annual_full') {
    return {
      type: 'Standard Wellness Plan',
      description: 'Praani Annual Wellness Membership',
    }
  }
  return {
    type: 'Annual Wellness Plan',
    description: 'Praani Annual Wellness Membership',
  }
}

export function receiptFinancialYear(paidAt: string) {
  const d = new Date(paidAt)
  if (Number.isNaN(d.getTime())) {
    return indianFinancialYearFromDate(new Date())
  }
  return indianFinancialYearFromDate(d)
}

/** Words kept lowercase mid-name, so orgs read "House of Acme". */
const PARTICLES = new Set(['of', 'and', 'the', 'for', 'at', 'in', 'on', 'to', 'de', 'da'])

/** Names arrive as typed ("asha", "bob"); a receipt should not shout or mumble. */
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

function addYearMinusDay(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) {
    return '-'
  }
  d.setFullYear(d.getFullYear() + 1)
  d.setDate(d.getDate() - 1)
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

function wrapLines(value: string, font: PdfFont, size: number, maxWidth: number): string[] {
  const words = value.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (textWidth(next, font, size) <= maxWidth) {
      current = next
    } else {
      if (current) {
        lines.push(current)
      }
      current = word
    }
  }
  if (current) {
    lines.push(current)
  }
  return lines.length ? lines : ['']
}

export function buildReceiptPdfBytes(fields: ReceiptFields): Uint8Array {
  const amount = `INR ${rupeesFromPaise(fields.amountPaise)}`
  const paidDate = formatDate(fields.paidAt)
  const fy = receiptFinancialYear(fields.paidAt)
  const plan = planCopy(fields.plan)
  const usesFinancialYearPeriod = fields.plan === 'annual_corporate'
  // Corporate receipts already show the Indian FY period (01 Apr – 31 Mar). We skip
  // the extra “FY 2026–27” line in the membership details card.
  const tablePeriod = ''
  // Corporate: valid for the Indian FY of the payment (reimbursed per FY).
  // Public: 12 months from payment, ending the day before the anniversary.
  const membershipPeriod = usesFinancialYearPeriod
    ? `Financial Year ${fy.startYear}\u2013${String(fy.endYear).slice(-2)} (valid till 31 Mar ${
        fy.endYear
      })`
    : `12 months · ${paidDate} \u2013 ${addYearMinusDay(fields.paidAt)}`
  const org = titleCase(fields.organization)
  const employeeId = (fields.employeeId || '').trim()
  const orgEmail = (fields.organizationEmail || '').trim()
  const billingAddress = (fields.billingAddress || '').trim()
  const billingAddressLine2 = (fields.billingAddressLine2 || '').trim()
  const billingCity = titleCase(fields.billingCity || '')
  const billingState = (fields.billingState || '').trim()
  const billingPincode = (fields.billingPincode || '').trim()
  const place = [billingCity, billingState, billingPincode].filter(Boolean).join(', ')
  const addressLines = billingAddress.includes('\n')
    ? billingAddress
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean)
    : [billingAddress, billingAddressLine2, place].filter(Boolean)
  const billingMobile = formatMobile(fields.billingMobile || fields.mobile || '')

  const noteLines = wrapLines(
    fields.docNote ||
      'This computer-generated receipt confirms payment for the Praani Annual Wellness Membership stated above. No signature is required.',
    'F1',
    8.5,
    499
  ).slice(0, 2)
  const L = 48
  const R = 547
  const C2 = 318
  const INK = '0.102 0.169 0.145 rg'
  const SUB = '0.333 0.420 0.388 rg'
  const CREAM = '1.000 0.984 0.965 rg'
  // Brand green header (#2E5E4E) — theme-aligned, not near-black.
  const HEADER = '0.180 0.369 0.306 rg'
  const PRIMARY = '0.180 0.369 0.306 rg'
  const HEADER_DEEP = '0.122 0.298 0.247 rg'
  const WASH = '0.910 0.929 0.914 rg'
  const RULE = '0.918 0.925 0.906 RG'
  const CREAM_TEXT = '0.984 0.965 0.925 rg'
  const CREAM_MUTED = '0.820 0.890 0.855 rg'
  const LOGO = 48
  const LOGO_PAD = 5
  const LOGO_INNER = LOGO - LOGO_PAD * 2

  const person = titleCase(fields.memberName)
  const billed: string[] = [SUB, text('F2', 8, L, 668, 'BILLED TO')]
  let billedY = 648
  const valueX = L + 108
  const valueMax = C2 - 20 - valueX
  const pushValue = (value: string) => {
    const lines = wrapLines(value, 'F2', 9, valueMax)
    for (const lineText of lines) {
      billed.push(INK, text('F2', 9, valueX, billedY, lineText))
      billedY -= 12
    }
  }
  if (person) {
    billed.push(SUB, text('F1', 8, L, billedY, 'Billing Name'))
    pushValue(person)
    billedY -= 4
  }
  if (billingMobile && billingMobile !== '-') {
    billed.push(SUB, text('F1', 8, L, billedY, 'Mobile number'))
    pushValue(billingMobile)
    billedY -= 4
  }
  if (addressLines.length) {
    billed.push(SUB, text('F1', 8, L, billedY, 'Address'))
    for (const line of addressLines) {
      pushValue(line)
    }
    billedY -= 4
  }
  if (org) {
    billed.push(SUB, text('F1', 8, L, billedY, 'Organization name'))
    pushValue(org)
    billedY -= 4
  }
  if (orgEmail) {
    billed.push(SUB, text('F1', 8, L, billedY, 'Organization email'))
    pushValue(orgEmail)
    billedY -= 4
  }
  if (employeeId) {
    billed.push(SUB, text('F1', 8, L, billedY, 'Employee ID number'))
    pushValue(employeeId)
  }

  const details: string[] = [
    SUB,
    text('F2', 8, C2, 652, 'RECEIPT DETAILS'),
    SUB,
    text('F1', 8, C2, 632, 'Payment date'),
    INK,
    text('F2', 10, C2, 618, paidDate),
    SUB,
    text('F1', 8, C2, 596, 'Payment mode'),
    INK,
    text('F2', 10, C2, 582, 'Razorpay (Online)'),
    SUB,
    text('F1', 8, C2, 560, 'Membership type'),
  ]
  const typeLines = wrapLines(plan.type, 'F2', 10, R - C2)
  let detailY = 546
  for (const lineText of typeLines) {
    details.push(INK, text('F2', 10, C2, detailY, lineText))
    detailY -= 13
  }

  const logoX = L
  // Center the mark against the full brand stack (name + tagline + contact).
  const logoY = 748
  const brandX = L + LOGO + 14
  const pillW = 58
  const pillH = 22
  const pillX = R - pillW
  // Slightly lower so it sits cleanly below the header rule.
  const pillY = 672

  const ops = [
    CREAM,
    rect(0, 0, 595, 842),
    HEADER,
    rect(0, 698, 595, 144),
    HEADER_DEEP,
    rect(0, 698, 595, 3),
    CREAM,
    roundedRect(logoX, logoY, LOGO, LOGO, 14),
    image('Im1', logoX + LOGO_PAD, logoY + LOGO_PAD, LOGO_INNER, LOGO_INNER),
    CREAM_TEXT,
    text('F4', 24, brandX, 784, 'Praani'),
    CREAM_MUTED,
    text('F1', 8.5, brandX, 770, 'Digital wellness platform'),
    text('F1', 8, brandX, 756, 'praani.app  \u00B7  support@praani.app'),
    CREAM_MUTED,
    textRight('F2', 8, R, 784, 'MEMBERSHIP'),
    CREAM_TEXT,
    textRight('F4', 20, R, 762, fields.docTitle || 'Payment receipt'),
    CREAM_MUTED,
    textRight('F1', 9, R, 744, fields.invoiceNumber),
    HEADER_DEEP,
    roundedRect(pillX, pillY, pillW, pillH, 11),
    CREAM_TEXT,
    textCenter('F2', 8, pillX + pillW / 2, pillY + 7, 'PAID'),
    ...billed,
    ...details,
    WASH,
    roundedRect(L, 398, R - L, 78, 16),
    SUB,
    text('F2', 8, L + 18, 456, 'MEMBERSHIP DETAILS'),
    INK,
    text('F4', 13, L + 18, 436, plan.description),
    SUB,
    text('F1', 9, L + 18, 420, membershipPeriod),
    text('F1', 9, L + 18, 406, tablePeriod),
    INK,
    textRight('F2', 16, R - 18, 432, amount),
    SUB,
    text('F1', 9.5, C2, 376, 'Membership fee'),
    INK,
    textRight('F2', 10, R, 376, amount),
    SUB,
    text('F1', 8.5, C2, 358, '(Inclusive of all applicable fees)'),
    '0.6 w',
    RULE,
    line(C2, 346, R, 346),
    PRIMARY,
    text('F4', 16, C2, 324, 'Total paid'),
    textRight('F2', 16, R, 324, amount),
    WASH,
    roundedRect(L, 278, R - L, 28, 10),
    SUB,
    text('F2', 7.5, L + 14, 296, 'AMOUNT IN WORDS'),
    INK,
    text('F2', 9.5, L + 14, 284, amountInWords(fields.amountPaise)),
    SUB,
    text('F2', 8, L, 252, 'PAYMENT REFERENCE'),
    text('F1', 8.5, L, 234, 'Payment ID'),
    text('F1', 8.5, L, 218, 'Order ID'),
    INK,
    text('F1', 8.5, 148, 234, fields.paymentId),
    text('F1', 8.5, 148, 218, fields.orderId),
    SUB,
    text('F2', 8, L, 184, 'TERMS & NOTES'),
    ...noteLines.flatMap((l, i) => [text('F1', 8.5, L, 166 - i * 13, l)]),
    ...(fields.supplierLines && fields.supplierLines.length
      ? [
          SUB,
          text('F2', 8, L, 134, 'SUPPLIER'),
          INK,
          ...fields.supplierLines
            .slice(0, 3)
            .map((l, i) => text('F1', 7.5, L + 60, 134 - i * 10, l.slice(0, 120))),
        ]
      : []),
    ...(fields.taxLine ? [SUB, text('F1', 7.5, L, 104, fields.taxLine.slice(0, 130))] : []),
    '0.5 w',
    RULE,
    line(L, 96, R, 96),
    SUB,
    text('F1', 8, L, 78, 'Queries  \u00B7  support@praani.app'),
    text('F1', 8, L, 64, 'Website  \u00B7  praani.app'),
    textRight('F1', 8, R, 78, 'Please retain this receipt for your records.'),
  ]
  const stream = ops.join('\n')
  const enc = new TextEncoder()
  const streamLen = enc.encode(stream).length
  const imageHex = RECEIPT_LOGO_JPEG_HEX
  const imageLen = imageHex.length + 1

  const objs = [
    '1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n',
    '2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n',
    '3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> /XObject << /Im1 9 0 R >> >> >>endobj\n',
    `4 0 obj<< /Length ${streamLen} >>stream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>endobj\n',
    '6 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>endobj\n',
    '7 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>endobj\n',
    '8 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>endobj\n',
    `9 0 obj<< /Type /XObject /Subtype /Image /Width ${RECEIPT_LOGO_JPEG_WIDTH} /Height ${RECEIPT_LOGO_JPEG_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [ /ASCIIHexDecode /DCTDecode ] /Length ${imageLen} >>stream\n${imageHex}>\nendstream\nendobj\n`,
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
