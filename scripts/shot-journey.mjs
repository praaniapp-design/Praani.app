// First-run journey walk. node scripts/shot-journey.mjs [tag]
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const tag = process.argv[2] || 'a'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
let taps = 0
const shot = async (n) => { await page.screenshot({ path: `shots/journey/${tag}-${n}.png` }); console.log(n, `(taps so far ${taps})`, '::', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 230)) }
const click = async (t, o = {}) => { const ok = await page.getByText(t, o).locator('visible=true').first().click({ timeout: 4000 }).then(() => true).catch(() => false); if (ok) taps++; else console.log('  ! no', String(t)); return ok }
await page.goto(`${B}/?at=10:15&day=2026-10-14&plan=free`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await page.waitForTimeout(5000); await shot('01-first-open')
for (let i = 2; i <= 6; i++) {
  const btn = page.getByRole('button').locator('visible=true')
  const names = await btn.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent.trim()).filter(Boolean).slice(0, 6))
  console.log('   buttons:', names.join(' / '))
  const primary = names.find((n) => /continue|start|begin|next|get started|skip/i.test(n))
  if (!primary) break
  await click(primary, { exact: false }); await page.waitForTimeout(1800); await shot(`0${i}-step`)
}
await page.waitForTimeout(1500); await shot('07-home')
await click(/Begin/); await page.waitForTimeout(4000); await shot('08-first-reset-playing')
await page.waitForTimeout(1000)
await browser.close()
