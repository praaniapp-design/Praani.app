// Yoga guided sessions + Breathe voice toggle at 390px. node scripts/shot-yoga-voice.mjs (app served on :8082)
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const day = '2026-10-14' // a Wednesday
const q = (at) => `?plan=free&at=${at}&day=${day}&voiceqa=1`
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => localStorage.setItem('@praani/headphonesGate', JSON.stringify({ optOut: true, lastShownDay: null })))
const p = await ctx.newPage()
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE_ERR', m.text().slice(0, 160)))
const shot = (n) => p.screenshot({ path: `shots/yoga-voice/${n}.png` })
const txt = async () => (await p.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 300)
const click = (t) => p.getByText(t).locator('visible=true').first().click({ timeout: 4000 }).then(() => true).catch(() => { console.log('  ! no', String(t)); return false })
const clickL = (l) => p.getByLabel(l).locator('visible=true').first().click({ timeout: 4000 }).then(() => true).catch(() => { console.log('  ! no label', String(l)); return false })
const tid = (id) => p.locator(`[data-testid="${id}"]`).first().click({ timeout: 4000 }).catch(() => console.log('  ! no testid', id))
const go = async (r, at = '11:00', w = 4500) => { await p.goto(`${B}/${r}${q(at)}`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await p.waitForTimeout(w) }
const onboard = async () => { for (const t of [/^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await click(t); await p.waitForTimeout(700) } }

await go('', '11:00', 5000); await onboard(); await p.waitForTimeout(1500)
await p.mouse.wheel(0, 380); await p.waitForTimeout(900); await shot('01-home-move-desk'); console.log('home', await txt())
await go('', '20:15', 5000); await p.mouse.wheel(0, 380); await p.waitForTimeout(900); await shot('02-home-move-evening')
await go('', '07:45', 5000); await p.mouse.wheel(0, 380); await p.waitForTimeout(900); await shot('03-home-move-morning')

await go('', '11:00', 4500); await clickL(/^Yoga/); await p.waitForTimeout(3000); await shot('04-yoga-hub'); console.log('hub', await txt())
await p.mouse.wheel(0, 650); await p.waitForTimeout(800); await shot('05-yoga-hub-shelves')
await p.mouse.wheel(0, 650); await p.waitForTimeout(800); await shot('06-yoga-hub-more')
await clickL(/Change desk time/); await p.waitForTimeout(1200); await shot('07-desk-time-sheet')
await p.keyboard.press('Escape')

await go('yoga/move/desk-neck', '11:00', 5000); await shot('08-session-overview'); console.log('ov', await txt())
await click(/Who should skip/); await p.waitForTimeout(600); await shot('09-session-overview-skip')
await click(/^Begin$/); await p.waitForTimeout(2500); await shot('10-player-intro'); console.log('pl', await txt())
await tid('voice-toggle'); await p.waitForTimeout(3500); await shot('10b-player-start')
for (let i = 0; i < 2; i++) { await tid('voice-next'); await p.waitForTimeout(900) }
await shot('11-player-step3'); await tid('voice-toggle'); await p.waitForTimeout(600); await shot('12-player-paused'); await tid('voice-toggle')
await clickL(/Voice, chime and music/); await p.waitForTimeout(800); await shot('13-player-sound-sheet'); await p.keyboard.press('Escape'); await p.waitForTimeout(500)
for (let i = 0; i < 12; i++) { await tid('voice-next'); await p.waitForTimeout(500) }
await p.waitForTimeout(2500); await shot('14-complete'); console.log('done', await txt())

await go('yoga/move/morning-wakeup', '07:45', 5000); await click(/^Begin$/); await p.waitForTimeout(1500); await tid('voice-toggle'); await p.waitForTimeout(2500)
for (let i = 0; i < 3; i++) { await tid('voice-next'); await p.waitForTimeout(700) } ; await shot('15-player-morning')

await go('breathe/box', '11:00', 6000); await shot('16-breathe-box-start'); console.log('br', await txt())
await p.waitForTimeout(6000); await shot('17-breathe-box-running')
await clickL(/^Voice (on|off)/); await p.waitForTimeout(600); await shot('18-breathe-voice-off'); await clickL(/^Voice (on|off)/)
await go('breathe/deep-calm', '11:00', 6000); await p.waitForTimeout(7000); await shot('19-breathe-478')
await b.close()
