/**
 * Printable HTML payment receipt for membership — sequential invoice numbers.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { PRAANI_LOGO_DATA_URI } from '../_shared/praaniLogoDataUri.ts'
import { indianFinancialYearFromDate } from '../_shared/capture.ts'
import {
  buildInvoiceExtras,
  readInvoiceConfig,
  planInvoiceLabel,
  type InvoiceExtras,
} from '../_shared/invoiceRules.ts'

const MERCHANT_NAME = Deno.env.get('RECEIPT_MERCHANT_NAME') ?? 'PRAANI'

function rupeesFromPaise(paise: number): string {
  return (paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function planCopy(plan: string | null): { type: string; description: string } {
  return { type: planInvoiceLabel(plan), description: 'Praani Annual Wellness Membership' }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatPaidDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) {
    return '—'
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

function addYearMinusDay(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) {
    return '-'
  }
  d.setFullYear(d.getFullYear() + 1)
  d.setDate(d.getDate() - 1)
  return formatPaidDate(d.toISOString())
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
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

function amountInWords(paise: number): string {
  const rupees = Math.floor(paise / 100)
  const p = paise % 100
  const head = `Indian Rupees ${numberToWords(rupees)}`
  return p ? `${head} and ${twoDigits(p)} Paise Only` : `${head} Only`
}

function titleCaseReceipt(raw: string): string {
  const particles = new Set(['of', 'and', 'the', 'for', 'at', 'in', 'on', 'to'])
  return raw
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => {
      if (word.length <= 4 && word === word.toUpperCase() && /[A-Z]/.test(word)) {
        return word
      }
      const lower = word.toLowerCase()
      if (index > 0 && particles.has(lower)) {
        return lower
      }
      return lower[0].toUpperCase() + lower.slice(1)
    })
    .join(' ')
}

function receiptAddressLines(fields: {
  billingAddress?: string
  billingAddressLine2?: string
  billingCity?: string
  billingState?: string
  billingPincode?: string
}): string[] {
  const raw = String(fields.billingAddress ?? '').trim()
  if (raw.includes('\n')) {
    return raw
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
  }
  const line2 = String(fields.billingAddressLine2 ?? '').trim()
  const place = [
    titleCaseReceipt(fields.billingCity ?? ''),
    String(fields.billingState ?? '').trim(),
    String(fields.billingPincode ?? '').trim(),
  ]
    .filter(Boolean)
    .join(', ')
  return [raw, line2, place].filter(Boolean)
}

function buildReceiptHtml(fields: {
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
  plan: string | null
  paymentId: string
  orderId: string
  paidAt: string
  extras: InvoiceExtras
}): string {
  const paidDate = formatPaidDate(fields.paidAt)
  const amount = rupeesFromPaise(fields.amountPaise)
  const plan = planCopy(fields.plan)
  const fy = indianFinancialYearFromDate(new Date(fields.paidAt))
  const usesFinancialYearPeriod = fields.plan === 'annual_corporate'
  // Corporate receipts already show the Indian FY period (01 Apr – 31 Mar). Skip
  // the extra “FY 2026–27” line.
  const tablePeriod = ''
  // Corporate: valid for the Indian FY of the payment (reimbursed per FY).
  // Public: 12 months from payment, ending the day before the anniversary.
  const membershipPeriod = usesFinancialYearPeriod
    ? `Financial Year ${fy.startYear}–${String(fy.endYear).slice(-2)} (valid till 31 Mar ${
        fy.endYear
      })`
    : `12 months · ${paidDate} – ${addYearMinusDay(fields.paidAt)}`
  const org = fields.organization.trim()
  const employeeId = (fields.employeeId ?? '').trim()
  const billingAddress = receiptAddressLines(fields).join('\n')
  const billingMobile = String(fields.billingMobile ?? fields.mobile ?? '').trim()
  const person = titleCaseReceipt(fields.memberName)

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Praani — ${escapeHtml(fields.invoiceNumber)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  :root {
    --ink: #1A2B25;
    --muted: #556B63;
    --soft: #5F7269;
    --night: #2E5E4E;
    --primary: #2E5E4E;
    --forest-deep: #1F4C3F;
    --wash: #E8EDE9;
    --line: #EAECE7;
    --paper: #FFFBF6;
    --cream: #FBF6EC;
    --panel: #FFFFFF;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  @page { size: A4; margin: 0; }
  body {
    font-family: Inter, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    color: var(--ink);
    background: var(--night);
    -webkit-font-smoothing: antialiased;
    font-variant-numeric: tabular-nums;
  }
  .toolbar {
    position: sticky; top: 0; z-index: 10;
    display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;
    padding: 12px 16px; background: var(--night); color: var(--cream);
  }
  .toolbar button {
    font: inherit; font-size: 13px; font-weight: 600;
    border: 1px solid rgba(251,246,236,0.24); background: transparent; color: var(--cream);
    padding: 8px 18px; border-radius: 999px; cursor: pointer;
  }
  .toolbar button.primary { background: var(--primary); color: #fff; border-color: var(--primary); }
  .page {
    width: 210mm; min-height: 297mm; margin: 0 auto;
    background: var(--paper); position: relative; overflow: hidden;
  }
  @media screen {
    .page { margin: 10mm auto; border-radius: 24px; box-shadow: 0 12px 40px rgba(11, 20, 18, 0.28); }
  }
  @media print {
    body { background: white; }
    .toolbar { display: none !important; }
    .page { box-shadow: none; margin: 0; border-radius: 0; }
  }
  .hero {
    background: var(--night); color: var(--cream);
    padding: 22px 24px 26px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;
    border-bottom: 3px solid var(--primary);
  }
  .brand-panel { display: flex; align-items: center; gap: 14px; }
  .logo {
    width: 48px; height: 48px; border-radius: 12px; overflow: hidden;
    flex-shrink: 0; background: var(--cream);
  }
  .logo img { width: 100%; height: 100%; display: block; object-fit: contain; }
  .brand-text h1 {
    font-family: Fraunces, Georgia, serif; font-size: 26px; font-weight: 700;
    color: var(--cream); letter-spacing: -0.03em; line-height: 1.1;
  }
  .brand-text p { margin-top: 4px; font-size: 11px; color: rgba(251,246,236,0.74); }
  .title-panel { text-align: right; }
  .title-panel .label {
    font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase;
    color: rgba(251,246,236,0.55); font-weight: 600;
  }
  .title-panel .title {
    font-family: Fraunces, Georgia, serif; font-size: 22px; font-weight: 700;
    letter-spacing: -0.03em; margin-top: 4px; text-transform: none;
  }
  .title-panel .status {
    margin-top: 14px; margin-left: auto; display: inline-block;
    font-size: 10px; font-weight: 700; letter-spacing: 0.1em;
    background: var(--primary); color: #fff; padding: 5px 12px; border-radius: 999px; border: 0;
  }
  .meta-strip {
    display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid var(--line);
  }
  .meta-cell { padding: 14px 18px; border-right: 1px solid var(--line); }
  .meta-cell:last-child { border-right: none; }
  .meta-cell .k {
    display: block; font-size: 9.5px; font-weight: 600; color: var(--soft);
    text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 5px;
  }
  .meta-cell .v { font-size: 13px; font-weight: 600; color: var(--ink); }
  .body { padding: 18px 18px 16px; }
  .section-label {
    font-size: 9.5px; font-weight: 700; color: var(--primary);
    text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;
  }
  .box { border: 0; background: var(--wash); border-radius: 16px; }
  .party-box { padding: 14px 16px; margin-bottom: 16px; }
  .party-name { font-size: 15px; font-weight: 700; margin-bottom: 8px; }
  .party-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; }
  .party-row { font-size: 12px; line-height: 1.45; }
  .party-row span { color: var(--muted); display: inline-block; min-width: 148px; }
  .items { width: 100%; border-collapse: collapse; border: 1px solid var(--line); }
  .items thead th {
    background: var(--wash); color: var(--primary); font-size: 9.5px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 0.08em; text-align: left;
    padding: 10px 14px; border-bottom: 1px solid var(--line);
  }
  .items thead th.r { text-align: right; }
  .items tbody td {
    padding: 14px; font-size: 12.5px; border-bottom: 1px solid var(--line); vertical-align: top;
  }
  .items tbody td.r { text-align: right; font-weight: 600; white-space: nowrap; }
  .item-name { font-weight: 600; }
  .item-sub { display: block; margin-top: 3px; font-size: 11px; color: var(--muted); font-weight: 500; }
  .settle { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 14px; margin-top: 14px; }
  .pay-box { padding: 14px 16px; }
  .pay-row {
    display: flex; justify-content: space-between; gap: 12px;
    font-size: 11.5px; padding: 5px 0;
  }
  .pay-row .k { color: var(--muted); }
  .pay-row .v { font-weight: 600; text-align: right; word-break: break-all; }
  .amount-box { padding: 0; overflow: hidden; }
  .amount-row {
    display: flex; justify-content: space-between; padding: 11px 16px;
    font-size: 12px; border-bottom: 1px solid var(--line);
  }
  .amount-row:last-child { border-bottom: none; }
  .amount-row .k { color: var(--muted); }
  .amount-row .v { font-weight: 600; }
  .amount-row.grand {
    background: var(--primary); color: #fff; padding: 14px 16px; align-items: baseline;
  }
  .amount-row.grand .k {
    color: rgba(255,255,255,0.85); font-size: 11px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.06em;
  }
  .amount-row.grand .v { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
  .notes {
    margin-top: 14px; border: 1px solid var(--line); padding: 12px 14px; background: #FAFCFA;
  }
  .notes p { font-size: 11px; color: var(--muted); line-height: 1.65; }
  .notes p + p { margin-top: 6px; }
  .footer {
    border-top: 1px solid var(--line); padding: 11px 18px;
    display: flex; justify-content: space-between; gap: 16px;
    font-size: 10px; color: var(--muted); line-height: 1.5;
  }
  @media (max-width: 720px) {
    .page { width: 100%; min-height: auto; padding: 12px; margin: 0; box-shadow: none; }
    .meta-strip, .party-grid, .settle { grid-template-columns: 1fr; }
    .title-panel { width: auto; text-align: left; }
    .hero { flex-direction: column; }
  }
</style>
</head>
<body>
<div class="toolbar">
  <button type="button" class="primary" onclick="window.print()">Print / Save PDF</button>
</div>
<div class="page">
  <div class="hero">
      <div class="brand-panel">
        <div class="logo"><img src="${PRAANI_LOGO_DATA_URI}" alt="Praani" width="48" height="48" /></div>
        <div class="brand-text">
          <h1>Praani</h1>
          <p>Digital wellness platform</p>
          <p>praani.app · support@praani.app</p>
        </div>
      </div>
      <div class="title-panel">
        <div class="label">Membership</div>
        <div class="title">${escapeHtml(fields.extras.title)}</div>
        <div class="label" style="margin-top:6px">${escapeHtml(fields.invoiceNumber)}</div>
        <div class="status">Paid</div>
      </div>
    </div>

    <div class="body">
      ${
        fields.extras.supplierLines.length
          ? `<div class="notes" style="margin-top:0;margin-bottom:14px"><div class="section-label">Supplier</div>${fields.extras.supplierLines
              .map((l) => `<p>${escapeHtml(l)}</p>`)
              .join('')}</div>`
          : ''
      }
      <div class="settle" style="margin-top:0">
        <div>
          <div class="section-label">Billed to</div>
          <div class="box party-box">
            ${person ? `<div class="party-row"><span>Billing Name</span> ${escapeHtml(person)}</div>` : ''}
            ${
              billingMobile
                ? `<div class="party-row"><span>Mobile Number</span> ${escapeHtml(
                    billingMobile
                  )}</div>`
                : ''
            }
            ${
              billingAddress
                ? `<div class="party-row"><span>Address</span> ${escapeHtml(billingAddress).replace(
                    /\n/g,
                    '<br/>'
                  )}</div>`
                : ''
            }
            ${
              org
                ? `<div class="party-row"><span>Organization Name</span> ${escapeHtml(org)}</div>`
                : ''
            }
            ${
              String(fields.organizationEmail ?? '').trim()
                ? `<div class="party-row"><span>Organization Email</span> ${escapeHtml(
                    String(fields.organizationEmail).trim()
                  )}</div>`
                : ''
            }
            ${
              employeeId
                ? `<div class="party-row"><span>Employee ID Number</span> ${escapeHtml(
                    employeeId
                  )}</div>`
                : ''
            }
          </div>
        </div>
        <div>
          <div class="section-label">Receipt details</div>
          <div class="box party-box">
            <div class="party-row"><span>Payment Date</span> ${escapeHtml(paidDate)}</div>
            <div class="party-row"><span>Payment Mode</span> Razorpay (Online)</div>
            <div class="party-row"><span>Membership Type</span> ${escapeHtml(plan.type)}</div>
          </div>
        </div>
      </div>

      <div class="section-label">Membership details</div>
      <table class="items">
        <thead>
          <tr>
            <th>Description</th>
            <th>Period</th>
            <th class="r">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <div class="item-name">${escapeHtml(plan.description)}</div>
              <span class="item-sub">Membership Period: ${escapeHtml(membershipPeriod)}</span>
            </td>
            <td>${escapeHtml(tablePeriod)}</td>
            <td class="r">₹${escapeHtml(amount)}</td>
          </tr>
        </tbody>
      </table>

      <div class="settle">
        <div class="box pay-box">
          <div class="section-label" style="margin-bottom:10px">Payment reference</div>
          <div class="pay-row">
            <span class="k">Payment ID</span>
            <span class="v">${escapeHtml(fields.paymentId)}</span>
          </div>
          <div class="pay-row">
            <span class="k">Order ID</span>
            <span class="v">${escapeHtml(fields.orderId)}</span>
          </div>
        </div>
        <div class="box amount-box">
          <div class="amount-row">
            <span class="k">Membership Fee</span>
            <span class="v">₹${escapeHtml(amount)}</span>
          </div>
          <div class="amount-row">
            <span class="k">${
              fields.extras.taxLine
                ? escapeHtml(fields.extras.taxLine)
                : '(Inclusive of all applicable fees)'
            }</span>
            <span class="v"></span>
          </div>
          <div class="amount-row grand">
            <span class="k">Total paid</span>
            <span class="v">₹${escapeHtml(amount)}</span>
          </div>
        </div>
      </div>

      <div class="notes">
        <div class="section-label">Amount in words</div>
        <p>${escapeHtml(amountInWords(fields.amountPaise))}</p>
      </div>

      <div class="notes">
        <div class="section-label">Terms &amp; notes</div>
        <p>${escapeHtml(fields.extras.note)}</p>
      </div>
    </div>

    <div class="footer">
      <div>Queries: support@praani.app<br />Website: praani.app</div>
      <div>Please retain this receipt for your records.</div>
    </div>
</div>
</body>
</html>`
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function maskEmail(email: string): string {
  const [u, d] = email.split('@')
  return `${u.slice(0, 2)}***@${d ?? ''}`
}

// deno-lint-ignore no-explicit-any
async function emailReceipt(args: {
  admin: any
  payment: any
  user: any
  member: any
  receiptFields: Parameters<typeof buildReceiptHtml>[0]
}): Promise<Response> {
  const { admin, payment, user, member, receiptFields } = args
  const key = Deno.env.get('RESEND_API_KEY')
  if (!key) {
    return json({ error: 'Email delivery is not set up yet. Download the receipt instead.' }, 503)
  }
  // Only ever send to an address the member already has on file, never one from the request.
  const to = String(member?.work_email ?? user.email ?? '').trim()
  if (!to) {
    return json({ error: 'Add your email on Profile to receive the receipt by email.' }, 400)
  }
  const from = Deno.env.get('RECEIPT_FROM_EMAIL') ?? 'billing@praani.app'
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: `Praani <${from}>`,
      to: [to],
      subject: `Your Praani ${receiptFields.extras.title.toLowerCase()} ${
        receiptFields.invoiceNumber
      }`,
      text: `Hi,\n\nThanks for joining Praani. Your ${receiptFields.extras.title.toLowerCase()} ${
        receiptFields.invoiceNumber
      } is attached. Open the attachment in a browser and use Print / Save PDF to keep a copy.\n\nYou can also download it any time from Profile in the app.\n\nPraani · support@praani.app`,
      attachments: [
        {
          filename: `Praani-${receiptFields.invoiceNumber.replace(/[^A-Za-z0-9-]+/g, '-')}.html`,
          content: btoa(unescape(encodeURIComponent(buildReceiptHtml(receiptFields)))),
        },
      ],
    }),
  }).catch(() => null)
  if (!res || !res.ok) {
    return json(
      { error: 'We could not send the email right now. Download the receipt instead.' },
      502
    )
  }
  await admin
    .from('kit_payments')
    .update({ invoice_emailed_at: new Date().toISOString(), invoice_emailed_to: to })
    .eq('id', payment.id)
  return json({ ok: true, sentTo: maskEmail(to) })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return json({ error: 'Unauthorized' }, 401)
  }

  const supabase = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr || !user) {
    return json({ error: 'Unauthorized' }, 401)
  }

  const admin = createClient(supabaseUrl, serviceKey)
  const { data: payment } = await admin
    .from('kit_payments')
    .select(
      'id, amount_paise, plan, razorpay_payment_id, razorpay_order_id, created_at, updated_at, invoice_number, billing_organization, billing_city, billing_state, billing_address, billing_address_line2, billing_pincode, billing_mobile, billing_employee_id, invoice_generated_count, invoice_issued_at'
    )
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!payment?.razorpay_payment_id) {
    return json({ error: 'No captured payment found' }, 404)
  }

  let invoiceNumber = payment.invoice_number as string | null
  if (!invoiceNumber) {
    const { data: allocated, error: allocErr } = await admin.rpc('allocate_invoice_number', {
      p_payment_id: payment.id,
    })
    if (allocErr || !allocated) {
      console.error('allocate_invoice_number', allocErr)
      return json({ error: 'Could not allocate invoice number' }, 500)
    }
    invoiceNumber = String(allocated)
  }

  const { data: member } = await admin
    .from('member_accounts')
    .select(
      'username, full_name, billing_name_confirmed, organization_name, work_email, billing_city, billing_state, billing_address, billing_address_line2, billing_pincode, billing_mobile, billing_employee_id'
    )
    .eq('user_id', user.id)
    .maybeSingle()

  const body = await req.json().catch(() => ({}))
  const format = String(body?.format ?? 'json')

  const placeholderNames = new Set(['member', 'guest', 'user', 'test', 'preview member'])
  const pickName = (...candidates: Array<unknown>): string | null => {
    for (const raw of candidates) {
      const name = String(raw ?? '')
        .trim()
        .replace(/\s+/g, ' ')
      if (name.length < 2) {
        continue
      }
      if (placeholderNames.has(name.toLowerCase())) {
        continue
      }
      return name
    }
    return null
  }

  const confirmed = Boolean(
    (member as { billing_name_confirmed?: boolean } | null)?.billing_name_confirmed
  )
  const saveConfirmedName = async (name: string) => {
    await admin
      .from('member_accounts')
      .update({
        full_name: name,
        billing_name_confirmed: true,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
  }

  // Name on receipt: what the member has confirmed, and a suggestion for the first-download sheet.
  if (body?.action === 'billing-name') {
    const { data: claim } = await admin
      .from('welcome_kit_claims')
      .select('full_name')
      .eq('payment_id', payment.id)
      .maybeSingle()
    return json({
      ok: true,
      confirmed,
      name: confirmed ? pickName(member?.full_name) : null,
      suggested: pickName(claim?.full_name, member?.full_name, user.user_metadata?.full_name),
    })
  }
  if (body?.action === 'save-billing-name') {
    const name = pickName(body?.memberName)
    if (!name || name.length > 80)
      return json({ error: 'Enter your full name (2–80 characters).' }, 400)
    await saveConfirmedName(name)
    return json({ ok: true, confirmed: true, name })
  }

  const confirmedNow = body?.confirmBillingName === true ? pickName(body?.memberName) : null
  if (confirmedNow) await saveConfirmedName(confirmedNow)

  // First download must go through the Name on receipt sheet. Never silently use Google name.
  if (!confirmed && !confirmedNow) {
    const { data: claimForName } = await admin
      .from('welcome_kit_claims')
      .select('full_name')
      .eq('payment_id', payment.id)
      .maybeSingle()
    return json(
      {
        ok: false,
        code: 'billing_name_required',
        error: 'Confirm the name on your receipt.',
        suggested: pickName(
          claimForName?.full_name,
          member?.full_name,
          user.user_metadata?.full_name
        ),
      },
      409
    )
  }

  const memberName = confirmedNow
    ? confirmedNow
    : pickName(member?.full_name, body?.memberName, user.user_metadata?.full_name)
  if (!memberName) {
    return json(
      {
        error:
          'Your name is required on the receipt. Add your full name on Profile, then download again.',
      },
      400
    )
  }

  const organization =
    String(payment.billing_organization ?? '').trim() ||
    (typeof body?.organizationName === 'string' && body.organizationName.trim()) ||
    member?.organization_name ||
    ''
  const billingCity = String(payment.billing_city ?? '').trim() || member?.billing_city || ''
  const billingState = String(payment.billing_state ?? '').trim() || member?.billing_state || ''
  const billingAddress =
    String(payment.billing_address ?? '').trim() || member?.billing_address || ''
  const asIndianMobile = (raw: unknown): string => {
    const text = String(raw ?? '').trim()
    if (!text || /^g[a-z0-9]{23}$/.test(text)) return ''
    let digits = text.replace(/\D/g, '')
    if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2)
    return /^[6-9]\d{9}$/.test(digits) ? digits : ''
  }
  const billingMobile =
    asIndianMobile(payment.billing_mobile) ||
    asIndianMobile(member?.billing_mobile) ||
    asIndianMobile(member?.username) ||
    asIndianMobile(user.phone)
  const mobile = asIndianMobile(member?.username) || asIndianMobile(user.phone) || billingMobile
  const organizationEmail = String(member?.work_email ?? '').trim()

  const { data: claim } = await admin
    .from('welcome_kit_claims')
    .select('ec_no')
    .eq('payment_id', payment.id)
    .maybeSingle()
  const employeeId = String(claim?.ec_no ?? '').trim()

  const receiptFields = {
    invoiceNumber,
    memberName,
    mobile: String(mobile),
    organization: String(organization),
    employeeId:
      String(payment.billing_employee_id ?? '').trim() || member?.billing_employee_id || employeeId,
    billingAddress: String(billingAddress),
    billingAddressLine2:
      String(payment.billing_address_line2 ?? '').trim() ||
      String(member?.billing_address_line2 ?? '').trim(),
    billingMobile: String(billingMobile),
    billingCity: String(billingCity),
    billingState: String(billingState),
    billingPincode:
      String(payment.billing_pincode ?? '').trim() || String(member?.billing_pincode ?? '').trim(),
    organizationEmail,
    amountPaise: payment.amount_paise,
    plan: payment.plan,
    paymentId: payment.razorpay_payment_id,
    orderId: payment.razorpay_order_id,
    paidAt: payment.updated_at ?? payment.created_at,
    extras: buildInvoiceExtras(
      readInvoiceConfig((k) => Deno.env.get(k)),
      payment.amount_paise,
      String(billingState)
    ),
  }

  // Record every generation so ops can see when the invoice was issued and re-generated.
  await admin
    .from('kit_payments')
    .update({
      invoice_generated_count: (Number(payment.invoice_generated_count) || 0) + 1,
      invoice_last_generated_at: new Date().toISOString(),
      invoice_mode: receiptFields.extras.title === 'Tax invoice' ? 'tax_invoice' : 'receipt',
      invoice_issued_at: payment.invoice_issued_at ?? new Date().toISOString(),
    })
    .eq('id', payment.id)

  if (format === 'email') {
    return await emailReceipt({ admin, payment, user, member, receiptFields })
  }

  if (format === 'html') {
    return new Response(buildReceiptHtml(receiptFields), {
      headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  return json({
    ok: true,
    docTitle: receiptFields.extras.title,
    supplierLines: receiptFields.extras.supplierLines,
    taxLine: receiptFields.extras.taxLine,
    docNote: receiptFields.extras.note,
    invoiceNumber,
    memberName: receiptFields.memberName,
    mobile: receiptFields.mobile,
    organization: receiptFields.organization,
    employeeId: receiptFields.employeeId || undefined,
    billingAddress: receiptFields.billingAddress,
    billingAddressLine2: receiptFields.billingAddressLine2 || undefined,
    billingMobile: receiptFields.billingMobile,
    billingCity: receiptFields.billingCity,
    billingState: receiptFields.billingState,
    billingPincode: receiptFields.billingPincode || undefined,
    organizationEmail: receiptFields.organizationEmail || undefined,
    plan: receiptFields.plan,
    paymentId: payment.razorpay_payment_id,
    orderId: payment.razorpay_order_id,
    amountPaise: payment.amount_paise,
    paidAt: receiptFields.paidAt,
  })
})
