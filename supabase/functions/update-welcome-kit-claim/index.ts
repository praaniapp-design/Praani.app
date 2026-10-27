/**
 * Edit the earbuds delivery address / mobile, allowed only while the claim is still
 * "pending" (before it is packed). Body: { name, street, line2, city, state, pin, mobile }.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { canEditClaim, cleanMobile, cleanPin, validateDelivery } from '../_shared/claimRules.ts'
import { isIndianStateOrUt } from '../_shared/indianStates.ts'

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
const clean = (v: unknown, max = 200) => String(v ?? '').trim().slice(0, max)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return json({ error: 'Unauthorized' }, 401)

  const url = Deno.env.get('SUPABASE_URL') ?? ''
  const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userErr,
  } = await userClient.auth.getUser()
  if (userErr || !user) return json({ error: 'Unauthorized' }, 401)

  const body = await req.json().catch(() => ({}))
  const name = clean(body?.name, 120)
  const street = clean(body?.street)
  const line2 = clean(body?.line2)
  const city = clean(body?.city, 80)
  const state = clean(body?.state, 60)
  const pin = cleanPin(body?.pin)
  const mobile = cleanMobile(body?.mobile)
  const fields = validateDelivery({ name, street, city, state, pin, mobile }, isIndianStateOrUt)
  if (Object.keys(fields).length) return json({ error: 'Check the delivery details.', fields }, 400)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')
  const { data: claim } = await admin
    .from('welcome_kit_claims')
    .select('id, status')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (!claim) return json({ error: 'No claim found.' }, 404)
  if (!canEditClaim(claim.status)) {
    return json(
      { error: 'Your parcel is already packed, so the address can no longer be changed.' },
      409
    )
  }

  const nowIso = new Date().toISOString()
  const branchAddress = [street, line2, `${city}, ${state} ${pin}`].filter(Boolean).join('\n')
  const { error } = await admin
    .from('welcome_kit_claims')
    .update({
      full_name: name,
      mobile,
      branch_address: branchAddress,
      address_line1: street,
      address_line2: line2 || null,
      city,
      state,
      pincode: pin,
      edited_at: nowIso,
    })
    .eq('id', claim.id)
    .eq('status', 'pending')
  if (error) {
    console.error('update-welcome-kit-claim failed', error.message)
    return json({ error: 'Could not save your changes. Try again.' }, 500)
  }
  return json({ ok: true, claimId: claim.id })
})
