// New-person onboarding walk at 390px → shots/onboarding/<PREFIX>-*.png. Never sends an OTP.
import { chromium } from 'playwright'
import fs from 'fs'
const B = process.env.BASE || 'http://127.0.0.1:8082'
const P = process.env.PREFIX || 'after'
const OUT = 'shots/onboarding'
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const errs = []
const calls = []
page.on('pageerror', (e) => errs.push(String(e)))
page.on('request', (r) => { const u = r.url(); if (/functions\/v1|msg91|razorpay/i.test(u)) calls.push(`${r.method()} ${u.replace(/\?.*/, '')}`) })
// Block anything that could send an SMS.
await page.route(/msg91|control\.msg91|sendOtp/i, (r) => r.abort())
const wait = (ms) => page.waitForTimeout(ms)
const shot = async (n, full = false) => { await wait(1300); await page.screenshot({ path: `${OUT}/${P}-${n}.png`, fullPage: full }); console.log('shot', n) }
const tap = async (sel) => {
  const l = typeof sel === 'string' ? page.getByTestId(sel) : page.getByText(sel)
  await l.locator('visible=true').first().click({ timeout: 6000 }).catch(() => console.log('miss', String(sel)))
  await wait(900)
}
await page.goto(`${B}/?utm_source=poster&utm_medium=qr&utm_campaign=oct-launch`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await wait(4000)
await shot('01-first-open')
await page.mouse.wheel(0, 500); await shot('02-welcome-fields')
// no name typed (Skip must not save a lead)
await page.getByLabel(/mobile/i).first().fill('9483716205').catch(() => console.log('miss mobile'))
await shot('03-typing')
await page.getByLabel(/mobile/i).first().fill('').catch(()=>{}); await tap(/Skip for now/i); await shot('04-after-skip')
await tap(/^Continue$/); await shot('05-home-guest')
await page.goto(`${B}/membership`, { waitUntil: 'domcontentloaded' }); await wait(4000); await shot('06-paywall'); await shot('07-paywall-full', true)
console.log('calls', [...new Set(calls)].join('\n'))
console.log('ls', await page.evaluate(() => Object.keys(localStorage).filter((k) => /utm|lead|consent|install/i.test(k)).join(',')))
console.log('errors', errs.length, errs.slice(0, 3))
await browser.close()
