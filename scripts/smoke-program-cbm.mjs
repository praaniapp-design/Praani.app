// Final pass: brand-new corporate employee journey on fresh storage. Usage: W=390 H=844 AT=09:30 DAY=2026-10-13 TAG=tue node scripts/shot-final-journey.mjs
import { chromium } from 'playwright'
const W = +(process.env.W || 390), H = +(process.env.H || 844)
const AT = process.env.AT || '09:30', DAY = process.env.DAY || '2026-10-13', TAG = process.env.TAG || 'tue'
const FULL = process.env.FULL !== '0'
const B = 'http://localhost:8082'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => {
  const play = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function () { if (window.__fast) this.playbackRate = 16; (window.__media ||= new Set()).add(this); return play.call(this) }
})
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
let n = 0
const words = []
async function snap(name) {
  n++
  const path = `shots/smoke-cbm-${String(n).padStart(2, '0')}-${name}-${TAG}-${W}.png`
  await page.screenshot({ path })
  const t = (await page.locator('body').innerText().catch(() => '')).replace(/\n+/g, ' | ')
  words.push(t)
  console.log(path, '::', t.slice(0, 380))
}
const wait = (ms) => page.waitForTimeout(ms)
async function clickText(re, timeout = 6000) {
  const l = page.getByText(re).locator('visible=true').first()
  await l.click({ timeout }).catch((e) => console.log('  ! click', re, e.message.split('\n')[0]))
  await wait(1300)
}
/** Click the first top-most visible button in the content area (skips tab bar / Skip / Close). */
async function clickFirstOption(skip = /Skip|Close|Back|‹|Not now|Home|Sounds|Moment|Progress|You$/) {
  const box = await page.evaluate(({ H, skip }) => {
    const re = new RegExp(skip)
    for (const el of document.querySelectorAll('[role=button],[role=radio]')) {
      const r = el.getBoundingClientRect()
      if (r.width < 20 || r.height < 20 || r.top < 120 || r.bottom > H - 110) continue
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      if (!top || !el.contains(top)) continue
      const txt = el.innerText.trim()
      if (!txt || re.test(txt)) continue
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, txt }
    }
    return null
  }, { H, skip: skip.source })
  if (!box) { console.log('  ! no option'); return }
  console.log('  → tap', JSON.stringify(box.txt.slice(0, 40)))
  await page.mouse.click(box.x, box.y)
  await wait(1500)
}

// 1 Cold start
await page.goto(`${B}/?at=${AT}&day=${DAY}`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await wait(7000)
await snap('welcome')
await clickText(/^Continue$/)
await snap('welcome-gate')
await clickText(/^Start my first reset$|^Start$/)
await snap('privacy-promise')
await clickText(/^Continue$/)
await wait(1500)
await snap('mind-mood')
await clickFirstOption(); await snap('mind-situation')
await clickFirstOption(); await snap('mind-need')
await clickFirstOption(); await wait(800); await snap('mind-pick')
// play (fast)
await page.evaluate(() => { window.__fast = true })
await clickText(/^Begin/)
await wait(2600)
await snap('reset-playing')
await page.getByTestId('outcome-better').locator('visible=true').first().waitFor({ timeout: 60000 }).catch(() => console.log('  ! no outcome'))
await wait(600)
await snap('outcome')
await page.getByTestId('outcome-better').locator('visible=true').first().click().catch((e) => console.log('  ! better', e.message.split('\n')[0]))
await wait(900)
await snap('that-was-for-me')
await wait(2200)
await snap('earbuds-moment')
const modalUp = await page.getByText(/Not now/).locator('visible=true').count()
await clickText(/Not now/)
await wait(1200)
const inv1 = await page.getByTestId('post-reset-invite').locator('visible=true').count()
await snap('after-earbuds-dismiss')
console.log('CHECK earbuds modal shown:', modalUp > 0, '| invite visible same session (want 0):', inv1)
await page.evaluate(() => { window.__fast = false })
await page.goto(`${B}/resets?at=${AT}&day=${DAY}`, { waitUntil: 'domcontentloaded' }); await wait(5000)
await snap('explore-programs')
await page.goto(`${B}/program/calm-before-meetings-5d`, { waitUntil: 'domcontentloaded' }); await wait(5000)
await snap('cbm-overview')
await page.getByTestId('program-begin').click({ timeout: 6000 }).catch((e) => console.log('  ! pbegin', e.message.split('\n')[0]))
await wait(2500)
await snap('cbm-intro')
const media = await page.evaluate(() => [...(window.__media || [])].map((m) => (m.currentSrc || m.src).split('/').pop()))
console.log('CHECK intro media', JSON.stringify(media), 'cbm intro audio:', media.some((m) => /program-cbm-day1-intro/.test(m)))
await page.evaluate(() => { window.__fast = true; for (const m of window.__media || []) m.playbackRate = 16 })
await page.getByTestId('program-continue').click({ timeout: 40000 }).catch(() => {})
await wait(2600)
await snap('cbm-reset')
await page.getByTestId('program-action').waitFor({ timeout: 60000 }).catch(() => console.log('  ! no action'))
await wait(800)
await snap('cbm-action')
await page.getByTestId('program-better').click({ timeout: 5000 }).catch(() => {})
await wait(1800)
await snap('cbm-day-done')
console.log('PAGE ERRORS', errs.length, errs.slice(0, 4))
await browser.close()
