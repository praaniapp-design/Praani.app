/**
 * Fail Cloudflare/CI web builds when membership env is missing.
 * Local `expo start` is unaffected — only used from `build:web`.
 */
const path = require('path')
try {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
} catch {
  /* optional */
}

const disabled = String(process.env.EXPO_PUBLIC_BILLING_DISABLED ?? '')
  .trim()
  .toLowerCase()
const billingOff = disabled === 'true' || disabled === '1' || disabled === 'yes'

const url = String(process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim()
const anon = String(
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    ''
).trim()

if (billingOff) {
  console.log('[check-billing-env] EXPO_PUBLIC_BILLING_DISABLED is on — skipping Supabase check.')
  process.exit(0)
}

const missing = []
if (!url) missing.push('EXPO_PUBLIC_SUPABASE_URL')
if (!anon) missing.push('EXPO_PUBLIC_SUPABASE_ANON_KEY')

if (missing.length) {
  console.error(
    [
      '[check-billing-env] Membership checkout cannot ship without Supabase client env.',
      `Missing: ${missing.join(', ')}`,
      '',
      'Set these in Cloudflare Pages → Settings → Environment variables (Production),',
      'then Retry deployment. Values are baked in at build time — runtime-only vars are not enough.',
      'See docs/cloudflare-pages-deploy.md',
    ].join('\n')
  )
  process.exit(1)
}

console.log('[check-billing-env] Supabase client env OK.')
