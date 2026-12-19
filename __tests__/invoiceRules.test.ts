import {
  buildInvoiceExtras,
  financialYearShort,
  formatInvoiceNumber,
  isValidGstin,
  missingInvoiceSettings,
  readInvoiceConfig,
  splitInclusiveTax,
} from '../supabase/functions/_shared/invoiceRules'
import { buildReceiptPdfBytes } from '../services/billing/receiptPdf'

const none = readInvoiceConfig(() => undefined)
// Obviously fake test values, not Praani's real business details.
const fake = readInvoiceConfig(
  (k) =>
    ((
      {
        INVOICE_LEGAL_NAME: 'Test Legal Name Pvt Ltd',
        INVOICE_GSTIN: '29ABCDE1234F1Z5',
        INVOICE_ADDRESS: '1 Test Street, Test City 560001',
        INVOICE_STATE_NAME: 'Karnataka',
        INVOICE_STATE_CODE: '29',
        INVOICE_SAC: '999999',
        INVOICE_GST_RATE: '18',
      } as Record<string, string>
    )[k])
)

describe('invoice numbering', () => {
  it('uses the Indian financial year and stays within 16 characters', () => {
    expect(financialYearShort(new Date('2026-10-15T10:00:00+05:30'))).toBe('26-27')
    expect(financialYearShort(new Date('2027-03-31T23:00:00+05:30'))).toBe('26-27')
    expect(financialYearShort(new Date('2027-04-01T00:30:00+05:30'))).toBe('27-28')
    const n = formatInvoiceNumber('PR', '26-27', 1)
    expect(n).toBe('PR/26-27/000001')
    expect(n.length).toBeLessThanOrEqual(16)
    expect(() => formatInvoiceNumber('PRAANI', '26-27', 1)).toThrow()
  })
})

describe('tax split', () => {
  it('splits a tax-inclusive 1,999 into taxable + CGST + SGST that add back exactly', () => {
    const s = splitInclusiveTax(199900, 18, true)
    expect(s.taxablePaise + s.cgstPaise + s.sgstPaise).toBe(199900)
    expect(s.igstPaise).toBe(0)
    expect(s.taxablePaise).toBe(169407)
  })
  it('uses IGST for another state and adds back exactly for 3,999', () => {
    const s = splitInclusiveTax(399900, 18, false)
    expect(s.taxablePaise + s.igstPaise).toBe(399900)
    expect(s.cgstPaise + s.sgstPaise).toBe(0)
  })
})

describe('receipt vs tax invoice', () => {
  it('stays a plain payment receipt until every business detail is set', () => {
    expect(missingInvoiceSettings(none)).toHaveLength(7)
    const e = buildInvoiceExtras(none, 199900, 'Karnataka')
    expect(e.title).toBe('Payment receipt')
    expect(e.taxLine).toBeNull()
    expect(e.supplierLines).toEqual([])
  })
  it('rejects a malformed GSTIN', () => {
    expect(isValidGstin('29ABCDE1234F1Z5')).toBe(true)
    expect(isValidGstin('123')).toBe(false)
  })
  it('becomes a tax invoice with supplier block when configured', () => {
    expect(missingInvoiceSettings(fake)).toEqual([])
    const e = buildInvoiceExtras(fake, 199900, 'Karnataka')
    expect(e.title).toBe('Tax invoice')
    expect(e.taxLine).toContain('CGST 9%')
    expect(e.supplierLines.join(' ')).toContain('GSTIN 29ABCDE1234F1Z5')
    expect(buildInvoiceExtras(fake, 199900, 'Tamil Nadu').taxLine).toContain('IGST 18%')
  })
  it('PDF carries the title, supplier and tax line', () => {
    const e = buildInvoiceExtras(fake, 199900, 'Karnataka')
    const doc = Buffer.from(
      buildReceiptPdfBytes({
        invoiceNumber: 'PR/26-27/000001',
        memberName: 'Asha Rao',
        mobile: '9845012345',
        organization: 'Acme',
        amountPaise: 199900,
        plan: 'annual_corporate',
        paymentId: 'pay_x',
        orderId: 'order_x',
        paidAt: '2026-10-15T10:00:00+05:30',
        docTitle: e.title,
        supplierLines: e.supplierLines,
        taxLine: e.taxLine,
        docNote: e.note,
      })
    ).toString('latin1')
    expect(doc).toContain('Tax invoice')
    expect(doc).toContain('GSTIN 29ABCDE1234F1Z5')
    expect(doc).toContain('CGST 9%')
    expect(doc).toContain('Corporate Employee Wellness Plan')
  })
})
