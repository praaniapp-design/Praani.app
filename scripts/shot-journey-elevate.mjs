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

async function softSkipGates() {
  for (const name of [/^Continue$/i, /skip|continue as guest|guest|enter studio|not now/i]) {
    const btn = page.getByRole('button', { name })
    if (await btn.count()) {
      await btn.first().click({ timeout: 4000 }).catch(() => {})
      await page.waitForTimeout(700)
    }
  }
}

await page.goto('http://127.0.0.1:8082/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(2000)
await page.evaluate(() => {
  try {
    const keys = Object.keys(localStorage)
    for (const k of keys) {
      if (/persist|redux|praani|mood|billing|first_open/i.test(k)) localStorage.removeItem(k)
    }
    sessionStorage.clear()
  } catch {}
})
await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(4000)
await softSkipGates()
await softSkipGates()

fs.mkdirSync('shots', { recursive: true })

await page.screenshot({ path: 'shots/journey-01-home.png', fullPage: false })

// Progress tab
const progress = page.getByRole('button', { name: /^Progress$/i })
if (await progress.count()) {
  await progress.first().click().catch(() => {})
  await page.waitForTimeout(1500)
}
await page.screenshot({ path: 'shots/journey-02-progress.png', fullPage: false })

// Moment FAB
const moment = page.getByTestId('moment-center-fab')
if (await moment.count()) {
  await moment.first().click().catch(() => {})
  await page.waitForTimeout(2200)
}
await page.screenshot({ path: 'shots/journey-03-moment-sphere.png', fullPage: false })

// You / Profile
await page.goto('http://127.0.0.1:8082/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(2500)
await softSkipGates()
const you = page.getByRole('button', { name: /^(You|Profile)$/i })
if (await you.count()) {
  await you.first().click().catch(() => {})
  await page.waitForTimeout(1500)
}
await page.screenshot({ path: 'shots/journey-04-you-profile.png', fullPage: false })

// Dock close-up on Home
await page.goto('http://127.0.0.1:8082/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(2500)
await softSkipGates()
await page.screenshot({
  path: 'shots/journey-05-dock.png',
  clip: { x: 0, y: 700, width: 390, height: 144 },
})

await browser.close()
console.log('shots: journey-01..05 written')
