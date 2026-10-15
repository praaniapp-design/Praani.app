// Inner/detail screens reachable from Breathe, Desk yoga, Walk, Sounds, Explore. node scripts/shot-inner.mjs [tag]
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const tag = process.argv[2] || 'a'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const errs = []; page.on('pageerror', (e) => errs.push(String(e).slice(0, 120)))
const out = (n) => `shots/inner/${tag}-${n}.png`
const txt = async () => (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 170)
const shot = async (n) => { await page.screenshot({ path: out(n) }); console.log(n, '::', await txt()) }
const click = async (t, o = {}) => page.getByText(t, o).locator('visible=true').first().click({ timeout: 4000 }).catch(() => console.log('  ! no', t))
await page.goto(`${B}/?at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await page.waitForTimeout(6000)
for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await click(t); await page.waitForTimeout(1200) }
const go = async (p, wait = 3500) => { await page.goto(`${B}/${p}?at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(wait) }
// Breathe
await go('breathe/technique/box'); await shot('01-breathe-detail')
await go('breathe/box?durationSec=120'); await shot('02-breathe-pre')
await page.getByRole('button', { name: 'Start' }).first().click({ timeout: 4000 }).catch(() => console.log('  ! no start')); await page.waitForTimeout(3500); await shot('03-breathe-active')
await page.waitForTimeout(9000); await shot('04-breathe-active-later')
// Walk
await go('walk'); await click(/^Start walk$/); await page.waitForTimeout(2500); await shot('05-walk-pre')
await click(/^Start walk$/); await page.waitForTimeout(4000); await shot('06-walk-active')
// Sounds
await go('sound'); await click(/^Rain$/); await page.waitForTimeout(2500); await shot('07-sound-player')
// Desk yoga
await go('video'); await click(/^Open$/); await page.waitForTimeout(2500); await shot('08-desk-course')
await click(/^(Begin|Continue)$/); await page.waitForTimeout(4000); await shot('09-desk-player')
// Explore -> program -> reset
await go('explore'); await shot('10-explore')
await go('program/work-stress-reset-7d'); await click(/^Start Day 1$/); await page.waitForTimeout(3000); await shot('11-program-intro')
await click(/^(Begin|Start|Play)/); await page.waitForTimeout(4000); await shot('12-program-reset')
await go('resets'); await click(/Get the Afternoon Back/); await page.waitForTimeout(4000); await shot('13-explore-reset-playing')
console.log('errors', errs)
await browser.close()
