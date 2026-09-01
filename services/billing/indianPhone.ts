/** Indian mobile: 10 digits, starting 6–9. Username is always this number. */

export function normalizeIndianMobile(raw: string): string {
  let digits = String(raw ?? '').replace(/\D/g, '')
  if (digits.startsWith('0')) {
    digits = digits.replace(/^0+/, '')
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2)
  }
  return digits
}

export function isValidIndianMobile(raw: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeIndianMobile(raw))
}

export function formatIndianMobile(raw: string): string {
  const n = normalizeIndianMobile(raw)
  if (n.length !== 10) {
    return raw.trim()
  }
  return `+91 ${n.slice(0, 5)} ${n.slice(5)}`
}
