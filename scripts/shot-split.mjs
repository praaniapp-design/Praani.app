// Free/paid split screens (locked states). Needs a build with paywall env + ?plan=free. node scripts/shot-split.mjs
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const q = '?plan=free&at=15:30&day=2026-10-14'
const shot = (n) => page.screenshot({ path: `shots/split/${n}.png` })
const txt = async () => (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 200)
const click = async (t) => page.getByText(t).locator('visible=true').first().click({ timeout: 4000 }).catch(() => console.log('  ! no', String(t)))
await page.goto(`${B}/${q}`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await page.waitForTimeout(6000)
for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await click(t); await page.waitForTimeout(1000) }
const go = async (p, w = 3500) => { await page.goto(`${B}/${p}${q}`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(w) }
await go('membership'); await shot('01-membership'); console.log('membership', await txt())
await page.evaluate(() => window.scrollTo(0, 600)); await shot('01b-membership-scroll')
await go('resets'); await shot('02-explore-top')
await page.mouse.wheel(0, 700); await page.waitForTimeout(600); await shot('03-explore-locked-rows')
await go('resets'); await click(/Saying No Clearly|When Everyone Wants It Now/); await page.waitForTimeout(2500); await shot('04-locked-tap-opens-membership'); console.log('tap', await txt())
await go('program/work-stress-reset-7d'); await shot('05-program-wsr'); console.log('wsr', await txt())
await go('program/confidence-at-work-7d'); await shot('06-program-caw-locked'); console.log('caw', await txt())
await go('program/focus-and-start-5d'); await shot('07-program-focus'); console.log('focus', await txt())
await go('mind'); await click(/Overwhelmed|Drained|Stuck/); await page.waitForTimeout(1200); await shot('08-mind-step2')
await go('video'); await shot('09-desk-hub'); await page.mouse.wheel(0, 900); await page.waitForTimeout(600); await shot('10-desk-hub-sessions')
await click(/See all/); await page.waitForTimeout(500); await page.mouse.wheel(0, 900); await shot('11-desk-hub-all')
await go('video'); await click(/^Open$/); await page.waitForTimeout(2500); await shot('12-desk-playlist')
await browser.close()
