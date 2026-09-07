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

/** Obvious placeholders: all same digit, sequences, repeated pairs. */
export function isObviousFakeIndianMobile(raw: string): boolean {
  const n = normalizeIndianMobile(raw)
  if (!/^\d{10}$/.test(n)) {
    return false
  }
  if (/^(\d)\1{9}$/.test(n)) {
    return true
  }
  let ascending = true
  let descending = true
  for (let i = 1; i < 10; i++) {
    const prev = Number(n[i - 1])
    const cur = Number(n[i])
    if (cur !== (prev + 1) % 10) {
      ascending = false
    }
    if (cur !== (prev + 9) % 10) {
      descending = false
    }
  }
  if (ascending || descending) {
    return true
  }
  if (/^(\d{2})\1{4}$/.test(n)) {
    return true
  }
  if (/^(\d)\1(\d)\2(\d)\3(\d)\4(\d)\5$/.test(n)) {
    return true
  }
  return false
}

export function isValidIndianMobile(raw: string): boolean {
  const n = normalizeIndianMobile(raw)
  if (!/^[6-9]\d{9}$/.test(n)) {
    return false
  }
  return !isObviousFakeIndianMobile(n)
}

export function formatIndianMobile(raw: string): string {
  const n = normalizeIndianMobile(raw)
  if (n.length !== 10) {
    return raw.trim()
  }
  return `+91 ${n.slice(0, 5)} ${n.slice(5)}`
}

/** DOB as YYYY-MM-DD for recovery. */
export function normalizeDob(raw: string): string | null {
  const t = String(raw ?? '').trim()
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t)
  if (!m) {
    return null
  }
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
  if (age < 16 || age > 100) {
    return null
  }
  return `${m[1]}-${m[2]}-${m[3]}`
}

export function isValidDob(raw: string): boolean {
  return normalizeDob(raw) != null
}
