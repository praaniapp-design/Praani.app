/**
 * Returns a printable HTML payment receipt for the user's latest captured membership payment.
 * Non-GST receipt for reimbursement claims.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'

const MERCHANT_NAME = Deno.env.get('RECEIPT_MERCHANT_NAME') ?? 'Praani Wellness'
const MERCHANT_ADDRESS =
  Deno.env.get('RECEIPT_MERCHANT_ADDRESS') ?? 'Praani · praani.app · Membership services (non-GST)'

function rupeesFromPaise(paise: number): string {
  return (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 0 })
}

function planLabel(plan: string | null): string {
  if (plan === 'annual_corporate') {
    return 'Yearly membership (corporate)'
  }
  if (plan === 'annual_full') {
    return 'Yearly membership'
  }
  return 'Yearly membership'
}

function buildReceiptHtml(fields: {
  memberName: string
  organization: string
  amountPaise: number
  plan: string | null
  paymentId: string
  orderId: string
  paidAt: string
}): string {
  const paidDate = new Date(fields.paidAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const amount = rupeesFromPaise(fields.amountPaise)

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Praani payment receipt</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 520px; margin: 40px auto; padding: 24px; color: #1A2B25; }
    h1 { font-size: 22px; margin: 0 0 4px; color: #2E5E4E; }
    .muted { color: #6B7D75; font-size: 14px; margin-bottom: 24px; }
    table { width: 100%; border-collapse: collapse; font-size: 15px; }
    td { padding: 10px 0; border-bottom: 1px solid #E8EDE9; vertical-align: top; }
    td:first-child { color: #6B7D75; width: 42%; }
    .total { font-weight: 700; font-size: 18px; }
    .note { margin-top: 24px; font-size: 13px; color: #6B7D75; line-height: 1.5; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <h1>${MERCHANT_NAME}</h1>
  <p class="muted">${MERCHANT_ADDRESS}</p>
  <p><strong>Payment receipt</strong> (non-GST)</p>
  <table>
    <tr><td>Member</td><td>${escapeHtml(fields.memberName)}</td></tr>
    <tr><td>Organization</td><td>${escapeHtml(fields.organization || '—')}</td></tr>
    <tr><td>Description</td><td>${escapeHtml(planLabel(fields.plan))}</td></tr>
    <tr><td>Paid on</td><td>${escapeHtml(paidDate)} IST</td></tr>
    <tr><td>Payment ID</td><td>${escapeHtml(fields.paymentId)}</td></tr>
    <tr><td>Order ID</td><td>${escapeHtml(fields.orderId)}</td></tr>
    <tr><td class="total">Amount paid</td><td class="total">₹${escapeHtml(amount)}</td></tr>
  </table>
  <p class="note">This receipt is for wellness membership reimbursement. Retain for your records. For support, contact via praani.app.</p>
  <script>window.onload = function() { window.print(); }</script>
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
      'id, amount_paise, plan, razorpay_payment_id, razorpay_order_id, created_at, updated_at'
    )
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!payment?.razorpay_payment_id) {
    return json({ error: 'No captured payment found' }, 404)
  }

  const { data: member } = await admin
    .from('member_accounts')
    .select('username, work_email')
    .eq('user_id', user.id)
    .maybeSingle()

  const body = await req.json().catch(() => ({}))
  const format = String(body?.format ?? 'json')

  const memberName =
    (typeof body?.memberName === 'string' && body.memberName.trim()) ||
    user.user_metadata?.full_name ||
    member?.username ||
    'Member'
  const organization =
    (typeof body?.organizationName === 'string' && body.organizationName.trim()) || ''

  const receiptFields = {
    memberName: String(memberName),
    organization: String(organization),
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
    html: buildReceiptHtml(receiptFields),
    paymentId: payment.razorpay_payment_id,
    orderId: payment.razorpay_order_id,
    amountPaise: payment.amount_paise,
    paidAt: receiptFields.paidAt,
  })
})
