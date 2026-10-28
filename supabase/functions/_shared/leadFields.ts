/** Follow-up lead columns for capture-onboarding-lead. Pure, shared with jest. */
function cleanEmail(raw: unknown): string | null {
  const e = String(raw ?? '')
    .trim()
    .toLowerCase()
    .slice(0, 160)
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : null
}
const short = (v: unknown, n: number) => {
  const t = String(v ?? '')
    .trim()
    .slice(0, n)
  return t || null
}

/** Extra follow-up columns. Consent only changes when explicitly sent; true stamps the time. */
export function followupFields(
  body: Record<string, unknown>,
  nowIso: string,
  first: boolean
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  const email = cleanEmail(body.email)
  if (email) out.email = email
  if (body.followupConsent === true) {
    out.followup_consent = true
    out.followup_consent_at = nowIso
    out.followup_consent_version = short(body.consentVersion, 40) ?? 'v1'
  } else if (body.followupConsent === false) {
    out.followup_consent = false
    out.followup_consent_at = nowIso
  }
  const utm = (body.utm ?? {}) as Record<string, unknown>
  if (first) {
    if (utm.source) out.utm_source = short(utm.source, 80)
    if (utm.medium) out.utm_medium = short(utm.medium, 80)
    if (utm.campaign) out.utm_campaign = short(utm.campaign, 120)
    if (body.referrer) out.referrer = short(body.referrer, 300)
    if (body.landingPath) out.landing_path = short(body.landingPath, 200)
  }
  if (body.answers && typeof body.answers === 'object' && !Array.isArray(body.answers)) {
    if (JSON.stringify(body.answers).length <= 2000) out.onboarding_answers = body.answers
  }
  out.last_active_at = nowIso
  return out
}
