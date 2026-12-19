/**
 * Org/work email verification for Welcome Kit claim.
 * Does NOT change Supabase Auth login email ({mobile}@members.local).
 * Does NOT touch mobile MSG91 OTP (onboarding / signup).
 *
 * Actions:
 *   status (auth)
 *   send-otp / resend-otp (auth) — MSG91 email OTP for claim
 *   verify-otp (auth) — MSG91 email OTP for claim
 *   send / confirm — legacy magic-link (kept; claim UI no longer uses send)
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { PRAANI_LOGO_DATA_URI } from '../_shared/praaniLogoDataUri.ts'
import {
  isValidOrganizationEmail,
  normalizeOrganizationEmail,
} from '../_shared/organizationEmail.ts'
import { msg91ClaimEmailVerifyAccessToken } from '../_shared/msg91ClaimEmailOtp.ts'

const TOKEN_TTL_MS = 60 * 60 * 1000 // 1 hour (magic link)
const OTP_REQ_TTL_MS = 15 * 60 * 1000 // MSG91 OTP window

// In-memory rate limits (per isolate) — claim email OTP only
const otpBuckets = new Map<string, { count: number; resetAt: number }>()

function checkOtpRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const row = otpBuckets.get(key)
  if (!row || row.resetAt <= now) {
    otpBuckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (row.count >= limit) return false
  row.count += 1
  return true
}

function clientIp(req: Request): string {
  return (
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  )
}

function maskEmail(email: string): string {
  const e = normalizeOrganizationEmail(email)
  const at = e.indexOf('@')
  if (at < 1) return '***'
  const local = e.slice(0, at)
  const domain = e.slice(at + 1)
  const head = local.slice(0, 1) || '*'
  return `${head}***@${domain}`
}

async function assertClaimEligible(
  // deno-lint-ignore no-explicit-any
  admin: ReturnType<typeof createClient<any>>,
  userId: string
): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  const nowIso = new Date().toISOString()
  const { data: payment } = await admin
    .from('kit_payments')
    .select('id, status, period_end, plan')
    .eq('user_id', userId)
    .eq('status', 'captured')
    .eq('plan', 'annual_corporate')
    .gt('period_end', nowIso)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!payment) {
    const { data: otherActive } = await admin
      .from('kit_payments')
      .select('id, plan')
      .eq('user_id', userId)
      .eq('status', 'captured')
      .gt('period_end', nowIso)
      .limit(1)
      .maybeSingle()
    if (otherActive) {
      return {
        ok: false,
        error: 'Welcome Kit is included with Corporate membership only.',
        status: 403,
      }
    }
    return { ok: false, error: 'Active membership required to verify email.', status: 402 }
  }

  const { data: existing } = await admin
    .from('welcome_kit_claims')
    .select('id')
    .eq('payment_id', payment.id)
    .maybeSingle()
  if (existing) {
    return { ok: false, error: 'Welcome Kit already claimed for this membership.', status: 409 }
  }

  return { ok: true }
}

function clean(value: unknown, max = 200): string {
  return String(value ?? '')
    .trim()
    .slice(0, max)
}

function randomToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

async function sha256Hex(raw: string): Promise<string> {
  const data = new TextEncoder().encode(raw)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

function siteBaseUrl(): string {
  return (
    Deno.env.get('PUBLIC_SITE_URL') ??
    Deno.env.get('EXPO_PUBLIC_SITE_URL') ??
    'https://praani.app'
  )
    .trim()
    .replace(/\/$/, '')
}

/** Public URL of this function, used as the link target in the email. */
function functionUrl(req: Request): string {
  const url = new URL(req.url)
  return `${url.origin}${url.pathname}`
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Branded standalone page. The verification link is opened in a mail client's
 * browser where the app bundle may be stale or absent, so these pages must be
 * fully self-contained and never depend on the SPA.
 */
function page(title: string, bodyHtml: string, status = 200): Response {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta name="robots" content="noindex,nofollow"/>
<title>${escapeHtml(title)} - Praani</title>
<style>
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:#F4F6F5;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif;color:#14221C}
.wrap{max-width:480px;margin:0 auto;padding:32px 20px 48px}
.card{background:#fff;border:1px solid #E3E7E5;border-radius:16px;padding:28px 24px;box-shadow:0 1px 3px rgba(20,34,28,.06)}
.brand{font-size:20px;font-weight:700;color:#2E5E4E;letter-spacing:-.2px;margin:0 0 24px;display:flex;align-items:center;gap:10px}
.brand img{width:36px;height:36px;border-radius:9px;display:block}
h1{font-size:19px;line-height:1.35;margin:0 0 10px}
p{font-size:15px;line-height:1.55;color:#4B5A54;margin:0 0 14px}
.email{font-weight:600;color:#14221C;word-break:break-all}
button,.btn{display:block;width:100%;padding:14px 18px;border:0;border-radius:12px;background:#1F4F3F;color:#fff;font-size:16px;font-weight:600;text-align:center;text-decoration:none;cursor:pointer;font-family:inherit}
button:active,.btn:active{background:#183D31}
.muted{font-size:13px;color:#7A8A83;margin:18px 0 0}
.bad{color:#8C2F26}
form{margin:22px 0 0}
</style></head>
<body><div class="wrap"><div class="card">
<p class="brand"><img src="${PRAANI_LOGO_DATA_URI}" alt="" width="36" height="36" />Praani</p>
${bodyHtml}
</div></div></body></html>`
  return new Response(html, {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      // Mail-client browsers should not keep this token page in history.
      'Referrer-Policy': 'no-referrer',
    },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const admin = createClient(supabaseUrl, serviceKey)

  const url = new URL(req.url)
  const contentType = req.headers.get('Content-Type') ?? ''
  // The confirm page posts a plain HTML form, so both encodings are accepted.
  const isFormPost = contentType.includes('application/x-www-form-urlencoded')
  let body: Record<string, unknown> = {}
  if (req.method === 'POST') {
    if (isFormPost) {
      const form = await req.formData().catch(() => null)
      body = form ? Object.fromEntries(Array.from(form.entries())) : {}
    } else {
      body = (await req.json().catch(() => ({}))) as Record<string, unknown>
    }
  }

  const action =
    clean(body?.action || url.searchParams.get('action') || '', 32) ||
    (url.searchParams.get('token') || body?.token ? 'confirm' : '')

  // --- confirm (public) ---
  if (action === 'confirm') {
    const token = clean(body?.token || url.searchParams.get('token') || '', 128)
    // A browser hitting the link directly gets HTML; the app gets JSON.
    const accept = req.headers.get('Accept') ?? ''
    const wantsHtml = req.method === 'GET' || isFormPost || accept.includes('text/html')

    const invalid = (msg: string) =>
      wantsHtml
        ? page(
            'Link expired',
            `<h1>This link is no longer valid</h1>
<p class="bad">${escapeHtml(msg)}</p>
<p>Verification links expire one hour after they are sent. Open Praani and request a new one.</p>
<a class="btn" href="${siteBaseUrl()}/membership/headphones">Open Praani</a>`,
            400
          )
        : json({ error: msg }, 400)

    if (!token || token.length < 16) {
      return invalid('Invalid or expired link.')
    }
    const tokenHash = await sha256Hex(token)
    const nowIso = new Date().toISOString()

    const { data: row } = await admin
      .from('org_email_verify_tokens')
      .select('id, user_id, email, expires_at, used_at')
      .eq('token_hash', tokenHash)
      .maybeSingle()

    if (!row || row.used_at || row.expires_at <= nowIso) {
      return invalid('Invalid or expired link.')
    }

    const email = normalizeOrganizationEmail(row.email)

    // A GET must never consume the token. Corporate mail security (Outlook
    // Safe Links and similar scanners) fetches every link in an inbound
    // message, which would silently burn a one-time token before the member
    // ever clicks. So GET only renders a confirmation button, and the token
    // is spent by the resulting POST.
    if (req.method === 'GET') {
      return page(
        'Confirm your email',
        `<h1>Confirm your work email</h1>
<p>Tap below to confirm <span class="email">${escapeHtml(
          email
        )}</span> as your work email for Praani.</p>
<form method="POST" action="${escapeHtml(functionUrl(req))}">
<input type="hidden" name="token" value="${escapeHtml(token)}"/>
<input type="hidden" name="action" value="confirm"/>
<button type="submit">Confirm my email</button>
</form>
<p class="muted">This link expires one hour after it was sent. If you did not request this, you can ignore this message.</p>`
      )
    }

    await admin.from('org_email_verify_tokens').update({ used_at: nowIso }).eq('id', row.id)

    await admin
      .from('member_accounts')
      .update({
        work_email: email,
        work_email_pending: null,
        work_email_verified_at: nowIso,
        updated_at: nowIso,
      })
      .eq('user_id', row.user_id)

    if (wantsHtml) {
      return page(
        'Email verified',
        `<h1>Work email verified</h1>
<p><span class="email">${escapeHtml(
          email
        )}</span> is confirmed. You can now claim your headphones in the Praani app.</p>
<a class="btn" href="${siteBaseUrl()}/membership/headphones">Continue to shipping</a>
<p class="muted">Already have Praani open on another tab? Refresh it to see the change.</p>`
      )
    }

    return json({ ok: true, verified: true, email })
  }

  // --- auth required for send / status ---
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return json({ error: 'Unauthorized' }, 401)

  const supabase = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr || !user) return json({ error: 'Unauthorized' }, 401)

  if (action === 'status') {
    const { data: member } = await admin
      .from('member_accounts')
      .select('work_email, work_email_verified_at, work_email_pending')
      .eq('user_id', user.id)
      .maybeSingle()

    const email = member?.work_email ? normalizeOrganizationEmail(member.work_email) : null
    const verifiedAt = member?.work_email_verified_at ?? null
    const pendingEmail = member?.work_email_pending
      ? normalizeOrganizationEmail(member.work_email_pending)
      : null
    return json({
      ok: true,
      email,
      pendingEmail,
      verified: Boolean(verifiedAt && email),
      verifiedAt,
      maskedPendingEmail: pendingEmail ? maskEmail(pendingEmail) : null,
      maskedEmail: email ? maskEmail(email) : null,
    })
  }

  // ─── MSG91 email OTP (Welcome Kit claim) ─────────────────────────────────
  // Send/verify of the OTP digits happen in the browser claim-email widget
  // (same as MSG91 demo). Server only prepares the session and binds the JWT.
  if (action === 'send-otp' || action === 'resend-otp') {
    const email = normalizeOrganizationEmail(clean(body?.email, 160))
    if (!isValidOrganizationEmail(email)) {
      return json({ error: 'Use your organization email address.' }, 400)
    }

    const ip = clientIp(req)
    const isResend = action === 'resend-otp'
    if (!checkOtpRateLimit(`claim-otp-send:${user.id}`, isResend ? 4 : 5, 15 * 60 * 1000)) {
      console.warn('verify-org-email: rate-limit send', { userId: user.id, action })
      return json({ error: 'Too many attempts. Try again in a few minutes.' }, 429)
    }
    if (!checkOtpRateLimit(`claim-otp-send-ip:${ip}`, 20, 15 * 60 * 1000)) {
      console.warn('verify-org-email: rate-limit send-ip', { action })
      return json({ error: 'Too many attempts. Try again in a few minutes.' }, 429)
    }
    if (!checkOtpRateLimit(`claim-otp-email:${email}`, 8, 15 * 60 * 1000)) {
      console.warn('verify-org-email: rate-limit send-email', { action })
      return json({ error: 'Too many attempts for this email. Try again later.' }, 429)
    }

    const eligible = await assertClaimEligible(admin, user.id)
    if (!eligible.ok) {
      return json({ error: eligible.error }, eligible.status)
    }

    const nowIso = new Date().toISOString()
    // Park pending so verify-otp can bind this email to this user only.
    // Do not clear work_email_verified_at here — that would strip a prior verify
    // if MSG91 client send fails after this prepare.
    await admin
      .from('member_accounts')
      .update({
        work_email_pending: email,
        updated_at: nowIso,
      })
      .eq('user_id', user.id)

    console.log('verify-org-email: OTP prepare ok (client widget sends)', {
      action,
      userId: user.id,
      domain: email.split('@')[1] ?? '',
    })

    return json({
      ok: true,
      sent: true,
      prepared: true,
      email,
      maskedEmail: maskEmail(email),
      expiresInSec: Math.floor(OTP_REQ_TTL_MS / 1000),
      resendAfterSec: 30,
    })
  }

  if (action === 'verify-otp') {
    const email = normalizeOrganizationEmail(clean(body?.email, 160))
    const accessToken = clean(body?.accessToken, 4096)
    if (!isValidOrganizationEmail(email)) {
      return json({ error: 'Use your organization email address.' }, 400)
    }
    if (!accessToken || accessToken.split('.').length !== 3) {
      return json({ error: 'Enter the 4-digit verification code and tap Verify.' }, 400)
    }

    const ip = clientIp(req)
    if (!checkOtpRateLimit(`claim-otp-verify:${user.id}`, 12, 15 * 60 * 1000)) {
      console.warn('verify-org-email: rate-limit verify', { userId: user.id })
      return json({ error: 'Too many attempts. Request a new code.' }, 429)
    }
    if (!checkOtpRateLimit(`claim-otp-verify-ip:${ip}`, 40, 15 * 60 * 1000)) {
      return json({ error: 'Too many attempts. Try again later.' }, 429)
    }

    const eligible = await assertClaimEligible(admin, user.id)
    if (!eligible.ok) {
      return json({ error: eligible.error }, eligible.status)
    }

    const { data: member } = await admin
      .from('member_accounts')
      .select('work_email, work_email_verified_at, work_email_pending')
      .eq('user_id', user.id)
      .maybeSingle()

    // Idempotent: already verified for this email
    if (
      member?.work_email_verified_at &&
      member?.work_email &&
      normalizeOrganizationEmail(member.work_email) === email
    ) {
      return json({
        ok: true,
        verified: true,
        email,
        maskedEmail: maskEmail(email),
      })
    }

    const pending = member?.work_email_pending
      ? normalizeOrganizationEmail(member.work_email_pending)
      : ''
    if (!pending) {
      return json({ error: 'Send a verification code first.' }, 400)
    }
    if (pending !== email) {
      return json(
        { error: 'Email changed. Send a new code to the address you want to verify.' },
        400
      )
    }

    // Bind JWT from claim-email widget to this user + pending email
    const accessCheck = await msg91ClaimEmailVerifyAccessToken(accessToken, email)
    if (!accessCheck.ok) {
      console.warn('verify-org-email: access-token bind failure', { userId: user.id })
      return json(
        { error: accessCheck.error ?? 'Could not confirm email verification.' },
        accessCheck.status && accessCheck.status >= 400 ? accessCheck.status : 401
      )
    }

    const nowIso = new Date().toISOString()
    await admin
      .from('member_accounts')
      .update({
        work_email: email,
        work_email_pending: null,
        work_email_verified_at: nowIso,
        updated_at: nowIso,
      })
      .eq('user_id', user.id)

    console.log('verify-org-email: OTP verification success', {
      userId: user.id,
      domain: email.split('@')[1] ?? '',
    })

    return json({
      ok: true,
      verified: true,
      email,
      maskedEmail: maskEmail(email),
    })
  }

  if (action === 'send') {
    const email = normalizeOrganizationEmail(clean(body?.email, 160))
    if (!isValidOrganizationEmail(email)) {
      return json({ error: 'Use your organization email address.' }, 400)
    }

    const resendKey = Deno.env.get('RESEND_API_KEY') ?? ''
    if (!resendKey) {
      console.error('verify-org-email: RESEND_API_KEY missing')
      return json(
        {
          error:
            'We could not send the confirmation email right now. Try again shortly or contact support@praani.app.',
        },
        503
      )
    }

    const nowIso = new Date().toISOString()
    // Invalidate previous unused tokens for this user
    await admin
      .from('org_email_verify_tokens')
      .update({ used_at: nowIso })
      .eq('user_id', user.id)
      .is('used_at', null)

    const token = randomToken()
    const tokenHash = await sha256Hex(token)
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MS).toISOString()

    const { error: insertErr } = await admin.from('org_email_verify_tokens').insert({
      user_id: user.id,
      email,
      token_hash: tokenHash,
      expires_at: expiresAt,
    })
    if (insertErr) {
      console.error('verify-org-email: token insert failed', insertErr.message)
      return json({ error: 'Could not send confirmation. Try again.' }, 500)
    }

    // The member row is deliberately NOT touched yet. Recording the pending
    // email clears any prior verification, so doing it before a send that
    // fails would strip a member of an already-verified email and block their
    // claim. Mutate only once the email is actually accepted for delivery.

    // Point at this function, not the SPA. The function renders its own page,
    // so the link survives a stale web bundle, an uninstalled app, or being
    // opened on a desktop that has never seen Praani.
    const confirmUrl = `${functionUrl(req)}?token=${encodeURIComponent(token)}`
    const from = Deno.env.get('RESEND_FROM') ?? 'Praani <claims@praani.app>'
    // Opt-in only: praani.app has no MX yet, so defaulting to an address that
    // bounces would be worse than sending no Reply-To at all.
    const replyTo = Deno.env.get('RESEND_REPLY_TO')?.trim() || ''

    const textBody = [
      'Confirm your work email',
      '',
      `You asked to confirm ${email} as your work email for Praani.`,
      '',
      'Open this link to confirm (expires in 1 hour):',
      confirmUrl,
      '',
      'If you did not request this, you can ignore this email.',
      '',
      '--',
      'Praani',
      siteBaseUrl(),
    ].join('\n')

    // Table layout and inline styles: this has to survive Outlook, which is
    // where corporate recipients read it. A single bare anchor on a near-empty
    // page is also a spam-filter signal, hence the real structure.
    const htmlBody = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#F4F6F5;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Confirm ${escapeHtml(
      email
    )} as your Praani work email.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F6F5;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;background:#ffffff;border:1px solid #E3E7E5;border-radius:16px;">
<tr><td style="padding:28px 26px 8px;font:700 20px -apple-system,'Segoe UI',Roboto,sans-serif;color:#2E5E4E;">
<img src="${siteBaseUrl()}/icons/apple-touch-icon.png" width="36" height="36" alt="" style="vertical-align:middle;border-radius:9px;margin-right:10px;" />Praani
</td></tr>
<tr><td style="padding:0 26px;font:600 18px -apple-system,'Segoe UI',Roboto,sans-serif;color:#14221C;">Confirm your work email</td></tr>
<tr><td style="padding:10px 26px 0;font:400 15px/1.55 -apple-system,'Segoe UI',Roboto,sans-serif;color:#4B5A54;">
You asked to confirm <strong style="color:#14221C;">${escapeHtml(
      email
    )}</strong> as your work email for Praani.
</td></tr>
<tr><td style="padding:22px 26px 0;">
<a href="${confirmUrl}" style="display:block;padding:14px 18px;background:#1F4F3F;color:#ffffff;border-radius:12px;font:600 16px -apple-system,'Segoe UI',Roboto,sans-serif;text-align:center;text-decoration:none;">Confirm my email</a>
</td></tr>
<tr><td style="padding:18px 26px 0;font:400 13px/1.5 -apple-system,'Segoe UI',Roboto,sans-serif;color:#7A8A83;">
If the button does not work, copy this address into your browser:<br/>
<span style="color:#1F4F3F;word-break:break-all;">${escapeHtml(confirmUrl)}</span>
</td></tr>
<tr><td style="padding:16px 26px 28px;font:400 13px/1.5 -apple-system,'Segoe UI',Roboto,sans-serif;color:#7A8A83;border-top:1px solid #EDF0EF;margin-top:8px;">
This link expires one hour after it was sent. If you did not request it, you can ignore this email.
</td></tr>
</table>
<div style="max-width:480px;padding:16px 26px;font:400 12px/1.5 -apple-system,'Segoe UI',Roboto,sans-serif;color:#96A39D;text-align:center;">
Praani &middot; <a href="${siteBaseUrl()}" style="color:#96A39D;">${escapeHtml(
      siteBaseUrl().replace(/^https?:\/\//, '')
    )}</a><br/>
You received this because someone entered this address in the Praani app.
</div>
</td></tr></table></body></html>`

    const sendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        ...(replyTo ? { reply_to: replyTo } : {}),
        // Plain wording: no "claim", "free", or product names, which score
        // badly in corporate spam filters for a first-contact domain.
        subject: 'Confirm your work email for Praani',
        text: textBody,
        html: htmlBody,
      }),
    })

    if (!sendRes.ok) {
      const errText = await sendRes.text().catch(() => '')
      let providerMessage = ''
      try {
        providerMessage = String((JSON.parse(errText) as { message?: string })?.message ?? '')
      } catch {
        providerMessage = errText.slice(0, 300)
      }

      // Provider detail is for the operator, not the member: it names the
      // sending domain and key state. Log it, return something actionable.
      console.error('Resend send failed', {
        status: sendRes.status,
        from,
        message: providerMessage,
      })

      // Nothing was sent, so the link must not stay usable.
      await admin
        .from('org_email_verify_tokens')
        .update({ used_at: new Date().toISOString() })
        .eq('token_hash', tokenHash)

      // A misconfigured sender is our fault, not the member's. Anything that
      // asks us to verify a domain or restricts recipients falls in here.
      const senderMisconfigured =
        sendRes.status === 401 ||
        sendRes.status === 403 ||
        /domain is not verified|own email address|testing emails|api key/i.test(providerMessage)

      if (senderMisconfigured) {
        return json(
          { error: 'We could not send the verification email. Please contact support.' },
          503
        )
      }
      if (sendRes.status === 429) {
        return json({ error: 'Too many attempts. Try again in a few minutes.' }, 429)
      }
      if (sendRes.status === 422) {
        return json({ error: 'That email address was rejected. Check the spelling.' }, 400)
      }
      return json({ error: 'Could not send verification email. Please try again.' }, 502)
    }

    // Delivery accepted: now it is safe to park the pending email.
    await admin
      .from('member_accounts')
      .update({
        work_email_pending: email,
        // Changing email clears prior verification until confirm
        work_email_verified_at: null,
        updated_at: nowIso,
      })
      .eq('user_id', user.id)

    return json({ ok: true, sent: true, email })
  }

  return json({ error: 'Unknown action' }, 400)
})
