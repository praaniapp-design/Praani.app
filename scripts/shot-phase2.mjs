import { chromium } from 'playwright'
const W = +(process.env.W || 390), H = +(process.env.H || 844), SUF = process.env.SUF || ''
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => {
  const play = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function () { if (window.__fast) this.playbackRate = 16; return play.call(this) }
})
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
const B = 'http://localhost:8082'
const dump = async (p) => console.log(p, '::', (await page.locator('body').innerText().catch(() => '')).replace(/\n+/g, ' | ').slice(0, 600))
async function snap(path) { await page.screenshot({ path }); await dump(path) }
async function go(url, wait = 4500) { await page.goto(B + url, { waitUntil: 'domcontentloaded', timeout: 180000 }); await page.waitForTimeout(wait) }

// 1. Cold start → Welcome
await go('/', 7000)
await snap(`shots/welcome-v2${SUF}.png`)
for (let i = 0; i < 8; i++) { await page.getByText(/Skip for now|Not now|Continue|Got it/i).first().click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(1000) }
// 2. Home before any reset (first-run home)
await go('/?at=10:00&day=2026-10-12')
await snap(`shots/home-first-run${SUF}.png`)
// 3. First reset end-to-end (fast audio), outcome → post-reset invite → earbuds moment
await go('/moment?at=10:00&day=2026-10-12')
await page.evaluate(() => { window.__fast = true })
await page.getByTestId('reset-begin').click({ timeout: 10000 }).catch((e) => console.log('begin fail', e.message))
await page.waitForTimeout(2500)
await snap(`shots/reset-playing-bed${SUF}.png`)
await page.getByTestId('outcome-better').click({ timeout: 40000 }).catch((e) => console.log('outcome fail', e.message))
await page.waitForTimeout(900)
await snap(`shots/post-reset-invite${SUF}.png`)
await page.waitForTimeout(2200)
await snap(`shots/earbuds-moment${SUF}.png`)
await page.getByText(/^Not now$|^Maybe later$/).first().click({ timeout: 3000 }).catch((e) => console.log('dismiss fail', e.message))
await page.waitForTimeout(800)
await page.evaluate(() => { window.__fast = false })
// 4. Seed some real-shaped history + enrolment, then Home / Explore / Program
await page.evaluate(() => {
  const d = (n) => `2026-10-${String(n).padStart(2, '0')}`
  const ids = ['start-your-day-with-clarity', 'when-the-day-feels-heavy', 'just-need-a-reset', 'before-an-important-meeting']
  const log = JSON.parse(localStorage.getItem('praani.resets.v1') || '[]')
  ;[8, 9, 10, 11].forEach((n, i) => log.unshift({ id: ids[i], day: d(n), at: new Date(2026, 9, n, 11).getTime(), outcome: i === 1 ? 'same' : 'better', sec: 70 }))
  localStorage.setItem('praani.resets.v1', JSON.stringify(log))
  localStorage.setItem('praani.programs.v1', JSON.stringify({ active: 'work-stress-reset-7d', enrollments: { 'work-stress-reset-7d': { programId: 'work-stress-reset-7d', startedAt: new Date(2026, 9, 11, 9).getTime(), days: { 1: { day: d(11), at: new Date(2026, 9, 11, 9).getTime(), outcome: 'better' } } } } }))
})
await go('/?at=10:00&day=2026-10-12')
await snap(`shots/home-v2${SUF}.png`)
await go('/resets?at=10:00&day=2026-10-12')
await snap(`shots/explore-programs${SUF}.png`)
await go('/program/work-stress-reset-7d?at=10:00&day=2026-10-12')
await snap(`shots/program-overview${SUF}.png`)
await page.getByTestId('program-begin').click({ timeout: 8000 }).catch((e) => console.log('pbegin fail', e.message))
await page.waitForTimeout(1800)
await snap(`shots/program-day${SUF}.png`)
await go('/privacy-promise')
await snap(`shots/privacy${SUF}.png`)
await go('/profile', 5000)
await snap(`shots/you-v2${SUF}.png`)
await page.evaluate(() => { const els = [...document.querySelectorAll('div')].filter((d) => /auto|scroll/.test(getComputedStyle(d).overflowY)); const sc = els.sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; sc && sc.scrollTo(0, 99999) })
await page.waitForTimeout(800)
await snap(`shots/you-v2-bottom${SUF}.png`)
await go('/membership', 6000)
await snap(`shots/paywall${SUF}.png`)
await page.screenshot({ path: `shots/paywall-full${SUF}.png`, fullPage: true })
console.log('PAGE ERRORS', errs.length, errs.slice(0, 5))
await browser.close()
