// Enterprise 8 at 390px → shots/enterprise8/*.png  (BASE: serve dist -s on 8082)
import { chromium } from 'playwright'
import fs from 'fs'
const B = process.env.BASE || 'http://127.0.0.1:8082'
const OUT = 'shots/enterprise8'
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
const wait = (ms) => page.waitForTimeout(ms)
const shot = async (name, full = false) => { await wait(1400); await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full }); console.log('shot', name) }
const tap = async (sel) => {
  const l = typeof sel === 'string' ? page.getByTestId(sel) : page.getByText(sel)
  await l.locator('visible=true').first().click({ timeout: 6000 }).catch(() => console.log('miss', String(sel)))
  await wait(900)
}
const go = async (path) => { await page.goto(`${B}/${path}`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await wait(3200) }
const scroll = async (y) => { await page.mouse.move(195, 500); await page.mouse.wheel(0, y); await wait(700) }
await go('')
await tap('welcome-try-now'); await tap('moment-feel-overwhelmed'); await wait(1200)
await tap(/^Stop$/); await tap(/Skip for now/i); await tap(/^Continue$/); await wait(1200)
await page.evaluate(() => {
  const p = (v) => String(v).padStart(2, '0'); const now = Date.now(); const l = []
  ;[[4, 3], [3, 3], [2, 2], [4, 4], [3, 2]].forEach(([m, e], i) => { const d = new Date(now - (i + 1) * 864e5)
    l.push({ day: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, at: d.getTime(), mood: m, energy: e }) })
  localStorage.setItem('praani.next.checkins.v1', JSON.stringify(l))
})
await go('trust'); await shot('01-trust-top'); await scroll(650); await shot('02-trust-notice-consent'); await tap('notice-1'); await scroll(500); await shot('03-trust-consent')
await go('security'); await shot('04-security')
await go('profile/data'); await shot('05-manage-data')
await go('check-in'); await tap('mood-1'); await tap('energy-2'); await wait(800); await scroll(450); await shot('06-checkin-low-telemanas')
await go('self-check'); await shot('07-selfcheck-home')
await tap('start-who5'); for (let i = 0; i < 5; i++) await tap(`sc-${i}-1`); await shot('08-who5-questions'); await tap('selfcheck-see'); await shot('09-who5-result-low'); await scroll(500); await shot('10-who5-result-help')
await go('self-check'); await tap('start-phq4'); for (let i = 0; i < 4; i++) await tap(`sc-${i}-0`); await tap('selfcheck-see'); await shot('11-phq4-result-good')
await go('stretches'); await shot('12-stretches'); await scroll(500); await shot('13-stretches-breaks')
await go('stretches'); await tap('stretch-card-neck'); await wait(2500); await shot('14-stretch-detail')
await go('stretches'); await scroll(500); await tap('break-start-eyes'); await wait(3000); await shot('15-eye-break')
await go('desk'); await shot('16-desk-body')
await go('stats'); await shot('17-progress-trend')
await go('recap'); await tap('recap-month'); await shot('18-recap-month')
await go('reminders'); await shot('19-reminders-push')
await go(''); await shot('20-home'); await scroll(900); await shot('21-home-tools')
console.log('errors', errs.length, errs.slice(0, 3))
await browser.close()
