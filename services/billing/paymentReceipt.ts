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
  docTitle?: string
  supplierLines?: string[]
  taxLine?: string | null
  docNote?: string
  sentTo?: string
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

const PLACEHOLDER_NAMES = new Set(['member', 'guest', 'user', 'test', 'preview member'])

/** Receipt name must be a real person name — never a placeholder. */
export function resolveReceiptMemberName(
  ...candidates: Array<string | null | undefined>
): string | null {
  for (const raw of candidates) {
    const name = String(raw ?? '')
      .trim()
      .replace(/\s+/g, ' ')
    if (name.length < 2) {
      continue
    }
    if (PLACEHOLDER_NAMES.has(name.toLowerCase())) {
      continue
    }
    return name
  }
  return null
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
    .gt('period_end', nowIso)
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

function isIosWeb(): boolean {
  if (typeof navigator === 'undefined') {
    return false
  }
  const ua = navigator.userAgent || ''
  if (/iPad|iPhone|iPod/i.test(ua)) {
    return true
  }
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
}

type SaveFilePickerWindow = Window & {
  showSaveFilePicker?: (options: {
    suggestedName?: string
    types?: Array<{ description: string; accept: Record<string, string[]> }>
  }) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob) => Promise<void>
      close: () => Promise<void>
    }>
  }>
}

/**
 * Save the PDF onto the device.
 * Prefer a real download / save dialog; fall back to iOS Share → Save to Files.
 */
async function deliverPdfBytes(bytes: Uint8Array, invoiceNumber: string): Promise<void> {
  const filename = `Praani-${invoiceNumber.replace(/[^A-Za-z0-9-]+/g, '-')}.pdf`
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const blob = new Blob([copy.buffer], { type: 'application/pdf' })

  // Chrome / Edge: native save picker when available.
  const w = window as SaveFilePickerWindow
  if (typeof w.showSaveFilePicker === 'function') {
    try {
      const handle = await w.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: 'PDF', accept: { 'application/pdf': ['.pdf'] } }],
      })
      const writable = await handle.createWritable()
      await writable.write(blob)
      await writable.close()
      return
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') {
        return
      }
      // Fall through to <a download> / share.
    }
  }

  const url = URL.createObjectURL(blob)

  // Android Chrome + desktop: <a download> saves into Downloads.
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()

  // iOS ignores download= — offer Share so the user can Save to Files / Files app.
  if (isIosWeb() && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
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
        setTimeout(() => URL.revokeObjectURL(url), 30_000)
        return
      }
    } catch (e) {
      if (e instanceof Error && /AbortError|canceled|cancelled/i.test(e.name + e.message)) {
        setTimeout(() => URL.revokeObjectURL(url), 30_000)
        return
      }
    }
  }

  // Android already got the download click; keep the blob URL alive briefly.
  setTimeout(() => URL.revokeObjectURL(url), isLikelyMobileWeb() ? 60_000 : 30_000)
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
  const memberName = resolveReceiptMemberName(fields?.memberName)
  const { data, error } = await supabase.functions.invoke<ReceiptResponse>('get-payment-receipt', {
    body: {
      format: 'json',
      memberName: memberName ?? undefined,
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
  fields?: { memberName?: string; organizationName?: string; confirmBillingName?: boolean }
): Promise<void> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    throw new Error('Receipt download is available on web')
  }

  const requestedName = resolveReceiptMemberName(fields?.memberName)

  const { data, error } = await supabase.functions.invoke<ReceiptResponse>('get-payment-receipt', {
    body: {
      format: 'json',
      memberName: requestedName ?? undefined,
      organizationName: fields?.organizationName,
      confirmBillingName: fields?.confirmBillingName === true ? true : undefined,
    },
  })

  if (error || !data?.ok) {
    throw new Error(await receiptInvokeErrorMessage(error, data))
  }
  if (!data.invoiceNumber || !data.paymentId || !data.orderId || data.amountPaise == null) {
    throw new Error(data.error ?? 'Receipt unavailable')
  }

  const memberName = resolveReceiptMemberName(data.memberName, requestedName)
  if (!memberName) {
    throw new Error('Add your full name on Profile before downloading the receipt.')
  }

  const bytes = buildReceiptPdfBytes({
    invoiceNumber: data.invoiceNumber,
    memberName,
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
    docTitle: data.docTitle,
    supplierLines: data.supplierLines,
    taxLine: data.taxLine,
    docNote: data.docNote,
  })
  await deliverPdfBytes(bytes, data.invoiceNumber)
}

/** Email the receipt to the address already on the member's account. Returns a masked address. */
export async function emailPaymentReceipt(
  supabase: SupabaseClient,
  fields?: { memberName?: string; organizationName?: string }
): Promise<string> {
  const memberName = resolveReceiptMemberName(fields?.memberName)
  const { data, error } = await supabase.functions.invoke<ReceiptResponse>('get-payment-receipt', {
    body: {
      format: 'email',
      memberName: memberName ?? undefined,
      organizationName: fields?.organizationName,
    },
  })
  if (error || !data?.ok) {
    throw new Error(await receiptInvokeErrorMessage(error, data))
  }
  if (!data.sentTo) {
    // An older backend answers with the receipt itself and sends nothing.
    throw new Error('Email delivery is not available yet. Download the receipt instead.')
  }
  return data.sentTo
}

export type BillingNameState = { confirmed: boolean; name: string | null; suggested: string | null }

/** Has the member confirmed the name on their receipt? Plus a suggestion (claim → profile → Google). */
export async function fetchBillingName(supabase: SupabaseClient): Promise<BillingNameState> {
  const { data, error } = await supabase.functions.invoke<{
    ok?: boolean
    confirmed?: boolean
    name?: string | null
    suggested?: string | null
  }>('get-payment-receipt', { body: { action: 'billing-name' } })
  if (error || !data?.ok) {
    return { confirmed: false, name: null, suggested: null }
  }
  return {
    confirmed: Boolean(data.confirmed),
    name: data.name ?? null,
    suggested: data.suggested ?? null,
  }
}

export async function saveBillingName(supabase: SupabaseClient, name: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke<{ ok?: boolean; error?: string }>(
    'get-payment-receipt',
    { body: { action: 'save-billing-name', memberName: name } }
  )
  if (error || !data?.ok) {
    throw new Error(await receiptInvokeErrorMessage(error, data as never))
  }
}
