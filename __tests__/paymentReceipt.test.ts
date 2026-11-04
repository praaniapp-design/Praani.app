import { pdfEscape, textWidth } from '../services/billing/pdfText'
import {
  amountInWords,
  buildReceiptPdfBytes,
  formatBillingPlace,
  formatDate,
  formatMobile,
  receiptFinancialYear,
  titleCase,
} from '../services/billing/receiptPdf'
import { resolveReceiptMemberName } from '../services/billing/paymentReceipt'

const FIELDS = {
  invoiceNumber: 'PR/26-27/000001',
  memberName: 'bala',
  mobile: '9994276939',
  organization: 'bob',
  amountPaise: 199900,
  plan: 'annual_corporate',
  paymentId: 'pay_TXFhPNfU5y9yUT',
  orderId: 'order_TXFg6efDHLy2EB',
  paidAt: '2026-09-02T10:30:00.000Z',
}

const ascii = (bytes: Uint8Array) => Buffer.from(bytes).toString('latin1')

describe('pdf text encoding', () => {
  it('emits an octal WinAnsi escape for the middle dot instead of "?"', () => {
    expect(pdfEscape('Praani \u00B7 praani.app')).toBe('Praani \\267 praani.app')
  })

  it('never silently degrades punctuation to a question mark', () => {
    const punctuation = '\u00B7\u2013\u2014\u2018\u2019\u201C\u201D'
    expect(pdfEscape(punctuation)).not.toContain('?')
  })

  it('spells out the rupee sign, which has no WinAnsi slot', () => {
    expect(pdfEscape('\u20B92,000')).toBe('INR 2,000')
  })

  it('escapes characters that would terminate a PDF string', () => {
    expect(pdfEscape('a(b)c\\d')).toBe('a\\(b\\)c\\\\d')
  })

  it('measures wider strings as wider', () => {
    expect(textWidth('INR 2,000.00', 'F1', 11)).toBeGreaterThan(textWidth('INR 2.00', 'F1', 11))
  })
})

describe('receipt field formatting', () => {
  it('renders a three-letter month, not en-IN "Sept"', () => {
    expect(formatDate('2026-09-02T10:30:00.000Z')).toBe('02 Sep 2026')
  })

  it('falls back cleanly on an unparseable date', () => {
    expect(formatDate('not-a-date')).toBe('-')
  })

  it('title-cases names typed in lowercase', () => {
    expect(titleCase('bala')).toBe('Bala')
    expect(titleCase('  bob  ')).toBe('Bob')
    expect(titleCase('RAJALAKSHMI VENKATARAGHAVAN')).toBe('Rajalakshmi Venkataraghavan')
  })

  it('preserves acronyms and keeps particles lowercase mid-name', () => {
    expect(titleCase('BOB')).toBe('BOB')
    expect(titleCase('HDFC finance')).toBe('HDFC Finance')
    expect(titleCase('house of acme corporate wellness')).toBe('House of Acme Corporate Wellness')
    expect(titleCase('')).toBe('')
  })

  it('groups Indian mobile numbers', () => {
    expect(formatMobile('9994276939')).toBe('+91 99942 76939')
    expect(formatMobile('919994276939')).toBe('+91 99942 76939')
  })

  it('joins city and state for the billed-to line', () => {
    expect(formatBillingPlace('chennai', 'Tamil Nadu')).toBe('Chennai, Tamil Nadu')
    expect(formatBillingPlace('', '')).toBe('')
  })

  it('derives the Indian financial year from the payment date, not a rolling year', () => {
    expect(receiptFinancialYear('2026-04-01T00:00:00+05:30')).toMatchObject({
      label: 'FY 2026\u201327',
      periodLabel: '01 Apr 2026 \u2013 31 Mar 2027',
    })
    expect(receiptFinancialYear('2026-09-02T10:30:00.000Z')).toMatchObject({
      label: 'FY 2026\u201327',
      periodLabel: '01 Apr 2026 \u2013 31 Mar 2027',
    })
    expect(receiptFinancialYear('2027-03-15T06:30:00.000Z')).toMatchObject({
      label: 'FY 2026\u201327',
      periodLabel: '01 Apr 2026 \u2013 31 Mar 2027',
    })
    expect(receiptFinancialYear('2027-04-01T00:00:00+05:30')).toMatchObject({
      label: 'FY 2027\u201328',
      periodLabel: '01 Apr 2027 \u2013 31 Mar 2028',
    })
  })

  it('writes amounts in words using Indian numbering', () => {
    expect(amountInWords(199900)).toBe('Indian Rupees One Thousand Nine Hundred Ninety Nine Only')
    expect(amountInWords(100)).toBe('Indian Rupees One Only')
    expect(amountInWords(12345678900)).toContain('Crore')
    expect(amountInWords(250050)).toBe(
      'Indian Rupees Two Thousand Five Hundred and Fifty Paise Only'
    )
  })
})

