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
  billingAddressLine2?: string
  billingMobile?: string
  billingCity?: string
  billingState?: string
  billingPincode?: string
  organizationEmail?: string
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
  periodEnd: string | null
  paidAt: string
  invoiceNumber: string | null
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
      'id, amount_paise, plan, period_end, razorpay_payment_id, razorpay_order_id, created_at, updated_at, invoice_number, billing_organization, billing_address, billing_mobile, billing_employee_id, billing_city, billing_state'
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
    periodEnd: data.period_end ?? null,
    paidAt: data.updated_at ?? data.created_at,
    invoiceNumber: data.invoice_number ?? null,
    billingOrganization: data.billing_organization ?? null,
    billingAddress: data.billing_address ?? null,
    billingMobile: data.billing_mobile ?? null,
    billingEmployeeId: data.billing_employee_id ?? null,
    billingCity: data.billing_city ?? null,
    billingState: data.billing_state ?? null,
  }
}

function isLikelyMobileWeb(): boolean {
  if (typeof navigator === 'undefined') {
    return false
  }
  const ua = navigator.userAgent || ''
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) {
    return true
  }
  // iPadOS desktop UA
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
}

async function deliverPdfBytes(bytes: Uint8Array, invoiceNumber: string): Promise<void> {
  const filename = `Praani-${invoiceNumber}.pdf`
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const blob = new Blob([copy.buffer], { type: 'application/pdf' })

  // iOS / Android PWA: <a download> is unreliable — prefer Share sheet.
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], filename, { type: 'application/pdf' })
      const canShare =
        typeof navigator.canShare !== 'function' || navigator.canShare({ files: [file] })
      if (canShare) {
        await navigator.share({
          files: [file],
          title: 'Praani payment receipt',
          text: filename,
        })
        return
      }
    } catch (e) {
      // User cancel should not fall through as failure noise.
      if (e instanceof Error && /AbortError|canceled|cancelled/i.test(e.name + e.message)) {
        return
      }
    }
  }

  const url = URL.createObjectURL(blob)

  // Mobile browsers often ignore download= — open the PDF so Save/Share works.
  if (isLikelyMobileWeb()) {
    const tab = window.open(url, '_blank', 'noopener,noreferrer')
    if (!tab) {
      // Popup blocked: navigate this tab (user can use browser share/save).
      window.location.assign(url)
    } else {
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    }
    return
  }

  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

async function receiptInvokeErrorMessage(
  error: { message?: string } | null,
  data: ReceiptResponse | null
): Promise<string> {
  if (data?.error) {
    return data.error
  }
  const ctx = (error as { context?: Response } | null)?.context
  if (ctx && typeof ctx.json === 'function') {
    try {
      const body = (await ctx.clone().json()) as { error?: string }
      if (body?.error) {
        return body.error
      }
    } catch {
      /* ignore */
    }
  }
  return error?.message ?? 'Could not load receipt'
}

/**
 * Ensure the latest captured payment has an invoice number (allocates via
 * get-payment-receipt if capture path has not written one yet).
 */
export async function ensureLatestInvoiceNumber(
  supabase: SupabaseClient,
  fields?: { memberName?: string; organizationName?: string }
): Promise<CapturedPaymentSummary | null> {
  const existing = await fetchLatestCapturedPayment(supabase)
  if (existing?.invoiceNumber) {
    return existing
  }
  const { data, error } = await supabase.functions.invoke<ReceiptResponse>('get-payment-receipt', {
    body: {
      format: 'json',
      memberName: fields?.memberName,
      organizationName: fields?.organizationName,
    },
  })
  if (error || !data?.ok) {
    return existing
  }
  const refreshed = await fetchLatestCapturedPayment(supabase)
  if (refreshed) {
    return {
      ...refreshed,
      invoiceNumber: refreshed.invoiceNumber || data.invoiceNumber || null,
      razorpayPaymentId: refreshed.razorpayPaymentId || data.paymentId || null,
      amountPaise: refreshed.amountPaise || data.amountPaise || 0,
    }
  }
  if (!data.invoiceNumber) {
    return existing
  }
  return {
    id: existing?.id ?? '',
    razorpayPaymentId: data.paymentId ?? existing?.razorpayPaymentId ?? null,
    razorpayOrderId: data.orderId ?? existing?.razorpayOrderId ?? '',
    amountPaise: data.amountPaise ?? existing?.amountPaise ?? 0,
    plan: data.plan ?? existing?.plan ?? null,
    periodEnd: existing?.periodEnd ?? null,
    paidAt: data.paidAt ?? existing?.paidAt ?? new Date().toISOString(),
    invoiceNumber: data.invoiceNumber,
    billingOrganization: existing?.billingOrganization ?? null,
    billingAddress: existing?.billingAddress ?? null,
    billingMobile: existing?.billingMobile ?? null,
    billingEmployeeId: existing?.billingEmployeeId ?? null,
    billingCity: existing?.billingCity ?? null,
    billingState: existing?.billingState ?? null,
  }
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

  if (error || !data?.ok) {
    throw new Error(await receiptInvokeErrorMessage(error, data))
  }
  if (!data.invoiceNumber || !data.paymentId || !data.orderId || data.amountPaise == null) {
    throw new Error(data.error ?? 'Receipt unavailable')
  }

  const bytes = buildReceiptPdfBytes({
    invoiceNumber: data.invoiceNumber,
    memberName: data.memberName || 'Member',
    mobile: data.mobile || '',
    organization: data.organization || '',
    employeeId: data.employeeId || '',
    billingAddress: data.billingAddress || '',
    billingAddressLine2: data.billingAddressLine2 || '',
    billingMobile: data.billingMobile || '',
    billingCity: data.billingCity || '',
    billingState: data.billingState || '',
    billingPincode: data.billingPincode || '',
    organizationEmail: data.organizationEmail || '',
    amountPaise: data.amountPaise,
    plan: data.plan,
    paymentId: data.paymentId,
    orderId: data.orderId,
    paidAt: data.paidAt || new Date().toISOString(),
  })
  await deliverPdfBytes(bytes, data.invoiceNumber)
}
