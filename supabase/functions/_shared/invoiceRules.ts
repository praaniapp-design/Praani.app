/**
 * Invoice rules: supplier config, GST split, numbering label, receipt-vs-tax-invoice mode.
 * Pure TypeScript (no Deno imports) so Jest can test it.
 *
 * Nothing here is invented: every business detail comes from environment config
 * (Supabase secrets). Until INVOICE_GSTIN, INVOICE_LEGAL_NAME, INVOICE_ADDRESS and
 * INVOICE_SAC are all set and valid, documents stay "Payment receipt" with no tax split.
 */

export type InvoiceConfig = {
  legalName: string
  gstin: string
  address: string
  stateName: string
  stateCode: string
  sac: string
  gstRatePercent: number
}

export const INVOICE_ENV_KEYS = [
  'INVOICE_LEGAL_NAME',
  'INVOICE_GSTIN',
  'INVOICE_ADDRESS',
  'INVOICE_STATE_NAME',
  'INVOICE_STATE_CODE',
  'INVOICE_SAC',
  'INVOICE_GST_RATE',
] as const

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

export function isValidGstin(raw: string): boolean {
  return GSTIN_RE.test(String(raw ?? '').trim().toUpperCase())
}

export function readInvoiceConfig(get: (key: string) => string | undefined): InvoiceConfig {
  const rate = Number.parseFloat(String(get('INVOICE_GST_RATE') ?? '').trim())
  return {
    legalName: String(get('INVOICE_LEGAL_NAME') ?? '').trim(),
    gstin: String(get('INVOICE_GSTIN') ?? '').trim().toUpperCase(),
    address: String(get('INVOICE_ADDRESS') ?? '').trim(),
    stateName: String(get('INVOICE_STATE_NAME') ?? '').trim(),
    stateCode: String(get('INVOICE_STATE_CODE') ?? '').trim(),
    sac: String(get('INVOICE_SAC') ?? '').trim(),
    gstRatePercent: Number.isFinite(rate) && rate > 0 && rate <= 40 ? rate : 0,
  }
}

/** Names of required settings that are still empty or invalid. */
export function missingInvoiceSettings(cfg: InvoiceConfig): string[] {
  const out: string[] = []
  if (!cfg.legalName) out.push('INVOICE_LEGAL_NAME')
  if (!isValidGstin(cfg.gstin)) out.push('INVOICE_GSTIN')
  if (!cfg.address) out.push('INVOICE_ADDRESS')
  if (!cfg.stateName) out.push('INVOICE_STATE_NAME')
  if (!/^\d{2}$/.test(cfg.stateCode)) out.push('INVOICE_STATE_CODE')
  if (!/^\d{6}$/.test(cfg.sac)) out.push('INVOICE_SAC')
  if (!cfg.gstRatePercent) out.push('INVOICE_GST_RATE')
  return out
}

export function isTaxInvoiceReady(cfg: InvoiceConfig): boolean {
  return missingInvoiceSettings(cfg).length === 0
}

export type TaxSplit = {
  taxablePaise: number
  cgstPaise: number
  sgstPaise: number
  igstPaise: number
  ratePercent: number
}

/** Price is tax-inclusive: taxable = total / (1 + rate). CGST+SGST (equal halves) or IGST. */
export function splitInclusiveTax(
  totalPaise: number,
  ratePercent: number,
  intraState: boolean
): TaxSplit {
  const taxable = Math.round((totalPaise * 100) / (100 + ratePercent))
  const tax = totalPaise - taxable
  if (!intraState) {
    return { taxablePaise: taxable, cgstPaise: 0, sgstPaise: 0, igstPaise: tax, ratePercent }
  }
  const cgst = Math.floor(tax / 2)
  return {
    taxablePaise: taxable,
    cgstPaise: cgst,
    sgstPaise: tax - cgst,
    igstPaise: 0,
    ratePercent,
  }
}

export function isIntraState(supplierState: string, buyerState: string): boolean {
  const b = buyerState.trim().toLowerCase()
  // Unknown buyer state: treat as same state as the supplier.
  return !b || b === supplierState.trim().toLowerCase()
}

const inr = (p: number) =>
  (p / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export type InvoiceExtras = {
  title: 'Tax invoice' | 'Payment receipt'
  /** Lines printed in the supplier block; empty for a plain receipt. */
  supplierLines: string[]
  /** One line with taxable value and tax, or null for a plain receipt. */
  taxLine: string | null
  /** Pre-formatted note for the footer. */
  note: string
}

export function buildInvoiceExtras(
  cfg: InvoiceConfig,
  totalPaise: number,
  buyerState: string
): InvoiceExtras {
  if (!isTaxInvoiceReady(cfg)) {
    return {
      title: 'Payment receipt',
      supplierLines: [],
      taxLine: null,
      note: 'This computer-generated receipt confirms payment for the Praani Annual Wellness Membership stated above. No signature is required.',
    }
  }
  const split = splitInclusiveTax(
    totalPaise,
    cfg.gstRatePercent,
    isIntraState(cfg.stateName, buyerState)
  )
  const half = cfg.gstRatePercent / 2
  const taxPart =
    split.igstPaise > 0
      ? `IGST ${cfg.gstRatePercent}%: INR ${inr(split.igstPaise)}`
      : `CGST ${half}%: INR ${inr(split.cgstPaise)}  |  SGST ${half}%: INR ${inr(split.sgstPaise)}`
  return {
    title: 'Tax invoice',
    supplierLines: [
      cfg.legalName,
      `GSTIN ${cfg.gstin}  |  State ${cfg.stateName} (${cfg.stateCode})  |  SAC ${cfg.sac}`,
      cfg.address.replace(/\s*\n\s*/g, ', '),
    ],
    taxLine: `Taxable value: INR ${inr(split.taxablePaise)}  |  ${taxPart}`,
    note: 'This is a computer-generated tax invoice for the Praani Annual Wellness Membership. Price includes GST. No signature is required.',
  }
}

/**
 * Legacy sequential format (PR/26-27/000001). New receipts use PRN-YYMM-XXXXXX from the
 * allocate_invoice_number RPC (see migration 20261104120000_receipt_number_random.sql).
 */
export function formatInvoiceNumber(prefix: string, fyShort: string, n: number): string {
  const num = `${prefix}/${fyShort}/${String(n).padStart(6, '0')}`
  if (num.length > 16) {
    throw new Error('Invoice number would exceed the 16-character GST limit')
  }
  return num
}

export function financialYearShort(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now)
  const y = Number(parts.find((p) => p.type === 'year')?.value)
  const m = Number(parts.find((p) => p.type === 'month')?.value)
  const start = m <= 3 ? y - 1 : y
  const two = (v: number) => String(v % 100).padStart(2, '0')
  return `${two(start)}-${two(start + 1)}`
}

export function planInvoiceLabel(plan: string | null | undefined): string {
  if (plan === 'annual_corporate') return 'Corporate Employee Wellness Plan'
  if (plan === 'annual_test') return 'Internal Wellness Plan'
  if (plan === 'annual_full') return 'Standard Wellness Plan'
  return 'Annual Wellness Plan'
}
