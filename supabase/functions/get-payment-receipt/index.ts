/**
 * Printable HTML payment receipt for membership — sequential invoice numbers.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { PRAANI_LOGO_DATA_URI } from '../_shared/praaniLogoDataUri.ts'

const MERCHANT_NAME = Deno.env.get('RECEIPT_MERCHANT_NAME') ?? 'Praani'
const MERCHANT_TAGLINE = Deno.env.get('RECEIPT_MERCHANT_TAGLINE') ?? 'praani.app'

function rupeesFromPaise(paise: number): string {
  return (paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function planLabel(plan: string | null): { name: string; sub: string } {
  if (plan === 'annual_corporate') {
    return {
      name: 'Annual membership',
      sub: 'Corporate plan · 12 months · praani.app',
    }
  }
  if (plan === 'annual_test') {
    return {
      name: 'Annual membership',
      sub: 'Test plan · ₹1 smoke check · praani.app',
    }
  }
  if (plan === 'annual_full') {
    return {
      name: 'Annual membership',
      sub: 'Standard plan · 12 months · praani.app',
    }
  }
  return {
    name: 'Annual membership',
    sub: '12 months · praani.app',
  }
}

function formatMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`
  }
  return raw || '—'
}

function buildReceiptHtml(fields: {
  invoiceNumber: string
  memberName: string
  mobile: string
  organization: string
  billingCity?: string
  billingState?: string
  amountPaise: number
  plan: string | null
  paymentId: string
  orderId: string
  paidAt: string
}): string {
  const paidDate = new Date(fields.paidAt).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const amount = rupeesFromPaise(fields.amountPaise)
  const plan = planLabel(fields.plan)
  const org = fields.organization.trim() || '—'
  const city = (fields.billingCity ?? '').trim()
  const state = (fields.billingState ?? '').trim()
  const place = city && state ? `${city}, ${state}` : city || state

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Praani — ${escapeHtml(fields.invoiceNumber)}</title>
<style>
  :root {
    --ink: #14221C;
    --muted: #5F6F68;
    --soft: #8A9791;
    --forest: #1F4F3F;
    --forest-soft: #E8F0EC;
    --line: #D5DFD9;
    --paper: #FFFCFA;
    --panel: #FFFFFF;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  @page { size: A4; margin: 0; }
  body {
    font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    color: var(--ink);
    background: #E6EBE8;
    -webkit-font-smoothing: antialiased;
    font-variant-numeric: tabular-nums;
  }
  .toolbar {
    position: sticky; top: 0; z-index: 10;
    display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;
    padding: 12px 16px; background: rgba(31,79,63,0.96); color: #fff;
  }
  .toolbar button {
    font: inherit; font-size: 13px; font-weight: 600;
    border: 1px solid rgba(255,255,255,0.4); background: transparent; color: #fff;
    padding: 8px 16px; border-radius: 8px; cursor: pointer;
  }
  .toolbar button.primary { background: #fff; color: var(--forest); border-color: #fff; }
  .page {
    width: 210mm; min-height: 297mm; margin: 0 auto;
    background: var(--paper); padding: 16mm 16mm 18mm; position: relative;
  }
  @media screen {
    .page { margin: 10mm auto; box-shadow: 0 12px 40px rgba(20, 34, 28, 0.12); }
  }
  @media print {
    body { background: white; }
    .toolbar { display: none !important; }
    .page { box-shadow: none; margin: 0; }
  }
  .frame { border: 1px solid var(--line); background: var(--panel); }
  .header {
    display: flex; justify-content: space-between; align-items: stretch;
    border-bottom: 1px solid var(--line);
  }
  .brand-panel {
    padding: 18px 20px; flex: 1; display: flex; align-items: center; gap: 14px;
  }
  .logo {
    width: 48px; height: 48px; border-radius: 12px; overflow: hidden;
    flex-shrink: 0; background: #FFFFFF; border: 1px solid var(--line);
  }
  .logo img { width: 100%; height: 100%; display: block; object-fit: contain; }
  .brand-text h1 {
    font-size: 22px; font-weight: 700; color: var(--forest);
    letter-spacing: -0.02em; line-height: 1.1;
  }
  .brand-text p { margin-top: 3px; font-size: 11px; color: var(--muted); }
  .title-panel {
    width: 210px; background: var(--forest); color: #fff; padding: 18px;
    display: flex; flex-direction: column; justify-content: center; text-align: right;
  }
  .title-panel .label {
    font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase;
    opacity: 0.8; margin-bottom: 6px;
  }
  .title-panel .title {
    font-size: 16px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
  }
  .title-panel .status {
    margin-top: 8px; align-self: flex-end; font-size: 10px; font-weight: 600;
    letter-spacing: 0.08em; text-transform: uppercase;
    border: 1px solid rgba(255,255,255,0.45); padding: 3px 8px;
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
    font-size: 9.5px; font-weight: 700; color: var(--forest);
    text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;
  }
  .box { border: 1px solid var(--line); background: #FAFCFA; }
  .party-box { padding: 14px 16px; margin-bottom: 16px; }
  .party-name { font-size: 15px; font-weight: 700; margin-bottom: 8px; }
  .party-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; }
  .party-row { font-size: 12px; line-height: 1.45; }
  .party-row span { color: var(--muted); display: inline-block; min-width: 88px; }
  .items { width: 100%; border-collapse: collapse; border: 1px solid var(--line); }
  .items thead th {
    background: var(--forest-soft); color: var(--forest); font-size: 9.5px; font-weight: 700;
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
    background: var(--forest); color: #fff; padding: 14px 16px; align-items: baseline;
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
    .header { flex-direction: column; }
  }
</style>
</head>
<body>
<div class="toolbar">
  <button type="button" class="primary" onclick="window.print()">Print / Save PDF</button>
</div>
<div class="page">
  <div class="frame">
    <div class="header">
      <div class="brand-panel">
        <div class="logo"><img src="${PRAANI_LOGO_DATA_URI}" alt="Praani" width="48" height="48" /></div>
        <div class="brand-text">
          <h1>${escapeHtml(MERCHANT_NAME)}</h1>
          <p>${escapeHtml(MERCHANT_TAGLINE)}</p>
        </div>
      </div>
      <div class="title-panel">
        <div class="label">Document</div>
        <div class="title">Payment Receipt</div>
        <div class="status">Paid</div>
      </div>
    </div>

    <div class="meta-strip">
      <div class="meta-cell">
        <span class="k">Receipt No.</span>
        <span class="v">${escapeHtml(fields.invoiceNumber)}</span>
      </div>
      <div class="meta-cell">
        <span class="k">Date</span>
        <span class="v">${escapeHtml(paidDate)}</span>
      </div>
      <div class="meta-cell">
        <span class="k">Mode</span>
        <span class="v">Online · Razorpay</span>
      </div>
    </div>

    <div class="body">
      <div class="section-label">Received from</div>
      <div class="box party-box">
        <div class="party-name">${escapeHtml(fields.memberName)}</div>
        <div class="party-grid">
          <div class="party-row"><span>Mobile</span> ${escapeHtml(
            formatMobile(fields.mobile)
          )}</div>
          <div class="party-row"><span>Organization</span> ${escapeHtml(org)}</div>
          ${place ? `<div class="party-row"><span>Place</span> ${escapeHtml(place)}</div>` : ''}
        </div>
      </div>

      <div class="section-label">Particulars</div>
      <table class="items">
        <thead>
          <tr>
            <th>Description</th>
            <th class="r" style="width:28%">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <div class="item-name">${escapeHtml(plan.name)}</div>
              <span class="item-sub">${escapeHtml(plan.sub)}</span>
            </td>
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
            <span class="k">Subtotal</span>
            <span class="v">₹${escapeHtml(amount)}</span>
          </div>
          <div class="amount-row grand">
            <span class="k">Amount paid</span>
            <span class="v">₹${escapeHtml(amount)}</span>
          </div>
        </div>
      </div>

      <div class="notes">
        <div class="section-label">Note</div>
        <p>Computer-generated receipt. No signature required.</p>
        <p>This receipt confirms a completed payment for a Praani Annual Membership. The amount stated above is the complete and final amount paid.</p>
      </div>
    </div>

    <div class="footer">
      <div>Retain for your records.</div>
      <div>Praani · praani.app</div>
    </div>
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
      'id, amount_paise, plan, razorpay_payment_id, razorpay_order_id, created_at, updated_at, invoice_number, billing_organization, billing_city, billing_state'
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
    .select('username, full_name, organization_name, work_email, billing_city, billing_state')
    .eq('user_id', user.id)
    .maybeSingle()

  const body = await req.json().catch(() => ({}))
  const format = String(body?.format ?? 'json')

  const memberName =
    (typeof body?.memberName === 'string' && body.memberName.trim()) ||
    member?.full_name ||
    user.user_metadata?.full_name ||
    'Member'
  const organization =
    String(payment.billing_organization ?? '').trim() ||
    (typeof body?.organizationName === 'string' && body.organizationName.trim()) ||
    member?.organization_name ||
    ''
  const billingCity = String(payment.billing_city ?? '').trim() || member?.billing_city || ''
  const billingState = String(payment.billing_state ?? '').trim() || member?.billing_state || ''
  const mobile = member?.username || user.phone || ''

  const receiptFields = {
    invoiceNumber,
    memberName: String(memberName),
    mobile: String(mobile),
    organization: String(organization),
    billingCity: String(billingCity),
    billingState: String(billingState),
    amountPaise: payment.amount_paise,
    plan: payment.plan,
    paymentId: payment.razorpay_payment_id,
    orderId: payment.razorpay_order_id,
    paidAt: payment.updated_at ?? payment.created_at,
  }

  if (format === 'html') {
    return new Response(buildReceiptHtml(receiptFields), {
      headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  return json({
    ok: true,
    invoiceNumber,
    memberName: receiptFields.memberName,
    mobile: receiptFields.mobile,
    organization: receiptFields.organization,
    billingCity: receiptFields.billingCity,
    billingState: receiptFields.billingState,
    plan: receiptFields.plan,
    paymentId: payment.razorpay_payment_id,
    orderId: payment.razorpay_order_id,
    amountPaise: payment.amount_paise,
    paidAt: receiptFields.paidAt,
  })
})
