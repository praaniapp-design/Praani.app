// Home v2 screenshots (QA). Usage:
//  STATE=fresh|active W=390 H=844 AT=16:00 OUT=shots/home-v2/x.png FULL=1 node scripts/shot-home-v2.mjs
// Serves are expected at BASE (default http://127.0.0.1:8082). "active" seeds a real-looking local reset log.
import { chromium } from 'playwright'
const W = +(process.env.W || 390),
  H = +(process.env.H || 844)
const AT = process.env.AT || '16:00',
  DAY = process.env.DAY || '2026-10-27'
const OUT = process.env.OUT || 'shots/home-v2/home.png'
const B = process.env.BASE || 'http://127.0.0.1:8082'
const MODE = process.env.STATE || 'fresh'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: +(process.env.DPR || 2),
  reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference',
})
const page = await ctx.newPage()
if (process.env.QS && /voiceqa/.test(process.env.QS))
  await page.addInitScript(() => {
    history.replaceState = () => {}
    history.pushState = () => {}
  }) // keep ?voiceqa=1 for QA
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
await page.goto(`${B}/?at=${AT}&day=${DAY}${process.env.QS || ''}`, {
  waitUntil: 'domcontentloaded',
  timeout: 120000,
})
await page.waitForTimeout(4000)
if (MODE === 'active') {
  await page.evaluate(
    ({ DAY }) => {
      const d = (n) => {
        const x = new Date(DAY + 'T12:00:00')
        x.setDate(x.getDate() - n)
        const p = (v) => String(v).padStart(2, '0')
        return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`
      }
      const ids = [
        'joining-in-a-minute',
        'between-back-to-back-meetings',
        'after-the-meeting-ends',
        'on-the-way-home',
      ]
      const log = []
      ;[3, 2, 1, 0].forEach((n, i) =>
        log.push({
          id: ids[i],
          day: d(n),
          at: Date.now() - n * 864e5,
          outcome: i === 2 ? 'same' : 'better',
          sec: 60,
        })
      )
      localStorage.setItem('praani.resets.v1', JSON.stringify(log))
    },
    { DAY }
  )
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(4000)
}
const tap = async (re, t = 5000) => {
  await page
    .getByText(re)
    .locator('visible=true')
    .first()
    .click({ timeout: t })
    .catch(() => {})
  await page.waitForTimeout(1300)
}
await tap(/^Continue$/)
await tap(/^Start my first reset$|^Start$/)
await tap(/^Continue$/)
await tap(/Skip for now/i)
await page.waitForTimeout(1500)
const tab = page.getByRole('tab', { name: /Home/i })
if ((await tab.count()) > 0)
  await tab
    .first()
    .click()
    .catch(() => {})
await page.waitForTimeout(3000)
await page.screenshot({ path: OUT })
if (process.env.FULL) {
  const SC = +(process.env.SCROLL || 0)
  const info = await page.evaluate((SC) => {
    const els = [...document.querySelectorAll('div')].filter(
      (e) =>
        e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY)
    )
    const e = els.sort((a, b) => b.scrollHeight - a.scrollHeight)[0]
    if (!e) return null
    const out = { sh: e.scrollHeight, ch: e.clientHeight }
    e.scrollTop = SC ? SC : e.scrollHeight
    return out
  }, SC)
  await page.waitForTimeout(900)
  await page.screenshot({ path: OUT.replace('.png', '-scrolled.png') })
  console.log('scroll', info)
}
console.log(
  'TEXT:',
  (
    await page
      .locator('body')
      .innerText()
      .catch(() => '')
  )
    .replace(/\n+/g, ' | ')
    .slice(0, +(process.env.TEXTLEN || 700))
)
console.log('ERRS', errs.slice(0, 3))
await browser.close()
