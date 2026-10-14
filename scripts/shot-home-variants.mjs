// Home variant shots for a returning user (after onboarding). node scripts/shot-home-variants.mjs
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
await page.goto(`${B}/?at=09:30&day=2026-10-13`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await page.waitForTimeout(6000)
for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/, /^Close$/]) { await page.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1500) }
for (const v of (process.env.V || 'a,b,c,d').split(',')) {
  await page.goto(`${B}/?home=${v}&at=09:30&day=2026-10-13`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(4500)
  await page.screenshot({ path: `shots/theme-a-home-variant-${v}.png` })
  console.log(v, (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 300))
}
await browser.close()
