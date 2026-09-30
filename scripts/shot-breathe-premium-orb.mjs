import { chromium } from 'playwright'
import fs from 'fs'

const OUT = 'shots/breathe-premium-orb-inhale.png'
const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
})
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const page = await context.newPage()
page.setDefaultTimeout(90000)

await page.goto('http://127.0.0.1:8082/breathe/box', {
  waitUntil: 'domcontentloaded',
  timeout: 120000,
})
await page.waitForTimeout(4000)
// dismiss join/otp overlays if any
await page.getByText(/Skip for now/i).first().click({ timeout: 4000 }).catch(() => {})
await page.waitForTimeout(1500)

// Wait past Relax 3-2-1 count-in (~3s) into inhale
await page.waitForTimeout(4500)

// Prefer a frame that shows INHALE
let found = false
for (let i = 0; i < 16; i++) {
  const body = await page.locator('body').innerText()
  if (/INHALE/i.test(body) && !/Relax/i.test(body.split('\n').slice(0, 8).join('\n'))) {
    found = true
    break
  }
  await page.waitForTimeout(700)
}

const body = await page.locator('body').innerText()
const snippet = body.slice(0, 1200)
fs.mkdirSync('shots', { recursive: true })
await page.screenshot({ path: OUT, fullPage: false })
console.log(JSON.stringify({ foundInhale: found, out: OUT, hasBox: /Box breathing/i.test(body), hasInhale: /INHALE/i.test(body), snippet }))
await browser.close()
