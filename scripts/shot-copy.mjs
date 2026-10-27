// Copy pass shots. node scripts/shot-copy.mjs
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const q = '?plan=free&at=15:10&day=2026-10-14'
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const p = await ctx.newPage()
const shot = (n) => p.screenshot({ path: `shots/copy/${n}.png` })
const txt = async () => (await p.locator('body').innerText()).replace(/\n+/g, ' | ')
const go = async (r, w = 4000) => { await p.goto(`${B}/${r}${q}`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await p.waitForTimeout(w) }
await go('', 6000); await shot('01-onboarding'); console.log('onb', (await txt()).slice(0, 400))
for (const t of [/^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await p.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(900) }
await p.waitForTimeout(1500); await shot('02-home'); console.log('home', (await txt()).slice(0, 500))
await p.mouse.wheel(0, 700); await p.waitForTimeout(700); await shot('03-home-moments')
await go('membership'); await shot('04-membership-top'); console.log('mem', await txt())
await p.mouse.move(195, 600); await p.mouse.wheel(0, 500); await p.waitForTimeout(600); await shot('05-membership-mid')
await p.mouse.wheel(0, 900); await p.waitForTimeout(600); await shot('06-membership-end')
await go('membership/headphones'); await shot('07-claim'); console.log('claim', (await txt()).slice(0, 500))
await go('profile'); await shot('08-profile'); console.log('prof', (await txt()).slice(0, 400))
await b.close()
