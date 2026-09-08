export function isValidBillingCity(raw: string): boolean {
  const t = raw.trim()
  return t.length >= 2 && t.length <= 60 && /^[A-Za-z][A-Za-z .'-]*$/.test(t)
}

export function cleanBillingCity(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 60)
}
