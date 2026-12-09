/**
 * Trust pack copy. Written from what the code does today (see screens/PrivacyPromiseScreen.tsx sources).
 * No refund promise here (not approved). No ratings, user counts or reviewer names (none are real yet).
 * PROMISE is a brand promise only: no person, name or title anywhere on this page.
 */
export const TRUST_POINTS: { title: string; body: string }[] = [
  {
    title: 'Private by default',
    body: 'What you play, type or say stays with you. We never sell your data or show ads.',
  },
  {
    title: 'Stored on your device',
    body: 'Check-ins, sleep logs, parked thoughts, focus blocks, and resets stay on this device unless you choose to sync.',
  },
  {
    title: 'Minimal membership records',
    body: 'Only your name, email, and payment reference—plus work email and delivery address on the corporate plan.',
  },
  {
    title: 'Full control',
    body: 'Clear device data or delete your account anytime from You → Manage data.',
  },
]

export const PAY_FACTS: { title: string; body: string }[] = [
  {
    title: 'One-time payment',
    body: 'No auto-renew and no saved card.',
  },
  {
    title: 'Secure checkout',
    body: 'Paid through Razorpay with UPI, cards and other secure methods.',
  },
  {
    title: 'Instant receipt',
    body: 'Available in You → Membership right after payment.',
  },
]

export const PROMISE = {
  kicker: 'Why Praani exists',
  body: 'For the quiet moments between meetings. One honest minute that helps right now.',
  sign: 'Praani Studio',
}
