// Home screenshots for a returning user across times of day (the hero changes with the hour).
//   node scripts/shot-home-variants.mjs            (needs the web app served at BASE, default http://localhost:8082)
//   T=09:30,22:30 BASE=http://127.0.0.1:4173 node scripts/shot-home-variants.mjs
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const B = process.env.BASE || 'http://localhost:8082'
const DAY = process.env.DAY || '2026-10-27'
const TIMES = (process.env.T || '07:30,13:30,18:30,22:30').split(',')
mkdirSync('shots', { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
await page.goto(`${B}/?at=${TIMES[0]}&day=${DAY}`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await page.waitForTimeout(6000)
// Walk through first-run screens if they appear.
for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/, /^Close$/]) {
  await page.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {})
  await page.waitForTimeout(1500)
}
for (const at of TIMES) {
  await page.goto(`${B}/?at=${at}&day=${DAY}`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(4500)
  const file = `shots/home-v3-${at.replace(':', '')}.png`
  await page.screenshot({ path: file })
  console.log(at, file, (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 300))
}
await browser.close()
