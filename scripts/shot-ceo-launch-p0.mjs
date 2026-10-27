import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const BASE = process.env.PRAANI_URL || 'http://127.0.0.1:8082'
const OUT = path.resolve('shots')
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const page = await context.newPage()
page.setDefaultTimeout(60000)

const shot = async (name) => {
  const p = path.join(OUT, name)
  await page.screenshot({ path: p, fullPage: false })
  console.log('saved', p)
}

await page.goto(BASE, { waitUntil: 'domcontentloaded' })
// Clear persisted membership/yoga so invite can fire again
await page.evaluate(() => {
  try {
    const keys = Object.keys(localStorage)
    for (const k of keys) {
      if (/persist|praani|redux/i.test(k)) localStorage.removeItem(k)
    }
    sessionStorage.clear()
  } catch {}
})
await page.reload({ waitUntil: 'domcontentloaded' })
await page.waitForTimeout(4000)

for (const label of ['Start free', 'Continue as guest', 'Skip for now']) {
  const b = page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first()
  if (await b.isVisible().catch(() => false)) {
    console.log('dismiss', label)
    await b.click().catch(() => {})
    await page.waitForTimeout(800)
  }
}

await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(500)
console.log('snippet', (await page.locator('body').innerText()).slice(0, 350))
await shot('ceo-p0-home-first-paint.png')

const yes = page.getByRole('button', { name: /Yes, let's go/i }).first()
await yes.click()
await page.waitForTimeout(2800)
await shot('ceo-p0-moment-player.png')

// Prefer accessibility label
const skip = page.getByRole('button', { name: /Skip to end|^Skip$/i }).first()
console.log('skip visible', await skip.isVisible().catch(() => false))
await skip.click({ force: true })
await page.waitForTimeout(2500)
console.log('after skip snippet', (await page.locator('body').innerText()).slice(0, 450))
await shot('ceo-p0-moment-done-or-invite.png')

const dismiss = page.getByRole('button', { name: /^Dismiss$/i }).first()
if (await dismiss.isVisible().catch(() => false)) {
  await dismiss.click()
  await page.waitForTimeout(500)
}
await page.evaluate(() => window.scrollTo(0, 1100))
await page.waitForTimeout(700)
await shot('ceo-p0-home-lower-craft.png')

await browser.close()
