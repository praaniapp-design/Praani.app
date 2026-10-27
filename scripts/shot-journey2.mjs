// After-reset → why-subscribe → membership → details. node scripts/shot-journey2.mjs [tag]
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const tag = process.argv[2] || 'a'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const shot = async (n) => { await page.screenshot({ path: `shots/journey/${tag}-${n}.png` }); console.log(n, '::', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 260)) }
const click = async (t) => page.getByText(t).locator('visible=true').first().click({ timeout: 4000 }).then(() => true).catch(() => { console.log('  ! no', String(t)); return false })
await page.goto(`${B}/?plan=free&at=10:15&day=2026-10-14`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await page.waitForTimeout(5000)
await click(/^Start my first reset$/); await page.waitForTimeout(1000); await click(/^Continue$/); await page.waitForTimeout(1000); await click(/^Skip for now$/); await page.waitForTimeout(1500)
await click(/^Begin/); await page.waitForTimeout(3000)
await page.waitForTimeout(72000); await shot('09-outcome')
await click(/^Better$/); await page.waitForTimeout(3500); await shot('10-after-better')
await page.waitForTimeout(2500); await shot('11-after-moment')
await click(/See membership|Free earbuds|Join/); await page.waitForTimeout(2500); await shot('12-membership')
await page.evaluate(() => document.querySelector('[data-testid]')); 
await click(/^Continue$/); await page.waitForTimeout(1800); await shot('13-details')
await browser.close()
