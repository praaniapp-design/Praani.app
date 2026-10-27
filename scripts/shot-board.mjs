// Board screens at 390px. node scripts/shot-board.mjs (app served on :8082). Writes shots/board/.
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const q = '?at=11:00&day=2026-10-15'
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => localStorage.setItem('@praani/headphonesGate', JSON.stringify({ optOut: true, lastShownDay: null })))
const p = await ctx.newPage()
const errs = []
p.on('pageerror', (e) => errs.push(String(e).slice(0, 160)))
const txt = async () => (await p.locator('body').innerText()).replace(/\n+/g, ' | ')
const all = []
const shot = async (n) => { await p.screenshot({ path: `shots/board/${n}.png` }); const t = await txt(); all.push(t); console.log(n, '::', t.slice(0, 260)) }
const click = (t) => p.getByText(t).locator('visible=true').first().click({ timeout: 4000 }).catch(() => console.log('  ! no', String(t)))
const go = async (r, extra = '') => { await p.goto(`${B}/${r}${q}${extra}`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await p.waitForTimeout(4500) }
await go(''); for (const t of [/^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await click(t); await p.waitForTimeout(700) }
await go(''); await shot('01-home')
await go('video'); await shot('02-yoga-hub')
await p.mouse.wheel(0, 700); await p.waitForTimeout(700); await shot('03-yoga-hub-classes')
await go('breathe'); await shot('04-breathe')
await go('resets'); await shot('05-resets')
await go('membership'); await shot('06-membership')
await go('program'); await shot('07-courses')
await go('reminders'); await shot('08-reminders')
await go('privacy-promise'); await shot('09-privacy')
await go('video/player/daily_workout_friday'); await shot('10-old-video-link-lands-on-yoga-hub')
await go('yoga/move/desk-neck', '&voiceqa=1'); await shot('11-guided-session-overview')
await go('yoga'); await shot('12-yoga-classes')
await go('offline'); await shot('13-offline')
await go('profile'); await shot('14-you')
const joined = all.join(' ')
for (const re of [/youtube/i, /reimburs/i, /\bbank\b/i, /undefined|NaN/]) if (re.test(joined)) console.log('!! found', re)
console.log('page errors:', errs.length, errs.slice(0, 3))
await b.close()
