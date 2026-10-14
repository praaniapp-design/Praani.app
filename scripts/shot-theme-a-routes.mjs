// Every reachable route at 390px after onboarding, viewport + full scroll. node scripts/shot-theme-a-routes.mjs
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const R = (process.env.R || 'breathe,walk,video,yoga,sound,listen,clear-head,habits,checkin,mood-journey,daily-flow,reset,explore,membership,membership/headphones,profile/about,privacy-promise,legal/privacy,stats,profile,mind,moment,resets,program/work-stress-reset-7d,program/calm-before-meetings,program/switch-off-after-work-5d,program/confidence-at-work-7d,nope-404').split(',')
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
await page.goto(`${B}/?at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await page.waitForTimeout(6000)
for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await page.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1500) }
for (const r of R) {
  await page.goto(`${B}/${r}?at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(4000)
  const n = r.replace(/\//g, '_')
  await page.screenshot({ path: `shots/theme-a-route-${n}.png` })
  // Full-page: measure the real scroll container, grow the viewport to fit it, capture, restore.
  const extra = await page.evaluate(() => { const els = [...document.querySelectorAll('div')].filter((d) => /auto|scroll/.test(getComputedStyle(d).overflowY) && d.scrollHeight > d.clientHeight + 40); const sc = els.sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; return sc ? sc.scrollHeight - sc.clientHeight : 0 })
  if (extra > 0) {
    await page.setViewportSize({ width: 390, height: Math.min(6000, 844 + extra) })
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `shots/theme-a-route-${n}-full.png` })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForTimeout(500)
  }
  const lum = await page.evaluate(() => { let light = 0; for (const el of document.querySelectorAll('div')) { const r = el.getBoundingClientRect(); if (r.width < 120 || r.height < 60 || r.bottom < 0 || r.top > innerHeight) continue; const c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g); if (!c) continue; const [R, G, Bc, A = 1] = c.map(Number); if (A > 0.5 && 0.2126 * R + 0.7152 * G + 0.0722 * Bc > 170) light++ } return light })
  console.log(r, 'lightBlocks=' + lum, '::', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 160))
}
// Desk yoga course detail + player (reached by tapping, not a URL).
if (!process.env.R || process.env.R.includes('desk')) {
  await page.goto(`${B}/video?at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(4000)
  await page.getByText(/^Open$/).locator('visible=true').first().click({ timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(2500)
  await page.screenshot({ path: 'shots/theme-a-route-desk-course.png' })
  console.log('desk-course ::', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 200))
  await page.getByText(/^(Begin|Continue)$/).locator('visible=true').first().click({ timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(4000)
  await page.screenshot({ path: 'shots/theme-a-route-desk-player.png' })
  console.log('desk-player ::', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 200))
}
await browser.close()
