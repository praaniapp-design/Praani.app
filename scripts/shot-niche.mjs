// Niche items: workday moments, reminders, offline, help, privacy. node scripts/shot-niche.mjs
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const q = '?plan=free&at=15:10&day=2026-10-14'
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ctx.grantPermissions(['notifications'], { origin: B }).catch(() => {})
const p = await ctx.newPage()
const shot = (n) => p.screenshot({ path: `shots/niche/${n}.png` })
const txt = async () => (await p.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 260)
const click = (t) => p.getByText(t).locator('visible=true').first().click({ timeout: 4000 }).then(() => true).catch(() => { console.log('  ! no', String(t)); return false })
await p.goto(`${B}/${q}`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await p.waitForTimeout(5000)
for (const t of [/^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await click(t); await p.waitForTimeout(900) }
await p.waitForTimeout(1500); await shot('01-home-top'); await p.mouse.wheel(0, 700); await p.waitForTimeout(700); await shot('02-home-moments')
const go = async (r, w = 3500) => { await p.goto(`${B}/${r}${q}`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(w) }
await go('reminders'); await shot('03-reminders-off'); console.log('rem', await txt())
await p.getByLabel('Reminder 1 off').first().click().catch(() => console.log('  ! toggle')); await p.waitForTimeout(1200)
await p.getByLabel('15 minutes later').first().click().catch(() => {}); await p.waitForTimeout(500); await shot('04-reminders-on'); console.log('rem2', await txt())
await go('/', 1000).catch(() => {})
await go('', 4500); await shot('05-home-reminder-card'); console.log('home', await txt())
await go('offline'); await shot('06-offline'); await click(/Save all/); await p.waitForTimeout(6000); await shot('07-offline-saved'); console.log('off', await txt())
await go('help'); await shot('08-help'); await p.mouse.wheel(0, 900); await p.waitForTimeout(500); await shot('09-help-b')
await go('privacy-promise'); await shot('10-privacy'); await p.mouse.wheel(0, 900); await p.waitForTimeout(500); await shot('11-privacy-b')
await go('membership/headphones'); await shot('13-claim'); console.log('claim', await txt())
await go('profile'); await p.mouse.wheel(0, 500); await p.waitForTimeout(500); await shot('12-you')
await b.close()
