/** Sends a 6-digit OTP to +91XXXXXXXXXX. Returns true if a provider accepted it. */

export async function sendOtpSms(phone10: string, otp: string): Promise<boolean> {
  const msg91 = Deno.env.get('MSG91_AUTH_KEY') ?? ''
  if (msg91) {
    const url =
      `https://api.msg91.com/api/sendotp.php?authkey=${encodeURIComponent(msg91)}` +
      `&mobile=91${phone10}&otp=${encodeURIComponent(otp)}&otp_length=6`
    const res = await fetch(url)
    return res.ok
  }

  const sid = Deno.env.get('TWILIO_ACCOUNT_SID') ?? ''
  const token = Deno.env.get('TWILIO_AUTH_TOKEN') ?? ''
  const from = Deno.env.get('TWILIO_FROM_NUMBER') ?? ''
  if (sid && token && from) {
    const auth = btoa(`${sid}:${token}`)
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: `+91${phone10}`,
        From: from,
        Body: `Your Praani code is ${otp}. It expires in 5 minutes.`,
      }),
    })
    return res.ok
  }

  return false
}
