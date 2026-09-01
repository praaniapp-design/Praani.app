const CONSUMER_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.in',
  'yahoo.in',
  'hotmail.com',
  'outlook.com',
  'outlook.in',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'yandex.com',
  'rediffmail.com',
  'mail.com',
  'gmx.com',
  'pm.me',
])

export function parseEmailDomain(email: string): string | null {
  const trimmed = email.trim().toLowerCase()
  const at = trimmed.lastIndexOf('@')
  if (at < 1 || at === trimmed.length - 1) {
    return null
  }
  if (trimmed.includes(' ')) {
    return null
  }
  const domain = trimmed.slice(at + 1)
  if (!domain.includes('.') || domain.startsWith('.') || domain.endsWith('.')) {
    return null
  }
  if (domain.includes('..')) {
    return null
  }
  return domain
}

/**
 * Honor-system corporate / banking work email.
 * Accepts bankofbaroda.co.in, bankofbaroda.com, bankofbaroda.bank.in, and any
 * other non-consumer domain. Does not MX/OTP-verify.
 */
export function isCorporateWorkEmail(email: string): boolean {
  const domain = parseEmailDomain(email)
  if (!domain) {
    return false
  }
  if (CONSUMER_DOMAINS.has(domain)) {
    return false
  }
  return true
}

export function membershipPlanForEmail(
  email: string | null | undefined
): 'annual_full' | 'annual_corporate' {
  if (email && isCorporateWorkEmail(email)) {
    return 'annual_corporate'
  }
  return 'annual_full'
}
