export const USERNAME_MIN = 3
export const USERNAME_MAX = 24
export const PIN_MIN = 4
export const PIN_MAX = 6

const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,23}$/
const PIN_RE = /^\d{4,6}$/

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase()
}

export function isValidUsername(raw: string): boolean {
  const u = normalizeUsername(raw)
  if (u.length < USERNAME_MIN || u.length > USERNAME_MAX) {
    return false
  }
  return USERNAME_RE.test(u)
}

export function isValidPin(raw: string): boolean {
  return PIN_RE.test(raw.trim())
}

export function normalizeRecoveryCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function formatRecoveryCode(raw: string): string {
  const compact = normalizeRecoveryCode(raw)
  const chunks = compact.match(/.{1,4}/g) ?? []
  return chunks.join('-')
}
