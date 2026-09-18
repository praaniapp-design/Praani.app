/**
 * Sync local .env EXPO_PUBLIC_* (and related) into Cloudflare Pages production
 * build environment. Values are never printed.
 */
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const ACCOUNT_ID = '7f168557163d1336deefd10fd97bf5d8'
const PROJECT = 'wellness'
const WRANGLER_TOML =
  process.env.USERPROFILE + '\\AppData\\Roaming\\xdg.config\\.wrangler\\config\\default.toml'

function readOAuthToken() {
  const raw = fs.readFileSync(WRANGLER_TOML, 'utf8')
  const match = raw.match(/oauth_token\s*=\s*"([^"]+)"/)
  if (!match) {
    throw new Error('No wrangler oauth_token found. Run npx wrangler login.')
  }
  return match[1]
}

const KEYS = [
  'EXPO_PUBLIC_BILLING_DISABLED',
  'EXPO_PUBLIC_SUPABASE_URL',
  'EXPO_PUBLIC_SUPABASE_ANON_KEY',
  'EXPO_PUBLIC_RAZORPAY_KEY_ID',
  'EXPO_PUBLIC_SITE_URL',
  'EXPO_PUBLIC_LISTEN_CDN_URL',
  'EXPO_PUBLIC_MSG91_WIDGET_ID',
  'EXPO_PUBLIC_MSG91_WIDGET_TOKEN',
  'EXPO_PUBLIC_MSG91_CLAIM_EMAIL_WIDGET_ID',
  'EXPO_PUBLIC_MSG91_CLAIM_EMAIL_WIDGET_TOKEN',
]

async function cf(method, url, body) {
  const token = readOAuthToken()
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json()
  if (!res.ok || json.success === false) {
    const err = json.errors?.[0]?.message || json.messages?.[0] || res.statusText
    throw new Error(`${method} ${url} failed: ${err}`)
  }
  return json.result
}

async function main() {
  const url = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT}`
  const project = await cf('GET', url)
  const prod = project.deployment_configs?.production?.env_vars || {}
  const preview = project.deployment_configs?.preview?.env_vars || {}
  console.log('Current production env keys:', Object.keys(prod).sort().join(', ') || '(none)')
  console.log('Current preview env keys:', Object.keys(preview).sort().join(', ') || '(none)')

  const env_vars = { ...prod }
  const missing = []
  for (const key of KEYS) {
    const value = String(process.env[key] ?? '').trim()
    if (!value) {
      missing.push(key)
      continue
    }
    env_vars[key] = { type: 'plain_text', value }
  }
  if (missing.length) {
    throw new Error(`Local .env missing: ${missing.join(', ')}`)
  }

  await cf('PATCH', url, {
    deployment_configs: {
      production: { env_vars },
      preview: { env_vars: { ...preview, ...env_vars } },
    },
  })

  const after = await cf('GET', url)
  const afterKeys = Object.keys(after.deployment_configs?.production?.env_vars || {}).sort()
  console.log('Updated production env keys:', afterKeys.join(', '))
  console.log('Synced', KEYS.length, 'vars from local .env (values not printed).')
}

main().catch((err) => {
  console.error(err.message || err)
  process.exit(1)
})
