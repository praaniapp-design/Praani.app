/** Shared phone + DOB checks for edge functions. */

export function cleanPhone(raw: unknown): string {
  let digits = String(raw ?? '').replace(/\D/g, '')
  if (digits.startsWith('0')) digits = digits.replace(/^0+/, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  return digits
}

export function isObviousFakeIndianMobile(phone: string): boolean {
  if (!/^\d{10}$/.test(phone)) return false
  if (/^(\d)\1{9}$/.test(phone)) return true
  let ascending = true
  let descending = true
  for (let i = 1; i < 10; i++) {
    const prev = Number(phone[i - 1])
    const cur = Number(phone[i])
    if (cur !== (prev + 1) % 10) ascending = false
    if (cur !== (prev + 9) % 10) descending = false
  }
  if (ascending || descending) return true
  if (/^(\d{2})\1{4}$/.test(phone)) return true
  if (/^(\d)\1(\d)\2(\d)\3(\d)\4(\d)\5$/.test(phone)) return true
  return false
}

export function isValidIndianMobile(phone: string): boolean {
  if (!/^[6-9]\d{9}$/.test(phone)) return false
  return !isObviousFakeIndianMobile(phone)
}

export function normalizeDob(raw: unknown): string | null {
  const t = String(raw ?? '').trim()
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t)
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  const dt = new Date(Date.UTC(y, mo - 1, d))
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return null
  }
  const now = new Date()
  const age =
    now.getUTCFullYear() -
    y -
    (now.getUTCMonth() + 1 < mo || (now.getUTCMonth() + 1 === mo && now.getUTCDate() < d) ? 1 : 0)
  if (age < 16 || age > 100) return null
  return `${m[1]}-${m[2]}-${m[3]}`
}

export function isValidPin(raw: unknown): boolean {
  return /^\d{4,6}$/.test(String(raw ?? '').trim())
}
