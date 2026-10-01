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
await page.waitForTimeout(2500)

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
await page.waitForTimeout(4500)

fs.mkdirSync('shots', { recursive: true })

// Skip welcome if present
const continueBtn = page.getByRole('button', { name: /^Continue$/i })
if (await continueBtn.count()) {
  await continueBtn.first().click({ timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(900)
}
const skip = page.getByRole('button', { name: /skip|continue as guest|guest/i })
if (await skip.count()) {
  await skip.first().click({ timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(1200)
}

// Dismiss corporate offer modal if present
const closeOffer = page.getByRole('button', { name: /close|dismiss|not now/i })
for (let i = 0; i < 6; i++) {
  await page.waitForTimeout(1000)
  const text = await page.locator('body').innerText().catch(() => '')
  if (/Corporate Membership|Get Corporate/i.test(text) && (await closeOffer.count())) {
    const enabled = await closeOffer.first().isEnabled().catch(() => false)
    if (enabled) {
      await closeOffer.first().click().catch(() => {})
      await page.waitForTimeout(600)
      break
    }
  }
}

// Navigate to You / Profile tab
const youTab = page.getByRole('button', { name: /^(You|Profile)$/i }).or(page.getByText(/^(You|Profile)$/))
await youTab.first().click({ timeout: 10000 }).catch(async () => {
  // fallback: bottom tab labels
  await page.locator('text=You').last().click({ timeout: 8000 })
})
await page.waitForTimeout(1800)

const body = await page.locator('body').innerText().catch(() => '')
console.log('PROFILE:', body.slice(0, 900).replace(/\n+/g, ' | '))

await page.screenshot({ path: 'shots/preview-profile-you-premium.png', fullPage: false })
await page.screenshot({ path: 'shots/preview-profile-you-full.png', fullPage: true })

await browser.close()
console.log('shots written')
