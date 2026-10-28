// Home premium shots at 390px → shots/next5/home-*.png
import { chromium } from 'playwright'
const B = process.env.BASE || 'http://127.0.0.1:8082'
const OUT = 'shots/next5'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => localStorage.setItem('@praani/headphonesGate', JSON.stringify({ optOut: true, lastShownDay: null })))
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
const wait = (ms) => page.waitForTimeout(ms)
const go = async (at) => { await page.goto(`${B}/?at=${at}&day=2026-10-30`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await wait(4000) }
await go('16:00')
await page.getByText(/Skip for now/i).first().click().catch(() => console.log('no skip'))
await wait(1500)
await page.getByText(/^Continue$/).first().click().catch(() => {})
await wait(1500)
await page.evaluate(() => {
  const now = new Date('2026-10-30T16:00:00'); const log = []
  ;['too-much-to-do', 'before-you-reply', 'just-need-a-reset', 'monday-dread'].forEach((id, i) => {
    const d = new Date(now); d.setDate(d.getDate() - i); d.setHours(15, 10)
    const p = (v) => String(v).padStart(2, '0')
    log.push({ id, day: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, at: d.getTime(), sec: 65, outcome: 'better' })
  })
  localStorage.setItem('praani.resets.v1', JSON.stringify(log))
})
for (const [n, at] of [['morning', '08:30'], ['afternoon', '14:00'], ['dusk', '18:00'], ['night', '22:30']]) {
  await go(at)
  await page.screenshot({ path: `${OUT}/home-${n}.png` })
  console.log('shot', n)
}
await go('14:00')
const scrollTo = async (id) => {
  await page.getByTestId(id).locator('visible=true').first().evaluate((el) => el.scrollIntoView({ block: 'start' })).catch(() => console.log('miss', id))
  await wait(1500)
}
await scrollTo('home-practices')
await page.screenshot({ path: `${OUT}/home-practices.png` })
await scrollTo('home-tool-WorkWords')
await page.screenshot({ path: `${OUT}/home-tools.png` })
await page.mouse.wheel(0, 500)
await wait(1500)
await page.screenshot({ path: `${OUT}/home-scrolled.png` })
await page.mouse.wheel(0, 900)
await wait(1500)
await page.screenshot({ path: `${OUT}/home-scrolled-2.png` })
console.log('done')
await browser.close()
