/**
 * Earbuds claim rules: delivery validation, status timeline, edit window.
 * Pure TypeScript (no Deno or React imports). A byte-identical copy lives at
 * services/billing/claimRules.ts; __tests__/claimRules.test.ts fails if they drift.
 */

export type ClaimStatus = 'pending' | 'packed' | 'shipped' | 'delivered' | 'cancelled'

export const CLAIM_STATUSES: ClaimStatus[] = [
  'pending',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
]

/** Legacy rows used "dispatched"; map any unknown value to the safest earlier step. */
export function normalizeClaimStatus(raw: unknown): ClaimStatus {
  const s = String(raw ?? '')
    .trim()
    .toLowerCase()
  if (s === 'dispatched') return 'shipped'
  if ((CLAIM_STATUSES as string[]).includes(s)) return s as ClaimStatus
  return 'pending'
}

/** Address and mobile can change only until the parcel is packed. */
export function canEditClaim(status: unknown): boolean {
  return normalizeClaimStatus(status) === 'pending'
}

export type TimelineStepKey = 'confirmed' | 'packed' | 'shipped' | 'delivered'
export type TimelineStepState = 'done' | 'current' | 'upcoming'
export type TimelineStep = {
  key: TimelineStepKey
  label: string
  state: TimelineStepState
  at: string | null
}

const STEP_ORDER: TimelineStepKey[] = ['confirmed', 'packed', 'shipped', 'delivered']
const STEP_LABEL: Record<TimelineStepKey, string> = {
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
}

export type ClaimTimestamps = {
  createdAt?: string | null
  packedAt?: string | null
  shippedAt?: string | null
  deliveredAt?: string | null
}

/** Data-driven timeline: the stored status decides every step; nothing is hard-coded. */
export function buildClaimTimeline(status: unknown, at: ClaimTimestamps = {}): TimelineStep[] {
  const s = normalizeClaimStatus(status)
  const reached: Record<ClaimStatus, number> = {
    pending: 0,
    packed: 1,
    shipped: 2,
    delivered: 3,
    cancelled: -1,
  }
  const idx = reached[s]
  const stamps: Record<TimelineStepKey, string | null> = {
    confirmed: at.createdAt ?? null,
    packed: at.packedAt ?? null,
    shipped: at.shippedAt ?? null,
    delivered: at.deliveredAt ?? null,
  }
  return STEP_ORDER.map((key, i) => ({
    key,
    label: STEP_LABEL[key],
    // The last reached step is "done" once delivered, otherwise it is "current".
    state:
      idx < 0
        ? 'upcoming'
        : i < idx || (i === idx && s === 'delivered')
        ? 'done'
        : i === idx
        ? 'current'
        : 'upcoming',
    at: i <= idx ? stamps[key] : null,
  }))
}

export type DeliveryInput = {
  name?: string
  street?: string
  line2?: string
  city?: string
  state?: string
  pin?: string
  mobile?: string
}
export type DeliveryErrors = Partial<
  Record<'name' | 'street' | 'city' | 'state' | 'pin' | 'mobile', string>
>

export function cleanPin(raw: unknown): string {
  return String(raw ?? '')
    .replace(/\D/g, '')
    .slice(0, 6)
}

/** Indian PIN codes are 6 digits and never start with 0. */
export function isValidIndianPin(pin: string): boolean {
  return /^[1-9]\d{5}$/.test(pin)
}

export function cleanMobile(raw: unknown): string {
  let d = String(raw ?? '').replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return d
}

export function isValidDeliveryMobile(mobile: string): boolean {
  if (!/^[6-9]\d{9}$/.test(mobile)) return false
  return !/^(\d)\1{9}$/.test(mobile)
}

/** Field-level errors; an empty object means the delivery details are good. */
export function validateDelivery(
  d: DeliveryInput,
  isState: (s: string) => boolean
): DeliveryErrors {
  const e: DeliveryErrors = {}
  const name = String(d.name ?? '').trim()
  const street = String(d.street ?? '').trim()
  const city = String(d.city ?? '').trim()
  const state = String(d.state ?? '').trim()
  const pin = cleanPin(d.pin)
  const mobile = cleanMobile(d.mobile)
  if (name.length < 2) e.name = 'Enter your full name.'
  if (street.length < 8) e.street = 'Enter the full street address, at least 8 characters.'
  if (city.length < 2) e.city = 'Enter your city.'
  if (!state) e.state = 'Select your state or UT.'
  else if (!isState(state)) e.state = 'Select a state or union territory from the list.'
  if (!pin) e.pin = 'Enter your 6-digit PIN code.'
  else if (!isValidIndianPin(pin)) e.pin = 'PIN code must be 6 digits and cannot start with 0.'
  if (!mobile) e.mobile = 'Enter a 10-digit mobile number.'
  else if (!isValidDeliveryMobile(mobile)) e.mobile = 'Enter a valid 10-digit Indian mobile number.'
  return e
}

/** Guess the organisation name from a work-email domain (user can edit). */
const PUBLIC_MAIL = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.in',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
  'rediffmail.com',
])
export function deriveOrganizationFromEmail(email: string): string {
  const domain =
    String(email ?? '')
      .trim()
      .toLowerCase()
      .split('@')[1] ?? ''
  if (!domain || !domain.includes('.') || PUBLIC_MAIL.has(domain)) return ''
  const parts = domain.split('.')
  const sld = ['co', 'com', 'org', 'net', 'gov', 'ac', 'edu'].includes(parts[parts.length - 2])
    ? parts[parts.length - 3]
    : parts[parts.length - 2]
  if (!sld) return ''
  return sld
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ')
}
