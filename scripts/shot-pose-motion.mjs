// Pose-motion prototype shots. Needs a web export served on :8093 (see docs/POSE-MOTION-PROTOTYPE.md).
// node scripts/shot-pose-motion.mjs  -> shots/pose-motion/v2/
import { chromium } from 'playwright'
const B = process.env.B || 'http://localhost:8093'
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => localStorage.setItem('@praani/headphonesGate', JSON.stringify({ optOut: true, lastShownDay: null })))
const p = await ctx.newPage()
const errs = []
p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)))
await p.goto(`${B}/?at=11:00&day=2026-10-15`, { waitUntil: 'domcontentloaded', timeout: 120000 })
await p.waitForTimeout(4000)
for (const t of [/^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await p.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(600) }
await p.goto(`${B}/yoga/move/pose-motion-demo?voiceqa=1&posemotion=1&at=11:00&day=2026-10-15`, { waitUntil: 'domcontentloaded', timeout: 120000 })
await p.waitForTimeout(5000)
await p.screenshot({ path: 'shots/pose-motion/v2/00-overview.png' })
await p.getByTestId('voice-begin').click({ timeout: 8000 })
await p.waitForTimeout(800)
const stage = p.getByTestId('pose-stage')
const t0 = Date.now()
let n = 0
const marks = []
while (Date.now() - t0 < 46000) {
  const el = (await p.getByTestId('voice-timer').innerText().catch(() => '?')).trim()
  const cue = (await p.getByTestId('voice-cue').innerText().catch(() => '')).slice(0, 40)
  const name = String(n).padStart(3, '0')
  await stage.screenshot({ path: `/workspace/pm-frames/v2/f${name}.png` }).catch(() => {})
  const secs = (Date.now() - t0) / 1000
  for (const [at, nm] of [[19, '01-neck-release'], [32, '02-seated-twist'], [44, '03-standing-side-stretch']]) if (secs >= at && !globalThis['d' + at]) { globalThis['d' + at] = 1; await p.screenshot({ path: `shots/pose-motion/v2/${nm}.png` }) }
  marks.push({ n, t: ((Date.now() - t0) / 1000).toFixed(1), timer: el, cue })
  n++
  await p.waitForTimeout(150)
}
await p.screenshot({ path: 'shots/pose-motion/v2/99-end.png' })
console.log(JSON.stringify(marks.filter((m, i) => i % 10 === 0)))
console.log('frames', n, 'errors', errs.length, errs.slice(0, 3))
await b.close()
