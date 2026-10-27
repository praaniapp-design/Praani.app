// Full-fledged pass: screenshot + scroll/overflow/banned-word check of every new screen at 390px.
// node scripts/shot-fullfledged.mjs   (needs the web build served on :8082)
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const dir = 'shots/fullfledged'
const bad = [/reimburs/i, /\bbank\b/i, /lind[a]/i, /medit[o]/i, /youtube/i, /undefined|\bNaN\b/, /1,?500/, /meditat/i]
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(String(e).slice(0, 140)))
let fail = 0
const seed = (log) => page.addInitScript((l) => { if (!localStorage.getItem('__seeded')) { localStorage.setItem('praani.resets.v1', JSON.stringify(l)); localStorage.setItem('__seeded', '1') } }, log)
const go = async (u, w = 3500) => { await page.goto(`${B}${u}`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForTimeout(w) }
const check = async (name) => {
  const res = await page.evaluate(async () => {
    const sc = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]
    let reached = true
    if (sc) { for (let y = 0; y <= sc.scrollHeight; y += 500) { sc.scrollTop = y; await new Promise((r) => setTimeout(r, 60)) } reached = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4; sc.scrollTop = 0 }
    return { overflowX: document.documentElement.scrollWidth > window.innerWidth + 1, reached, text: document.body.innerText }
  })
  const hits = bad.filter((re) => re.test(res.text)).map(String)
  const ok = !res.overflowX && res.reached && !hits.length
  if (!ok) fail++
  console.log(ok ? 'OK  ' : 'FAIL', name, res.overflowX ? 'overflowX' : '', res.reached ? '' : 'bottom-unreachable', hits.join(' '))
}
const shot = async (name) => { await page.screenshot({ path: `${dir}/${name}.png` }); await check(name) }
const Q = '?at=15:30&plan=free'
// onboarding skip
await go(`/${Q}&day=2026-10-14`, 6000)
for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await page.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(900) }
// 1. reminders
await go(`/reminders${Q}&day=2026-10-14`); await shot('01-reminders-defaults')
await page.getByLabel('Reminder 2 off').first().click().catch(() => {}); await page.waitForTimeout(800); await shot('02-reminders-on')
// 2. week card: seed a week (Mon 12 - Thu 15 Oct) and open on Friday 16
const log = [
  { id: 'when-you-feel-drained', day: '2026-10-12', at: 1, outcome: 'better', moodBefore: 'drained', sec: 70 },
  { id: 'too-much-to-do', day: '2026-10-13', at: 2, outcome: 'better', moodBefore: 'overwhelmed', sec: 80 },
  { id: 'just-need-a-reset', day: '2026-10-14', at: 3, outcome: 'same', moodBefore: 'drained', sec: 60 },
  { id: 'when-you-feel-drained', day: '2026-10-15', at: 4, outcome: 'better', moodBefore: 'drained', sec: 75 },
]
await seed(log)
await go(`/${Q}&day=2026-10-16`, 5000); await shot('03-home-friday-week-card')
await go(`/stats${Q}&day=2026-10-16`, 4500); await shot('04-progress-week-card')
// empty state: one reset only
await page.evaluate(() => localStorage.setItem('praani.resets.v1', JSON.stringify([{ id: 'just-need-a-reset', day: '2026-10-15', at: 1 }])))
await go(`/stats${Q}&day=2026-10-16`, 4500); await shot('05-progress-week-card-empty')
// 4. support
await go(`/support${Q}&day=2026-10-14`); await shot('06-support')
await page.getByTestId('faq-1').click().catch(() => {}); await page.waitForTimeout(600); await shot('07-support-faq-open')
// 5. privacy summary
await go(`/privacy-promise${Q}&day=2026-10-14`); await shot('08-privacy-summary')
// 6. share link: free opens the reset, paid is unavailable
await go(`/r/just-need-a-reset${Q}&day=2026-10-14`, 5000); await shot('09-shared-link-opens-free-reset')
await go(`/r/after-you-read-your-rating${Q}&day=2026-10-14`); await shot('10-shared-link-unavailable')
// resets library (packs stay hidden while their audio does not exist)
await go(`/resets${Q}&day=2026-10-14`); await shot('11-resets-library-no-pack-yet')
console.log('screens checked, failed:', fail, '| page errors:', errs.length, errs.slice(0, 3).join(' | '))
await browser.close()
