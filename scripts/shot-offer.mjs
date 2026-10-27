// Earbuds-first offer screens. node scripts/shot-offer.mjs [tag]
import { chromium } from 'playwright'
const tag = process.argv[2] || 'b'
const B = 'http://localhost:8082'
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage()
const out = (n) => `shots/journey/${tag}-${n}.png`
const click = (t) => p.getByText(t).locator('visible=true').first().click({ timeout: 4000 }).catch(() => console.log('  ! no', String(t)))
await p.goto(`${B}/?plan=free&at=10:15&day=2026-10-14`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000)
await p.screenshot({ path: out('01-onboarding') })
for (const t of [/^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await click(t); await p.waitForTimeout(1000) }
await p.waitForTimeout(1500); await p.screenshot({ path: out('02-home') })
await p.goto(`${B}/membership?plan=free`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000)
await p.screenshot({ path: out('03-membership') })
await p.goto(`${B}/membership?mode=previewPostPay&plan=free`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000)
await p.screenshot({ path: out('04-paid-confirm') }); console.log((await p.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 400))
await p.goto(`${B}/membership?plan=free`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000)
await b.close()
