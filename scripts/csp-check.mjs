// Load the built app under its CSP and list violations.  BASE=http://127.0.0.1:4174 node scripts/csp-check.mjs
import { chromium } from 'playwright'
const B = process.env.BASE || 'http://127.0.0.1:4174'
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || '/usr/bin/google-chrome' })
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
const violations = []
const errors = []
await page.addInitScript(() => {
  window.__csp = []
  document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`))
})
page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text().slice(0, 220)) })
page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)))
const hdr = []
page.on('response', (r) => { if (r.url() === `${B}/` && r.request().resourceType() === 'document') hdr.push(r.headers()['content-security-policy'] ? 'CSP header present' : 'NO CSP header') })
await page.goto(`${B}/?at=09:30&day=2026-10-27`, { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(6000)
const body1 = (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 160)
// Third parties the app loads on demand: Razorpay checkout (script + frame), MSG91 OTP script.
const third = await page.evaluate(async () => {
  const load = (src) => new Promise((res) => { const s = document.createElement('script'); s.src = src; s.onload = () => res('loaded'); s.onerror = () => res('blocked/failed'); document.head.appendChild(s) })
  const out = {}
  out.razorpayScript = await load('https://checkout.razorpay.com/v1/checkout.js')
  out.msg91Script = await load('https://verify.msg91.com/otp-provider.js')
  out.evilScript = await load('https://example.com/x.js')
  try { out.inlineEval = String(eval('1+1')) } catch (e) { out.inlineEval = 'blocked' }
  if (window.Razorpay) {
    try { const rz = new window.Razorpay({ key: 'rzp_test_cspcheck', amount: 100, currency: 'INR' }); rz.open() } catch (e) { out.rzOpen = String(e).slice(0, 80) }
    await new Promise((r) => setTimeout(r, 6000))
    out.rzFrame = Boolean(document.querySelector('iframe.razorpay-checkout-frame, iframe[src*="razorpay"]'))
  }
  return out
})
await page.waitForTimeout(1000)
const inPage = await page.evaluate(() => window.__csp)
console.log(JSON.stringify({ hdr, body1, third, violationsConsole: violations, violationsEvents: inPage, errors }, null, 1))
await browser.close()
