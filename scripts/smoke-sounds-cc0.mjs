// Sounds tab on bundled CC0 loops: play a loop, use it as reset background, Breathe soundscape, About credits.
// No request may go to a third-party audio host. Usage: node scripts/smoke-sounds-cc0.mjs  (dev server on :8082)
import { chromium } from 'playwright'
const B = process.env.B || 'http://localhost:8082'
const W = 390, H = 844
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => {
  const play = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function () { if (window.__fast) this.playbackRate = 16; (window.__media ||= new Set()).add(this); return play.call(this) }
})
const page = await ctx.newPage()
const errs = [], audioReqs = [], foreign = []
page.on('pageerror', (e) => errs.push(String(e)))
page.on('request', (r) => {
  const u = r.url()
  if (/\.mp3(\?|$)/i.test(u)) audioReqs.push(u.replace(B, ''))
  if (/medito|freesound|freemusicarchive/i.test(u)) foreign.push(u)
})
const wait = (ms) => page.waitForTimeout(ms)
const media = () => page.evaluate(() => [...(window.__media || [])].map((m) => ({ src: (m.currentSrc || m.src).replace(location.origin, ''), paused: m.paused, loop: m.loop, vol: +m.volume.toFixed(3), t: +m.currentTime.toFixed(1) })))
let ok = true
const check = (label, cond, extra = '') => { console.log(cond ? 'PASS' : 'FAIL', label, extra); ok = ok && !!cond }
async function clickText(re) { await page.getByText(re).locator('visible=true').first().click({ timeout: 8000 }).catch((e) => console.log('  ! click', re, e.message.split('\n')[0])); await wait(1200) }

// onboarding once (fresh storage)
await page.goto(`${B}/?at=09:30&day=2026-10-13`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await wait(7000)
await clickText(/^Continue$/); await clickText(/^Start my first reset$|^Start$/); await clickText(/^Continue$/)
await page.goto(`${B}/`, { waitUntil: 'domcontentloaded' }); await wait(5000)
await clickText(/^Sounds$/); await wait(3000)
const body = await page.locator('body').innerText()
const titles = ['Rain', 'Ocean waves', 'Forest stream', 'Fireplace', 'Summer night', 'Quiet café', 'Brown noise', 'Deep calm']
check('Sounds grid shows the 8 bundled loops', titles.every((t) => body.includes(t)), titles.filter((t) => !body.includes(t)).join(','))
await page.screenshot({ path: 'shots/sounds-cc0-01-grid-390.png' })
// play Ocean waves
await page.getByRole('button', { name: 'Play Ocean waves' }).first().click(); await wait(3000)
let m = await media()
const w = m.find((x) => /sounds\/waves/.test(x.src))
check('Ocean waves plays from bundled asset, looping', w && !w.paused && w.loop && w.t > 0.5, JSON.stringify(w))
await page.screenshot({ path: 'shots/sounds-cc0-02-playing-390.png' })
// switch to Brown noise
await page.getByRole('button', { name: 'Play Brown noise' }).first().click(); await wait(2500)
m = await media()
check('switching stops the old loop', m.filter((x) => !x.paused).length === 1 && /brown-noise/.test(m.find((x) => !x.paused)?.src || ''), JSON.stringify(m.filter((x) => !x.paused)))
await page.getByRole('button', { name: 'Pause Brown noise' }).first().click().catch(() => {}); await wait(800)
// use Rain as background
await page.getByTestId('use-bed-rain').locator('visible=true').first().click(); await wait(1200)
const stored = await page.evaluate(() => localStorage.getItem('praani.bed.v1'))
check('Use as background stores praani-sound://rain', /praani-sound:\/\/rain/.test(stored || ''), stored)
await page.screenshot({ path: 'shots/sounds-cc0-03-bed-chosen-390.png' })
// reset with Rain underneath
await page.evaluate(() => { window.__media = new Set() })
await page.goto(`${B}/moment?at=09:30&day=2026-10-13`, { waitUntil: 'domcontentloaded' }); await wait(5000)
await page.evaluate(() => { window.__media = new Set() })
await clickText(/^Begin/); await wait(4500)
m = await media()
const bed = m.find((x) => /sounds\/rain/.test(x.src)), voice = m.find((x) => /resets\//.test(x.src))
check('reset plays voice + Rain bed', bed && voice && !bed.paused && !voice.paused, JSON.stringify(m))
check('Rain bed volume = 0.4 × level 1 (≈16 dB under voice)', bed && Math.abs(bed.vol - 0.4) < 0.02, bed ? `vol ${bed.vol}` : '')
// Breathe soundscape
await page.evaluate(() => { window.__media = new Set() })
await page.goto(`${B}/breathe/box?at=09:30`, { waitUntil: 'domcontentloaded' }); await wait(5000)
const bt = await page.locator('body').innerText()
await page.screenshot({ path: 'shots/sounds-cc0-04-breathe-390.png' })
const start = page.getByText(/^(Start|Begin)/).locator('visible=true').first()
if (await start.count()) { await start.click().catch(() => {}); await wait(9000) }
m = await media()
console.log('  breathe media', JSON.stringify(m), '| text', bt.replace(/\n+/g, ' | ').slice(0, 200))
check('Breathe uses bundled soundscape (if any music played)', m.every((x) => !/^https?:/.test(x.src) || x.src.startsWith('/')))
// About credits
await page.goto(`${B}/profile/about`, { waitUntil: 'domcontentloaded' }); await wait(4500)
const ab = await page.locator('body').innerText()
check('About credits list CC0 sounds', /Sounds: .*CC0/.test(ab) && /roofusj/.test(ab) && /HoliznaCC0/.test(ab), (ab.match(/Sounds:[^\n]*/) || [''])[0].slice(0, 160))
await page.screenshot({ path: 'shots/sounds-cc0-05-about-390.png', fullPage: true })
check('no request to medito / third-party audio hosts', foreign.length === 0, foreign.slice(0, 3).join(' '))
console.log('audio requests:', [...new Set(audioReqs)].map((u) => u.split('?')[0].split('/').slice(-2).join('/')).join(', '))
check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '))
console.log(ok ? 'SMOKE OK' : 'SMOKE FAILED')
await browser.close()
process.exit(ok ? 0 : 1)
