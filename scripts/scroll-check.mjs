// Every-screen scroll check at 390px: horizontal overflow, bottom reachable, banned words, undefined/NaN, page errors.
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const R = (process.env.R || 'home,breathe,breathe/technique/box,walk,yoga,sound,listen,clear-head,habits,checkin,mood-journey,daily-flow,reset,explore,membership,membership/headphones,profile/about,privacy-promise,legal/privacy,legal/terms,legal/refund,legal/shipping,stats,profile,mind,moment,resets,program/work-stress-reset-7d,program/calm-before-meetings,nope-404,yoga/course/morning-flow,yoga/journey/starter-5,yoga/pose/archer').split(',')
const bad = [/reimburs/i, /\bbank\b/i, /lind[a]/i, /medit[o]/i, /youtube/i, /undefined|\bNaN\b/, /1,?500/, /meditat/i]
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(String(e).slice(0, 120)))
await page.goto(`${B}/?at=15:30&day=2026-10-14&plan=free`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await page.waitForTimeout(6000)
for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await page.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1000) }
let fail = 0
for (const r of R) {
  await page.goto(`${B}/${r === 'home' ? '' : r}?at=15:30&day=2026-10-14&plan=free`, { waitUntil: 'domcontentloaded', timeout: 120000 }).catch(() => {})
  await page.waitForTimeout(2500)
  const res = await page.evaluate(async () => {
    const sc = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]
    let reached = true
    if (sc) { for (let y = 0; y <= sc.scrollHeight; y += 500) { sc.scrollTop = y; await new Promise((r) => setTimeout(r, 60)) } reached = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4 }
    return { overflowX: document.documentElement.scrollWidth > window.innerWidth + 1, reached, text: document.body.innerText }
  })
  const hits = bad.filter((re) => re.test(res.text)).map(String)
  const ok = !res.overflowX && res.reached && !hits.length
  if (!ok) fail++
  console.log(ok ? 'OK  ' : 'FAIL', r, res.overflowX ? 'overflowX' : '', res.reached ? '' : 'bottom-unreachable', hits.join(' '))
}
console.log('screens:', R.length, 'failed:', fail, 'page errors:', errs.length, errs.slice(0, 2).join(' | '))
await browser.close()
