/**
 * Trust centre copy: DPDP Act 2023 style notice, consent choices and the security page.
 * Written from what the code does. No employer is named; no person is named.
 */
export const NO_EMPLOYER_PROMISE = {
  title: 'Nothing is shared with any employer.',
  body: 'Not your check-ins, not your self-check scores, not what you play or type. There is no employer dashboard, no usage report and no export to any company. Not even a count.',
}

export const NOTICE: { h: string; b: string }[] = [
  {
    h: 'Who we are',
    b: 'Praani is the data fiduciary for your account. Write to support@praani.app for any privacy request or grievance.',
  },
  {
    h: 'What we collect, and why',
    b: 'Your mobile number to sign you in. Your name, payment reference and receipt to run your membership. On the corporate employee plan, your work email (to check eligibility) and a delivery address (for the earbuds gift). Nothing else is needed to use Praani.',
  },
  {
    h: 'What stays on your phone',
    b: 'Check-ins, self-checks, sleep log, focus blocks, parked thoughts and session history are kept on this phone only, unless you sign in and choose to sync practice minutes.',
  },
  {
    h: 'Your rights',
    b: 'You can see and download your data, correct it, withdraw consent and delete your account at any time from You, Manage data. Write to support@praani.app for anything you cannot do in the app.',
  },
  {
    h: 'How long we keep it',
    b: 'Until you delete your account. Payment and invoice records are kept for the period tax law requires, and nothing more.',
  },
  {
    h: 'Who we share with',
    b: 'Only the services that run Praani for you: secure payments, one-time login codes, hosting and the earbuds courier. Never an employer, never advertisers, never data brokers.',
  },
  {
    h: 'Not medical care',
    b: 'Praani supports everyday wellbeing. It does not diagnose or treat any condition. In a crisis call Tele-MANAS 14416 or emergency 112.',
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
    body: 'Mobile, name and payment records, needed to sign in and keep your membership.',
    required: true,
  },
  {
    id: 'sync',
    title: 'Sync practice minutes',
    body: 'Daily minutes saved to your account so Progress survives a new phone. Off keeps them on this phone.',
  },
  {
    id: 'reminders',
    title: 'Reminders',
    body: 'Store a push address so a reminder can reach you when Praani is closed.',
  },
  {
    id: 'errors',
    title: 'Crash reports',
    body: 'Anonymous error details that help us fix bugs. No content you type.',
  },
]

export const SECURITY: { title: string; body: string }[] = [
  {
    title: 'Encrypted in transit',
    body: 'Every connection uses HTTPS. The app is only served over secure connections.',
  },
  {
    title: 'Encrypted at rest',
    body: 'Account data sits in a managed Postgres database with disk encryption.',
  },
  {
    title: 'Row-level security',
    body: 'Database rules mean each signed-in member can read only their own rows. Server-only keys never ship in the app.',
  },
  {
    title: 'No card data with us',
    body: 'Payments are handled by a PCI-DSS compliant provider. We never see or store card numbers.',
  },
  {
    title: 'One-time codes, no passwords',
    body: 'Sign-in uses a code sent to your mobile, so there is no password to leak.',
  },
  {
    title: 'Strict content policy',
    body: 'A content security policy limits what the app may load, which blocks most injected scripts.',
  },
  {
    title: 'Report a problem',
    body: 'Found a security issue? Write to support@praani.app with the word Security in the subject.',
  },
]
