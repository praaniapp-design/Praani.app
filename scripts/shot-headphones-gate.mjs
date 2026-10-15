// Headphones gate at 390px. node scripts/shot-headphones-gate.mjs (app on :8082)
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const p = await ctx.newPage()
const q = '?plan=free&at=11:00&day=2026-10-14&voiceqa=1'
await p.goto(`${B}/${q}`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await p.waitForTimeout(5000)
for (const t of [/^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await p.getByText(t).locator('visible=true').first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(700) }
await p.evaluate(() => localStorage.removeItem('@praani/headphonesGate'))
await p.goto(`${B}/yoga/move/desk-neck${q}`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000)
await p.screenshot({ path: 'shots/headphones-gate/01-gate.png' })
console.log('gate visible', await p.locator('[data-testid="headphones-gate"]').count())
await p.locator('[data-testid="headphones-start"]').first().click(); await p.waitForTimeout(2000)
await p.screenshot({ path: 'shots/headphones-gate/02-after-start.png' })
await p.goto(`${B}/yoga/move/desk-neck${q}`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(4000)
console.log('second visit gate count (expect 0)', await p.locator('[data-testid="headphones-gate"]').count())
await b.close()
