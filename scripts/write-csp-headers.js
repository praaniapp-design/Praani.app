/**
 * Append a Content-Security-Policy to dist/_headers (Cloudflare Pages).
 *
 * Why a script: the page has two small inline scripts (install prompt, boot guard). A CSP without
 * 'unsafe-inline' needs their SHA-256 hashes, which change whenever they change, so the hashes are computed
 * here from the built dist/index.html on every build.
 *
 * Allowed third parties (and why):
 *  - Razorpay: checkout script, risk-detection script, its payment frame and its API (membership checkout).
 *  - MSG91 / phone91: OTP widget script and API (sign-in).
 *  - Supabase: the project REST/functions API and realtime socket (origin read from EXPO_PUBLIC_SUPABASE_URL).
 *  - Audio hosts: any https origin written in data/meditations.ts (the original tracks). Resets, bed music and
 *    loops are same-origin.
 *  - Cloudflare Web Analytics: the beacon script (static.cloudflareinsights.com) and its report endpoint.
 *  - Captcha: the OTP widget can show Google reCAPTCHA when the widget is set up with it.
 * Gemini is not called from the app (voices are generated ahead of time), so it is not listed.
 *
 * CSP_MODE=report-only writes Content-Security-Policy-Report-Only instead (log, do not block).
 * Run after the build: node scripts/write-csp-headers.js
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const root = path.join(__dirname, '..')
const dist = path.join(root, 'dist')

try {
  require('dotenv').config({ path: path.join(root, '.env') })
} catch {
  /* optional */
}

function origin(value) {
  try {
    const u = new URL(String(value || '').trim())
    return u.protocol === 'https:' ? u.origin : ''
  } catch {
    return ''
  }
}

function inlineScriptHashes(html) {
  const out = []
  const re = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi
  let m
  while ((m = re.exec(html))) {
    if (m[1].trim()) {
      out.push(`'sha256-${crypto.createHash('sha256').update(m[1], 'utf8').digest('base64')}'`)
    }
  }
  return out
}

function meditationOrigins() {
  try {
    const src = fs.readFileSync(path.join(root, 'data', 'meditations.ts'), 'utf8')
    return [...new Set((src.match(/https:\/\/[a-z0-9.-]+/gi) || []).map(origin).filter(Boolean))]
  } catch {
    return []
  }
}

function buildPolicy(html, env = process.env) {
  const supabase = origin(env.EXPO_PUBLIC_SUPABASE_URL)
  const supabaseWs = supabase ? supabase.replace(/^https:/, 'wss:') : ''
  const audio = [...new Set(meditationOrigins().filter(Boolean))]
  // Checkout pulls a risk-detection script from cdn.razorpay.com and posts analytics to lumberjack.razorpay.com,
  // so the whole razorpay.com family is allowed (found by running checkout under this policy).
  const razorpay = ['https://*.razorpay.com']
  const msg91 = ['https://*.msg91.com', 'https://*.phone91.com']
  const cfInsights = ['https://static.cloudflareinsights.com']
  const cfBeacon = ['https://cloudflareinsights.com']
  const captcha = ['https://www.google.com/recaptcha/', 'https://www.gstatic.com/recaptcha/']
  const googleGsiScript = ['https://accounts.google.com/gsi/client']
  const googleGsiStyle = ['https://accounts.google.com/gsi/style']
  const googleGsiOrigin = ['https://accounts.google.com/gsi/']

  const directives = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      ...inlineScriptHashes(html),
      ...razorpay,
      ...msg91,
      ...captcha,
      ...googleGsiScript,
      ...cfInsights,
    ],
    'style-src': ["'self'", "'unsafe-inline'", ...googleGsiStyle],
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'media-src': ["'self'", 'blob:', 'data:', ...audio],
    'font-src': ["'self'", 'data:'],
    'connect-src': [
      "'self'",
      'blob:',
      'data:',
      supabase,
      supabaseWs,
      ...razorpay,
      ...msg91,
      ...googleGsiOrigin,
      ...cfBeacon,
      ...audio,
    ].filter(Boolean),
    'frame-src': [
      ...razorpay,
      ...googleGsiOrigin,
      'https://www.google.com/recaptcha/',
      'https://recaptcha.google.com',
    ],
    'worker-src': ["'self'", 'blob:'],
    'manifest-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'frame-ancestors': ["'none'"],
  }
  return Object.entries(directives)
    .map(([k, v]) => `${k} ${v.join(' ')}`)
    .join('; ')
}

function main() {
  const indexPath = path.join(dist, 'index.html')
  const headersPath = path.join(dist, '_headers')
  if (!fs.existsSync(indexPath) || !fs.existsSync(headersPath)) {
    console.log('write-csp-headers: skip (dist/index.html or dist/_headers missing)')
    return
  }
  const html = fs.readFileSync(indexPath, 'utf8')
  const name =
    String(process.env.CSP_MODE || '').toLowerCase() === 'report-only'
      ? 'Content-Security-Policy-Report-Only'
      : 'Content-Security-Policy'
  const current = fs.readFileSync(headersPath, 'utf8').replace(/\n+# CSP[\s\S]*$/, '\n')
  const policyLine = `  ${name}: ${buildPolicy(html)}`
  const next = /^\/\*\s*$/m.test(current)
    ? current.replace(/^(\/\*\s*\n(?:[ \t]+[^\n]*\n)*)/m, `$1${policyLine}\n`)
    : `${current.trimEnd()}\n\n# CSP (scripts/write-csp-headers.js)\n/*\n${policyLine}\n`
  fs.writeFileSync(headersPath, next)
  console.log(`write-csp-headers: wrote ${name} to dist/_headers`)
}

module.exports = { buildPolicy, inlineScriptHashes }
if (require.main === module) main()
