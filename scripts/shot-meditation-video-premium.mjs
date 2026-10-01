import { chromium } from 'playwright'
import fs from 'fs'

const BASE = process.env.PRAANI_URL || 'http://127.0.0.1:8082'
const VIDEO = 'meditation_sleep_better_tonight'

const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
})
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  isMobile: true,
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
})
const page = await context.newPage()
page.setDefaultTimeout(60000)

fs.mkdirSync('shots', { recursive: true })

await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(1500)
await page.evaluate(() => {
  try {
    for (const k of Object.keys(localStorage)) {
      if (/persist|redux|praani|mood|billing|onboard|welcome/i.test(k)) localStorage.removeItem(k)
    }
    sessionStorage.clear()
  } catch {}
})

// Deep-link into the meditation playing screen.
await page.goto(`${BASE}/video/player/${VIDEO}`, {
  waitUntil: 'domcontentloaded',
  timeout: 120000,
})
await page.waitForTimeout(5000)

// Dismiss any gate that might still intercept.
for (const label of [
  'Start free',
  'Continue as guest',
  'Skip for now',
  'Not now',
  'Maybe later',
  'Dismiss',
  "I'm ready",
  'Begin',
  'Continue',
]) {
  const b = page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first()
  if (await b.isVisible().catch(() => false)) {
    console.log('dismiss', label)
    await b.click({ force: true }).catch(() => {})
    await page.waitForTimeout(500)
  }
}

// If gate bounced us, try deep link again after guest path.
const body0 = await page.locator('body').innerText().catch(() => '')
if (!/Sleep Better Tonight/i.test(body0)) {
  console.log('retry deep link after gate; body:', body0.slice(0, 280).replace(/\n+/g, ' | '))
  await page.goto(`${BASE}/video/player/${VIDEO}`, {
    waitUntil: 'domcontentloaded',
    timeout: 120000,
  })
  await page.waitForTimeout(4500)
}

await page.waitForTimeout(1800)
const body = await page.locator('body').innerText().catch(() => '')
console.log('PLAYER:', body.slice(0, 700).replace(/\n+/g, ' | '))

await page.screenshot({ path: 'shots/preview-meditation-video-playing.png', fullPage: false })

// Crop chrome + stage for founder glance.
const clip = { x: 0, y: 0, width: 390, height: 420 }
await page.screenshot({ path: 'shots/preview-meditation-video-chrome.png', clip })

await browser.close()
console.log('shots written')
