/**
 * Trust centre copy: DPDP Act 2023 style notice, consent choices and the security page.
 * Written from what the code does. No employer is named; no person is named.
 */
export const NO_EMPLOYER_PROMISE = {
  title: 'Your practice stays private.',
  body: 'Not your check-ins, not your self-check scores, not what you play or write. Never shared, never sold.',
}

export const NOTICE: { h: string; b: string }[] = [
  {
    h: 'Who we are',
    b: 'Praani is the data fiduciary for your account. Write to support@praani.app for any privacy request or grievance.',
  },
  {
    h: 'What we collect',
    b: 'Your sign-in email, name, and payment reference for membership. On the corporate plan, your work email and delivery address for your Welcome Kit.',
  },
  {
    h: 'What stays on your device',
    b: 'Daily check-ins, self-checks, sleep logs, focus blocks, parked thoughts and your reset log. These are never uploaded.',
  },
  {
    h: 'What syncs when you sign in',
    b: 'Mood journey entries, habits, journeys, favourites and practice totals, so you can continue on another device. Turn it off below at any time.',
  },
  {
    h: 'Your rights',
    b: 'Download or clear your data, or delete your account anytime from You → Manage data, or by writing to support@praani.app.',
  },
  {
    h: 'Retention',
    b: 'Kept until you delete your account. Payment records are retained only as required by tax law.',
  },
  {
    h: 'Sharing',
    b: 'Only with the essential providers running Praani (hosting, Razorpay, email, and shipping). Never advertisers or data brokers.',
  },
  {
    h: 'Not medical care',
    b: 'Praani supports everyday wellbeing and does not diagnose or treat any condition. In a crisis call Tele-MANAS 14416 or 112.',
  },
]

export interface ConsentItem {
  id: 'core' | 'sync' | 'reminders' | 'errors'
  title: string
  body: string
  required?: boolean
}

export const CONSENTS: readonly ConsentItem[] = [
  {
    id: 'core',
    title: 'Run my account',
    body: 'Account email, name, and payment records needed for sign-in and membership.',
    required: true,
  },
  {
    id: 'sync',
    title: 'Sync my progress',
    body: 'Mood journey, habits, journeys, favourites and practice totals, saved to your account.',
  },
  {
    id: 'reminders',
    title: 'Reminders',
    body: 'Deliver scheduled reminders when Praani is closed.',
  },
  {
    id: 'errors',
    title: 'Crash reports',
    body: 'Anonymous error details that help us fix bugs. Never includes your content.',
  },
]

export const SECURITY: { title: string; body: string }[] = [
  {
    title: 'Encrypted everywhere',
    body: 'All traffic and stored account data are encrypted in transit and at rest.',
  },
  {
    title: 'Private by default',
    body: 'Strict access controls ensure only your signed-in account can read your synced data.',
  },
  {
    title: 'No card data with us',
    body: 'Payments are processed securely by Razorpay. We never see or store card numbers.',
  },
  {
    title: 'No passwords to leak',
    body: 'Sign-in uses Google authentication, so there is no Praani password to remember or leak.',
  },
  {
    title: 'Report a problem',
    body: 'Found a security issue? Write to support@praani.app with Security in the subject.',
  },
]
