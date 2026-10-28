// Next-5 kit screenshots at 390px. BASE defaults to http://127.0.0.1:8082 (serve dist -s).
//   node scripts/shot-next5.mjs → shots/next5/*.png
import { chromium } from 'playwright'
import fs from 'fs'
const B = process.env.BASE || 'http://127.0.0.1:8082'
const OUT = 'shots/next5'
fs.mkdirSync(OUT, { recursive: true })
const only = process.argv[2]
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => localStorage.setItem('@praani/headphonesGate', JSON.stringify({ optOut: true, lastShownDay: null })))
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
page.on('pageerror', (e) => console.log('ERR', String(e)))
const wait = (ms) => page.waitForTimeout(ms)
const shot = async (name, full = false) => {
  if (only && !name.startsWith(only)) return
  await wait(1300)
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full })
  console.log('shot', name)
}
const tap = async (id) => {
  await page.getByTestId(id).locator('visible=true').first().click({ timeout: 6000 }).catch(() => console.log('miss', id))
  await wait(900)
}
const fill = async (id, v) => page.getByTestId(id).locator('visible=true').first().fill(v).catch(() => console.log('miss', id))
const go = async (path, at = '16:00') => {
  await page.goto(`${B}/${path}${path.includes('?') ? '&' : '?'}at=${at}&day=2026-10-30`, { waitUntil: 'domcontentloaded', timeout: 120000 })
  await wait(3500)
}
await go('')
await page.getByText(/Skip for now/i).first().click().catch(() => console.log('no skip'))
await wait(1500)
await page.getByText(/^Continue$/).first().click().catch(() => console.log('no continue'))
await wait(2000)
await page.evaluate(() => {
  const now = Date.now()
  const day = (o) => {
    const d = new Date(now - o * 864e5)
    const p = (v) => String(v).padStart(2, '0')
    return [d, `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`]
  }
  const ci = []
  const vals = [[3, 3], [4, 4], [2, 2], [4, 3], [5, 4], [3, 4], [2, 1], [4, 4], [3, 3], [4, 5]]
  vals.forEach(([m, e], i) => { const [d, k] = day(i + 1); ci.push({ day: k, at: d.getTime(), mood: m, energy: e }) })
  localStorage.setItem('praani.next.checkins.v1', JSON.stringify(ci))
  const sl = [6.5, 7, 5, 7.5, 6, 8].map((h, i) => { const [d, k] = day(i + 1); return { day: k, at: d.getTime(), hours: h, quality: h >= 7 ? 3 : h >= 6 ? 2 : 1 } })
  localStorage.setItem('praani.next.sleep.v1', JSON.stringify(sl))
})
await go('')
await shot('00-home', true)
if (!only || only === 'home') {
  const el = page.getByTestId('home-practices').locator('visible=true').first()
  await el.scrollIntoViewIfNeeded()
  await wait(1500)
  await page.screenshot({ path: `${OUT}/home-practices.png` })
  console.log('shot home-practices')
  await page.getByTestId('home-tool-WorkWords').locator('visible=true').first().scrollIntoViewIfNeeded().catch(() => {})
  await wait(1000)
  await page.screenshot({ path: `${OUT}/home-tools.png` })
}
await go('trust')
await shot('01-trust')
await shot('01b-trust-full', true)
await go('membership')
await shot('02-paywall', true)
await go('words')
await shot('03-words-pick')
await tap('words-mode-no')
await fill('words-what', 'the weekend client report')
await fill('words-offer', 'review the draft on Monday morning')
await shot('04-words-no', true)
await go('words')
await tap('words-mode-soften')
await fill('words-raw', "Why haven't you sent the numbers yet?? I need them ASAP!! This is UNACCEPTABLE, you always do this.")
await shot('05-words-soften', true)
await go('sleep', '23:40')
await shot('06-sleep')
await tap('sleep-cant-btn')
await shot('07-sleep-cant', true)
await go('sleep')
await tap('sleep-wind-btn')
await tap('wind-start')
await wait(2500)
await shot('08-sleep-wind-running')
await go('sleep')
await tap('sleep-shift-btn')
await shot('09-sleep-shift', true)
await go('sleep')
await tap('sleep-log-btn')
await shot('10-sleep-log', true)
await go('focus')
await shot('11-focus', true)
await tap('focus-50')
await wait(2500)
await shot('12-focus-running')
await go('check-in')
await shot('13-checkin', true)
await tap('mood-4')
await tap('energy-3')
await shot('14-checkin-done')
await tap('checkin-burnout')
for (let q = 0; q < 6; q++) await tap(`bq-${q}-${q < 3 ? 3 : 2}`)
await shot('15-burnout-qs', true)
await tap('burnout-see')
await shot('16-burnout-result', true)
await go('profile')
await shot('17-profile', true)
await browser.close()
