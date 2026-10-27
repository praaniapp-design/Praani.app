import { chromium } from 'playwright'
import fs from 'fs'

const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
})
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const page = await context.newPage()

await page.goto('http://127.0.0.1:8082/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(2000)

await page.evaluate(() => {
  try {
    const keys = Object.keys(localStorage)
    for (const k of keys) {
      if (/persist|redux|praani|mood|billing/i.test(k)) localStorage.removeItem(k)
    }
    sessionStorage.clear()
  } catch {}
})
await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(4200)

fs.mkdirSync('shots', { recursive: true })

await page.waitForSelector('text=Move. Breathe.', { timeout: 20000 })
await page.waitForTimeout(900)
await page.screenshot({ path: 'shots/preview-welcome-intro.png', fullPage: false })

const body1 = await page.locator('body').innerText().catch(() => '')
console.log('INTRO:', body1.slice(0, 500).replace(/\n+/g, ' | '))

// Open gate
await page.getByRole('button', { name: /^Continue$/i }).first().click({ timeout: 8000 })
await page.waitForTimeout(1200)
await page.screenshot({ path: 'shots/preview-welcome-start-gate.png', fullPage: false })

const body2 = await page.locator('body').innerText().catch(() => '')
console.log('GATE:', body2.slice(0, 700).replace(/\n+/g, ' | '))

await page.screenshot({ path: 'shots/preview-welcome-full.png', fullPage: true })
await browser.close()
console.log('shots written')
