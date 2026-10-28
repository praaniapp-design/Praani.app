// You / Sounds / Progress rebuild at 390px → shots/rebuild-oct28/*.png  (BASE: serve dist -s on 8082)
import { chromium } from 'playwright'
import fs from 'fs'
const B = process.env.BASE || 'http://127.0.0.1:8082'
const OUT = 'shots/rebuild-oct28'
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
const wait = (ms) => page.waitForTimeout(ms)
const shot = async (name, full = false) => { await wait(1500); await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full }); console.log('shot', name) }
const tap = async (sel) => {
  const l = typeof sel === 'string' ? page.getByTestId(sel) : page.getByText(sel)
  await l.locator('visible=true').first().click({ timeout: 6000 }).catch(() => console.log('miss', String(sel)))
  await wait(1200)
}
const go = async (path) => { await page.goto(`${B}/${path}`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await wait(3500) }
await go('')
await tap('welcome-try-now'); await tap('moment-feel-overwhelmed'); await wait(1500)
await tap(/^Stop$/); await tap(/Skip for now/i); await tap(/^Continue$/); await wait(1500)
await go('stats'); await shot('01-progress-empty')
await page.evaluate(() => {
  const now = Date.now(); const log = []
  const ids = ['too-much-to-do', 'before-you-reply', 'too-much-to-do', 'when-you-feel-drained']
  ids.forEach((id, i) => { const d = new Date(now - i * 864e5); const p = (v) => String(v).padStart(2, '0')
    log.push({ id, day: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, at: d.getTime(), sec: 65, outcome: i % 2 ? 'same' : 'better' }) })
  localStorage.setItem('praani.resets.v1', JSON.stringify(log))
})
await go('stats'); await shot('02-progress-with-use', true)
await go('profile'); await shot('03-you-top'); await shot('04-you-full', true)
await go('sound'); await shot('sounds-v2-1-top')
await page.mouse.wheel(0, 700); await shot('sounds-v2-2-grid')
await page.mouse.wheel(0, 900); await shot('sounds-v2-3-sleep')
await go('sound'); await tap('sound-rain'); await wait(2500); await tap('sound-timer-30'); await shot('sounds-v2-4-playing')
await page.mouse.wheel(0, 500); await shot('sounds-v2-5-playing-controls')
console.log('errors', errs.length, errs.slice(0, 3))
await browser.close()
