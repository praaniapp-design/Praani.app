import { Platform } from 'react-native'
import type { SupabaseClient } from '@supabase/supabase-js'

type ReceiptResponse = {
  ok?: boolean
  html?: string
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
      'id, amount_paise, plan, razorpay_payment_id, razorpay_order_id, created_at, updated_at'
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
  }
}

/** Open a printable payment receipt in a new browser tab (web/PWA only). */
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
  if (!data?.html) {
    throw new Error(data?.error ?? 'Receipt unavailable')
  }

  const url = `data:text/html;charset=utf-8,${encodeURIComponent(data.html)}`
  const tab = window.open(url, '_blank', 'noopener,noreferrer')
  if (!tab) {
    throw new Error('Allow pop-ups to open your receipt, then try again.')
  }
}
