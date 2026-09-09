import { Platform } from 'react-native'
import type { SupabaseClient } from '@supabase/supabase-js'
import { buildReceiptPdfBytes } from './receiptPdf'

type ReceiptResponse = {
  ok?: boolean
  invoiceNumber?: string
  memberName?: string
  mobile?: string
  organization?: string
  employeeId?: string
  billingAddress?: string
  billingMobile?: string
  billingCity?: string
  billingState?: string
  plan?: string | null
  paymentId?: string
  orderId?: string
  amountPaise?: number
  paidAt?: string
  error?: string
}

export type CapturedPaymentSummary = {
  id: string
  razorpayPaymentId: string | null
  razorpayOrderId: string
  amountPaise: number
  plan: string | null
  paidAt: string
  billingOrganization: string | null
  billingAddress: string | null
  billingMobile: string | null
  billingEmployeeId: string | null
  billingCity: string | null
  billingState: string | null
}

export async function fetchLatestCapturedPayment(
  supabase: SupabaseClient
): Promise<CapturedPaymentSummary | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return null
  }
  const nowIso = new Date().toISOString()
  const { data } = await supabase
    .from('kit_payments')
    .select(
      'id, amount_paise, plan, razorpay_payment_id, razorpay_order_id, created_at, updated_at, billing_organization, billing_address, billing_mobile, billing_employee_id, billing_city, billing_state'
    )
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .or(`period_end.is.null,period_end.gte.${nowIso}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!data) {
    return null
  }

  return {
    id: data.id,
    razorpayPaymentId: data.razorpay_payment_id,
    razorpayOrderId: data.razorpay_order_id,
    amountPaise: data.amount_paise,
    plan: data.plan,
    paidAt: data.updated_at ?? data.created_at,
    billingOrganization: data.billing_organization ?? null,
    billingAddress: data.billing_address ?? null,
    billingMobile: data.billing_mobile ?? null,
    billingEmployeeId: data.billing_employee_id ?? null,
    billingCity: data.billing_city ?? null,
    billingState: data.billing_state ?? null,
  }
}

function downloadPdfBytes(bytes: Uint8Array, invoiceNumber: string): void {
  const filename = `Praani-${invoiceNumber}.pdf`
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const blob = new Blob([copy.buffer], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

/** Download membership payment receipt as PDF (web/PWA). */
export async function openPaymentReceipt(
  supabase: SupabaseClient,
  fields?: { memberName?: string; organizationName?: string }
): Promise<void> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    throw new Error('Receipt download is available on web')
  }

  const { data, error } = await supabase.functions.invoke<ReceiptResponse>('get-payment-receipt', {
    body: {
      format: 'json',
      memberName: fields?.memberName,
      organizationName: fields?.organizationName,
    },
  })

  if (error) {
    throw new Error(error.message ?? 'Could not load receipt')
  }
  if (
    !data?.ok ||
    !data.invoiceNumber ||
    !data.paymentId ||
    !data.orderId ||
    data.amountPaise == null
  ) {
    throw new Error(data?.error ?? 'Receipt unavailable')
  }

  const bytes = buildReceiptPdfBytes({
    invoiceNumber: data.invoiceNumber,
    memberName: data.memberName || 'Member',
    mobile: data.mobile || '',
    organization: data.organization || '',
    employeeId: data.employeeId || '',
    billingAddress: data.billingAddress || '',
    billingMobile: data.billingMobile || '',
    billingCity: data.billingCity || '',
    billingState: data.billingState || '',
    amountPaise: data.amountPaise,
    plan: data.plan,
    paymentId: data.paymentId,
    orderId: data.orderId,
    paidAt: data.paidAt || new Date().toISOString(),
  })
  downloadPdfBytes(bytes, data.invoiceNumber)
}
