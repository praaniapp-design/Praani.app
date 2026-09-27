/** Best-effort ops email when a second payment is captured. Never throws. */
export async function alertDuplicatePayment(details: {
  userId: string | null
  orderId: string
  paymentId: string
}): Promise<void> {
  const opsEmail = Deno.env.get('OPS_CLAIM_EMAIL') ?? ''
  const apiKey = Deno.env.get('RESEND_API_KEY') ?? ''
  if (!opsEmail || !apiKey) {
    console.error('duplicate payment needs refund', details)
    return
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'claims@praani.app',
        to: [opsEmail],
        subject: 'Duplicate Praani payment — refund needed',
        text: `A second payment was captured while a membership was already active.\nuser: ${
          details.userId ?? 'unknown'
        }\norder: ${details.orderId}\npayment: ${
          details.paymentId
        }\nThe membership end date was not extended. duplicate_payment is set on the payment row.`,
      }),
    })
    if (!res.ok) {
      console.error('duplicate payment alert failed', res.status, details.orderId)
    }
  } catch (e) {
    console.error('duplicate payment alert failed', e)
  }
}
