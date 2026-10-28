/**
 * Trust pack copy. Written from what the code does today (see screens/PrivacyPromiseScreen.tsx sources).
 * No refund promise here (not approved). No ratings, user counts or reviewer names (none are real yet).
 * FOUNDER_NOTE is plain and factual; the founder can rewrite it in his own words.
 */
export const TRUST_POINTS: { title: string; body: string }[] = [
  {
    title: 'Your office never sees this',
    body: 'Praani has no employer dashboard, report or export. Nothing you play, type or say is shown to your company. Your work email is used only to check the corporate employee plan and send your earbuds.',
  },
  {
    title: 'Most of it never leaves your phone',
    body: 'Check-ins, your sleep log, parked thoughts, work words drafts, focus blocks and resets are saved on this phone only. Work words drafts are not saved at all unless you copy them.',
  },
  {
    title: 'What we keep for your membership',
    body: 'Your name, mobile and payment reference. On the corporate employee plan, also your organisation, work email and delivery address. Card details go to the payment provider, not to us.',
  },
  {
    title: 'Delete it yourself, any time',
    body: 'Clear everything on this phone from You, Manage data. A signed-in member can delete their account, which erases personal data on our server too (payment records stay, as the law requires).',
  },
]

export const PAY_FACTS: { title: string; body: string }[] = [
  {
    title: 'One-time payment',
    body: 'No auto-renew and no saved card. You choose if you continue next year.',
  },
  {
    title: 'Secure checkout',
    body: 'Paid through Razorpay with UPI, cards and other secure methods.',
  },
  {
    title: 'Receipt right away',
    body: 'A PDF receipt is ready in You, Membership the moment payment completes.',
  },
]

export const FOUNDER_NOTE = {
  name: 'Bala Murugan',
  role: 'Founder, Praani',
  body: 'I built Praani for the moments between meetings, the ones that wear you down quietly. Not an hour of meditation you never find time for, but one honest minute that helps right now. It is made in India, for Indian workdays, and it is yours alone.',
}
