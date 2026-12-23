/**
 * Submit Welcome Kit claim after captured corporate payment.
 * Body: { fullName, organizationEmail, ecNo, street, line2, city, state, pin, mobile }
 *
 * Writes to public.welcome_kit_claims (renamed from headphone_claims).
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  isValidOrganizationEmail,
  normalizeOrganizationEmail,
  organizationEmailDomain,
} from '../_shared/organizationEmail.ts'
import { PERSONAL_EMAIL_MESSAGE } from '../_shared/personalEmailDomains.ts'
import { WORK_EMAIL_DECLARATION_VERSION } from '../_shared/workEmailDeclaration.ts'
import { cleanMobile, cleanPin, validateDelivery } from '../_shared/claimRules.ts'
import { isIndianStateOrUt } from '../_shared/indianStates.ts'
import { authEmailOf, ensureGoogleMember, isEmailOrGoogleAuthUser } from '../_shared/googleMember.ts'

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function clean(value: unknown, max = 200): string {
  return String(value ?? '')
    .trim()
    .slice(0, max)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const opsEmail = Deno.env.get('OPS_CLAIM_EMAIL') ?? ''

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabase = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const body = await req.json().catch(() => ({}))
  const fullName = clean(body?.fullName, 120)
  const organizationEmail = normalizeOrganizationEmail(clean(body?.organizationEmail, 160))
  const ecNo = clean(body?.ecNo, 64)
  const street = clean(body?.street, 200)
  const line2 = clean(body?.line2, 200)
  const city = clean(body?.city, 80)
  const state = clean(body?.state, 60)
  const pin = cleanPin(body?.pin)
  const mobile = cleanMobile(body?.mobile)
  const deliveryErrors = validateDelivery(
    { name: fullName, street, city, state, pin, mobile },
    isIndianStateOrUt
  )
  const branchAddress = [street, line2, `${city}, ${state} ${pin}`].filter(Boolean).join('\n')

  if (!organizationEmail || !ecNo) {
    return new Response(JSON.stringify({ error: 'Required fields are missing.' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
  if (Object.keys(deliveryErrors).length) {
    return new Response(
      JSON.stringify({ error: 'Check the delivery details.', fields: deliveryErrors }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
  if (!isValidOrganizationEmail(organizationEmail)) {
    return new Response(JSON.stringify({ error: PERSONAL_EMAIL_MESSAGE }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const admin = createClient(supabaseUrl, serviceKey)

  let accountEmail = authEmailOf(user)
  if (isEmailOrGoogleAuthUser(user)) {
    const linked = await ensureGoogleMember(admin, user, null)
    if (!linked.ok) {
      return new Response(JSON.stringify({ error: linked.error }), {
        status: linked.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    accountEmail = linked.authEmail
  }

  const { data: member } = await admin
    .from('member_accounts')
    .select('username, full_name, organization_name, work_email, work_email_verified_at')
    .eq('user_id', user.id)
    .maybeSingle()

  // Email OTP is off for now (WORK_EMAIL_VERIFY not 'true'): a signed declaration is enough.
  // A verified email (older app builds) still passes, so live clients keep working.
  const verifyRequired = (Deno.env.get('WORK_EMAIL_VERIFY') ?? 'false').toLowerCase() === 'true'
  const verifiedEmail = member?.work_email ? normalizeOrganizationEmail(member.work_email) : ''
  const isVerified = Boolean(member?.work_email_verified_at) && verifiedEmail === organizationEmail
  const declared = body?.workEmailDeclared === true
  if (!isVerified && (verifyRequired || !declared)) {
    return new Response(
      JSON.stringify({
        error: verifyRequired
          ? 'Confirm your organization email with the OTP first.'
          : 'Please confirm the work email declaration.',
      }),
      {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
  const declaration = declared
    ? {
        work_email_declared_at: new Date().toISOString(),
        work_email_declaration_version: WORK_EMAIL_DECLARATION_VERSION,
      }
    : {}

  const claimName = fullName || member?.full_name || 'Member'
  // Only the mobile the member typed on this form (validated above), never account data.
  const claimMobile = mobile
  const organizationName =
    member?.organization_name?.trim() ||
    organizationEmailDomain(organizationEmail) ||
    organizationEmail

  const nowIso = new Date().toISOString()
  const { data: payment, error: payErr } = await admin
    .from('kit_payments')
    .select('id, status, period_end, plan')
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .eq('plan', 'annual_corporate')
    .gt('period_end', nowIso)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (payErr || !payment) {
    const { data: otherActive } = await admin
      .from('kit_payments')
      .select('id, plan')
      .eq('user_id', user.id)
      .eq('status', 'captured')
      .gt('period_end', nowIso)
      .limit(1)
      .maybeSingle()
    const message = otherActive
      ? 'Welcome Kit is included with Corporate membership only.'
      : 'Active membership required.'
    return new Response(JSON.stringify({ error: message }), {
      status: otherActive ? 403 : 402,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const { data: existing } = await admin
    .from('welcome_kit_claims')
    .select('id')
    .eq('payment_id', payment.id)
    .maybeSingle()
  if (existing) {
    return new Response(JSON.stringify({ error: 'Welcome Kit already claimed for this payment' }), {
      status: 409,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  await admin
    .from('member_accounts')
    .update({ work_email: organizationEmail, ...declaration, updated_at: nowIso })
    .eq('user_id', user.id)

  const { data: claim, error: claimErr } = await admin
    .from('welcome_kit_claims')
    .insert({
      user_id: user.id,
      payment_id: payment.id,
      full_name: claimName,
      organization_name: organizationName,
      organization_email: organizationEmail,
      ec_no: ecNo,
      branch_address: branchAddress,
      address_line1: street,
      address_line2: line2 || null,
      city,
      state,
      pincode: pin,
      mobile: claimMobile,
      account_email: accountEmail,
      status: 'pending',
      ...declaration,
    })
    .select('id, status')
    .single()

  if (claimErr) {
    console.error('submit-welcome-kit-claim: insert failed', claimErr.message)
    return new Response(
      JSON.stringify({
        error:
          'This claim could not be submitted. If you already claimed the Welcome Kit, check Profile for status.',
      }),
      {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  if (opsEmail && Deno.env.get('RESEND_API_KEY')) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'claims@praani.app',
          to: [opsEmail],
          subject: `Welcome Kit claim: ${claimName} (${ecNo})`,
          text: `${claimName}\n${organizationEmail}\n${organizationName}\nEmployee number: ${ecNo}\nMobile: ${claimMobile}\n\n${branchAddress}\n\nClaim ${claim.id}`,
        }),
      })
    } catch {
      /* non-fatal */
    }
  }

  return new Response(JSON.stringify({ ok: true, claimId: claim.id, status: claim.status }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
