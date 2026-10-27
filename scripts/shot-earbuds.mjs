// Earbuds gift card screens at 390px. node scripts/shot-earbuds.mjs (app on :8082). Writes shots/earbuds/.
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const q = '?at=11:00&day=2026-10-15'
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => localStorage.setItem('@praani/headphonesGate', JSON.stringify({ optOut: true, lastShownDay: null })))
const p = await ctx.newPage()
const errs = []
p.on('pageerror', (e) => errs.push(String(e).slice(0, 160)))
const txt = async () => (await p.locator('body').innerText()).replace(/\n+/g, ' | ')
const go = async (r, extra = '') => { await p.goto(`${B}/${r}${q}${extra}`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await p.waitForTimeout(5000) }
const all = []
const shot = async (n, full) => { await p.screenshot({ path: `shots/earbuds/${n}.png`, fullPage: !!full }); const t = await txt(); all.push(t); console.log(n, '::', t.slice(0, 300)) }
await go(''); for (const t of [/^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await p.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(600) }
await go('membership'); await shot('01-membership')
await p.mouse.wheel(0, 500); await p.waitForTimeout(600); await shot('02-membership-scrolled')
await go('membership', '&preview=postpay'); await shot('03-welcome-kit')
await p.mouse.wheel(0, 400); await p.waitForTimeout(600); await shot('04-welcome-kit-scrolled')
const joined = all.join(' ')
for (const re of [/1,?500/, /worth/i, /reimburs/i, /\bbank\b/i, /31 March/i, /undefined|NaN/]) if (re.test(joined)) console.log('!! found', re)
console.log('page errors:', errs.length, errs.slice(0, 3))
await b.close()
