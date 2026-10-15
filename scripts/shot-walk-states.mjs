// Walk saved + denied states. node scripts/shot-walk-states.mjs <tag>
import { chromium } from 'playwright'
const B = 'http://localhost:8082', tag = process.argv[2] || 'a'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const mk = async (init) => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); if (init) await ctx.addInitScript(init); const page = await ctx.newPage(); return { ctx, page } }
const boot = async (page) => { await page.goto(`${B}/?at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await page.waitForTimeout(6000); for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await page.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1200) } await page.goto(`${B}/walk?at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(3500) }
const click = (page, t) => page.getByText(t).locator('visible=true').first().click({ timeout: 4000 }).catch(() => console.log('  ! no', t))
// denied
{ const { ctx, page } = await mk(`window.DeviceMotionEvent = window.DeviceMotionEvent || function(){}; window.DeviceMotionEvent.requestPermission = () => Promise.resolve('denied');`)
  await boot(page); await click(page, /^Start walk$/); await page.waitForTimeout(800); await click(page, /^Start walk$/); await page.waitForTimeout(2500)
  await page.screenshot({ path: `shots/inner/${tag}-27-walk-denied.png` }); console.log('denied ::', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 140)); await ctx.close() }
// saved
{ const { ctx, page } = await mk(); await boot(page); await page.clock.install(); await click(page, /^Start walk$/); await page.waitForTimeout(500); await click(page, /^Start walk$/); await page.waitForTimeout(500)
  await page.clock.runFor(95000); await page.waitForTimeout(800); await page.screenshot({ path: `shots/inner/${tag}-28-walk-running-95s.png` })
  await page.getByLabel('End walk').first().click({ timeout: 3000 }).catch(() => console.log('  ! no end')); await page.clock.runFor(1500); await page.waitForTimeout(1500)
  await page.screenshot({ path: `shots/inner/${tag}-29-walk-saved.png` }); console.log('saved ::', (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 160)); await ctx.close() }
await browser.close()
