import { chromium } from 'playwright'
import fs from 'fs'

const OUT = 'shots/preview-yoga-session-premium.png'
const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
})
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const page = await context.newPage()
page.on('console', (msg) => {
  if (msg.type() === 'error') console.log('CONSOLE_ERR', msg.text().slice(0, 200))
})
page.setDefaultTimeout(90000)

// Go straight via hash / path that GuidedSession accepts — use course detail then Start
await page.goto('http://127.0.0.1:8082/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(3000)
await page.evaluate(() => {
  try {
    for (const k of Object.keys(localStorage)) {
      if (/persist|redux|praani|mood|billing|gate|welcome|onboard/i.test(k)) localStorage.removeItem(k)
    }
    sessionStorage.clear()
  } catch {}
})
await page.goto('http://127.0.0.1:8082/yoga/course/calm-breath-10', {
  waitUntil: 'domcontentloaded',
  timeout: 120000,
})
await page.waitForTimeout(5000)
await page.getByText(/Skip for now/i).first().click({ timeout: 3000 }).catch(() => {})
await page.getByText(/Continue/i).first().click({ timeout: 3000 }).catch(() => {})
await page.waitForTimeout(2000)

fs.mkdirSync('shots', { recursive: true })
let body = await page.locator('body').innerText()
console.log('LAND', body.slice(0, 400).replace(/\n+/g, ' | '))

// Prefer pressing the large Start session container (h≈52)
const coords = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('div')]
  let best = null
  for (const n of nodes) {
    const t = (n.textContent || '').trim()
    if (t !== 'Start session') continue
    const r = n.getBoundingClientRect()
    if (r.height >= 40 && r.height <= 70 && r.width > 100) {
      best = { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }
    }
  }
  return best
})
console.log('COORDS', coords)

if (coords) {
  // RN-web often listens to pointerup
  await page.mouse.move(coords.x, coords.y)
  await page.mouse.down()
  await page.waitForTimeout(80)
  await page.mouse.up()
  await page.waitForTimeout(400)
  await page.locator('div').filter({ hasText: /^Start session$/ }).nth(2).dispatchEvent('click')
}

await page.waitForTimeout(2000)
body = await page.locator('body').innerText()
console.log('AFTER1', body.slice(0, 500).replace(/\n+/g, ' | '))

// If still ready, try navigating with React Navigation via history state injection is hard;
// instead click again with touch events
if (/Start session/i.test(body) && /Opens with/i.test(body)) {
  await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('div')]
    for (const n of nodes) {
      if ((n.textContent || '').trim() !== 'Start session') continue
      const r = n.getBoundingClientRect()
      if (r.height < 40 || r.height > 80) continue
      ;['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((type) => {
        n.dispatchEvent(
          new MouseEvent(type, { bubbles: true, cancelable: true, view: window, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })
        )
      })
      break
    }
  })
  await page.waitForTimeout(2000)
}

body = await page.locator('body').innerText()
console.log('AFTER2', body.slice(0, 500).replace(/\n+/g, ' | '))

let found = false
for (let i = 0; i < 30; i++) {
  body = await page.locator('body').innerText()
  if (/HOLD/i.test(body) || /GET READY|Relax/i.test(body)) {
    if (/HOLD/i.test(body)) found = true
    if (/GET READY|Relax/i.test(body)) console.log('INTERLUDE', i)
  }
  if (found) break
  await page.waitForTimeout(700)
}

await page.screenshot({ path: OUT, fullPage: false })
body = await page.locator('body').innerText()
console.log(JSON.stringify({ foundHold: found, snippet: body.slice(0, 900).replace(/\n+/g, ' | ') }))
await browser.close()
