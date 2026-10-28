import { isPersonalEmailDomain } from './personalEmailDomains.ts'
const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i

const BLOCKED_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.in',
  'yahoo.in',
  'ymail.com',
  'rocketmail.com',
  'hotmail.com',
  'hotmail.co.in',
  'outlook.com',
  'outlook.in',
  'live.com',
  'live.in',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'rediffmail.com',
  'rediff.com',
  'protonmail.com',
  'proton.me',
  'pm.me',
  'aol.com',
  'mail.com',
  'email.com',
  'gmx.com',
  'gmx.net',
  'zoho.com',
  'yandex.com',
  'yandex.ru',
  'mail.ru',
  'inbox.ru',
  'tutanota.com',
  'hey.com',
])

export function normalizeOrganizationEmail(raw: string): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
}

export function organizationEmailDomain(email: string): string | null {
  const normalized = normalizeOrganizationEmail(email)
  const at = normalized.lastIndexOf('@')
  if (at < 1 || at === normalized.length - 1) {
    return null
  }
  return normalized.slice(at + 1)
}

export function isValidOrganizationEmail(raw: string): boolean {
  const email = normalizeOrganizationEmail(raw)
  if (!EMAIL_RE.test(email)) {
    return false
  }
  const domain = organizationEmailDomain(email)
  if (!domain || !domain.includes('.')) {
    return false
  }
  if (BLOCKED_DOMAINS.has(domain) || isPersonalEmailDomain(domain)) {
    return false
  }
  return domain.length >= 4
}