describe('receipt pdf document', () => {
  const bytes = buildReceiptPdfBytes(FIELDS)
  const doc = ascii(bytes)

  it('is a well-formed PDF with a terminator', () => {
    expect(doc.startsWith('%PDF-1.4')).toBe(true)
    expect(doc.trimEnd().endsWith('%%EOF')).toBe(true)
  })

  it('contains no raw bytes above ASCII, which UTF-8 encoding would corrupt', () => {
    expect(bytes.every((b) => b <= 0x7e || b === 0x0a)).toBe(true)
  })

  it('declares WinAnsiEncoding so escaped punctuation resolves', () => {
    expect(doc.match(/WinAnsiEncoding/g)).toHaveLength(4)
  })

  it('declares a content stream length matching the real stream', () => {
    const declared = Number(/\/Length (\d+) >>stream/.exec(doc)?.[1])
    const start = doc.indexOf('stream\n') + 'stream\n'.length
    const end = doc.indexOf('\nendstream')
    expect(end - start).toBe(declared)
  })

  it('has xref offsets that point at their object headers', () => {
    const xref = /xref\n0 (\d+)\n([\s\S]*?)trailer/.exec(doc)
    expect(xref).not.toBeNull()
    const rows = xref![2].trim().split('\n').slice(1)
    rows.forEach((row, i) => {
      const offset = Number(row.slice(0, 10))
      expect(doc.slice(offset, offset + 8)).toContain(`${i + 1} 0 obj`)
    })
  })

  it('has a startxref pointing at the xref table', () => {
    const start = Number(/startxref\n(\d+)/.exec(doc)?.[1])
    expect(doc.slice(start, start + 4)).toBe('xref')
  })

  it('carries the payment identifiers, receipt number and total', () => {
    expect(doc).toContain(FIELDS.paymentId)
    expect(doc).toContain(FIELDS.orderId)
    expect(doc).toContain('INR 1,999.00')
    expect(doc).toContain('PR/26-27/000001')
    expect(doc).toContain('Payment receipt')
    expect(doc).toContain('Total paid')
  })

  it('embeds the existing Praani logo as a JPEG XObject', () => {
    expect(doc).toContain('/XObject << /Im1 9 0 R >>')
    expect(doc).toContain('/Times-Bold')
    expect(doc).toContain('/DCTDecode')
    expect(doc).toContain('/Subtype /Image')
  })

  it('names the corporate plan and financial-year membership period', () => {
    expect(doc).toContain('Corporate Employee Wellness Plan')
    expect(doc).toContain('Praani Annual Wellness Membership')
    expect(doc).toContain('Financial Year 2026\\226' + '27 \\(valid till 31 Mar 2027\\)')
    expect(doc).toContain('02 Sep 2026')
    expect(doc).not.toContain('01 Sep 2027')
    expect(doc).not.toContain('02 Sep 2027')
    expect(doc).not.toContain('12 months')
  })

  it('omits GST registration/charge note text', () => {
    expect(doc).not.toContain('currently not registered under GST')
    expect(doc).not.toContain('GST has not been charged on this receipt')
    expect(doc).not.toContain('GST: Praani')
  })

  it('prints the billed name, mobile, address, and checkout details', () => {
    expect(doc).toContain('Name')
    expect(doc).toContain('Bala')
    expect(doc).toContain('Mobile number')
    expect(doc).toContain('+91 99942 76939')
    expect(doc).toContain('Organization name')
    expect(doc).toContain('Bob')
    const full = ascii(
      buildReceiptPdfBytes({
        ...FIELDS,
        billingAddress: '12 Anna Salai',
        billingCity: 'chennai',
        billingState: 'Tamil Nadu',
        billingPincode: '600001',
        organizationEmail: 'bala@bob.example.in',
        employeeId: 'EC-1024',
      })
    )
    expect(full).toContain('Address')
    expect(full).toContain('12 Anna Salai')
    expect(full).toContain('Chennai, Tamil Nadu, 600001')
    expect(full).toContain('Organization email')
    expect(full).toContain('bala@bob.example.in')
    expect(full).toContain('Employee ID number')
    expect(full).toContain('EC-1024')
  })

  it('omits Employee ID when it is unavailable', () => {
    expect(doc).not.toContain('Employee ID')
  })

  it('prints Employee ID only when a value is present', () => {
    const withId = ascii(buildReceiptPdfBytes({ ...FIELDS, employeeId: 'EC-1024' }))
    expect(withId).toContain('Employee ID number')
    expect(withId).toContain('EC-1024')
  })

  it('survives empty optional fields without emitting "undefined"', () => {
    const sparse = ascii(
      buildReceiptPdfBytes({ ...FIELDS, memberName: '', organization: '', mobile: '', plan: null })
    )
    expect(sparse).not.toContain('undefined')
    expect(sparse).not.toContain('NaN')
    expect(sparse).not.toContain('Employee ID')
    expect(sparse).not.toContain('Organization name')
    expect(sparse).not.toContain('Address')
    expect(sparse).not.toContain('Mobile number')
  })

  it('prints billing city, state and PIN on the receipt address', () => {
    const placed = ascii(
      buildReceiptPdfBytes({
        ...FIELDS,
        billingCity: 'chennai',
        billingState: 'Tamil Nadu',
        billingPincode: '600001',
      })
    )
    expect(placed).toContain('Chennai, Tamil Nadu, 600001')
  })

  it('keeps April 2027 payments on FY 2027-28', () => {
    const later = ascii(
      buildReceiptPdfBytes({
        ...FIELDS,
        invoiceNumber: 'PR/27-28/000002',
        paidAt: '2027-04-01T00:00:00+05:30',
      })
    )
    expect(later).toContain('Financial Year 2027\\226' + '28 \\(valid till 31 Mar 2028\\)')
    expect(later).toContain('01 Apr 2027')
  })
})

describe('resolveReceiptMemberName', () => {
  it('accepts a real name', () => {
    expect(resolveReceiptMemberName('  Priya  Sharma ')).toBe('Priya Sharma')
  })

  it('rejects placeholders and empty', () => {
    expect(resolveReceiptMemberName('Member')).toBeNull()
    expect(resolveReceiptMemberName('Guest')).toBeNull()
    expect(resolveReceiptMemberName('')).toBeNull()
    expect(resolveReceiptMemberName(null, undefined, 'Member', 'Asha')).toBe('Asha')
  })
})
