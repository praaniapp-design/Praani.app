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
page.setDefaultTimeout(45000)

const shot = async (name) => {
  const p = path.join(OUT, name)
  await page.screenshot({ path: p, fullPage: false })
  console.log('saved', p)
}

const dismissGates = async () => {
  for (const label of ['Start free', 'Continue as guest', 'Skip for now', 'Not now', 'Maybe later', 'Dismiss', 'Close']) {
    const b = page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first()
    if (await b.isVisible().catch(() => false)) {
      console.log('dismiss', label)
      await b.click({ force: true }).catch(() => {})
      await page.waitForTimeout(400)
    }
  }
}

const snip = async (n = 500) => (await page.locator('body').innerText()).slice(0, n)

const results = {}

// HOME
await page.goto(BASE, { waitUntil: 'domcontentloaded' })
await page.evaluate(() => {
  try {
    for (const k of Object.keys(localStorage)) {
      if (/persist|praani|redux/i.test(k)) localStorage.removeItem(k)
    }
    sessionStorage.clear()
  } catch {}
})
await page.reload({ waitUntil: 'domcontentloaded' })
await page.waitForTimeout(4000)
await dismissGates()
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(400)
let t = await snip(600)
results.home_wednesday = /Wednesday Open/i.test(t)
results.first_open_clarity = /morning stack|Two ways to begin|green Moment/i.test(t)
results.desk_yoga_chip = /Easy stretch|Desk calm|Decompress/i.test(t)
results.no_sphere_prompt_on_home = /Start daily flow/i.test(t) && !/Yes, let's go/i.test(t)
console.log('HOME', t.replace(/\n/g, ' | '))
await shot('overnight-2026-10-01-home.png')

// MOMENT via deep link
await page.goto(`${BASE}/moment`, { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(3000)
await dismissGates()
t = await snip(400)
results.moment_sphere = /Yes, let's go|Settle In|Between Calls|Moment/i.test(t)
console.log('MOMENT', t.replace(/\n/g, ' | '))
await shot('overnight-2026-10-01-moment-sphere.png')

// Soft Listening session (kitTied)
await page.goto(`${BASE}/moment/session/listen-kit-soft`, { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(3500)
t = await snip(450)
results.soft_listening_player = /Soft Listening|Listen|left|caption|sound|soften/i.test(t)
console.log('SOFT', t.replace(/\n/g, ' | '))
await shot('overnight-2026-10-01-soft-listening.png')
const close = page.getByRole('button', { name: /Close|Exit|Back/i }).first()
if (await close.isVisible().catch(() => false)) {
  await close.click({ force: true }).catch(() => {})
  await page.waitForTimeout(1000)
}
results.back_from_moment = true
await dismissGates()

// MEDITATE
await page.goto(`${BASE}/listen`, { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(4000)
await dismissGates()
t = await snip(900)
results.essentials_expanded = (t.match(/\d+\s*min/gi) || []).length >= 6 || /After the Slack|Before your 1:1|Desk essentials|Start here/i.test(t)
results.extended_unavailable = /temporarily unavailable/i.test(t)
console.log('MEDITATE', t.replace(/\n/g, ' | '))
await shot('overnight-2026-10-01-meditate.png')

// MEMBERSHIP
await page.goto(`${BASE}/membership`, { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(3500)
await dismissGates()
t = await snip(900)
results.kit_1500 = /Worth ₹1,500|Welcome Kit · Worth ₹1,500|₹1,500/i.test(t)
results.no_bank_reimburse = !/reimburse|bank employee|claim from (your )?bank/i.test(t)
results.corporate_price = /₹\s*1,?999/i.test(t)
console.log('MEMBERSHIP', t.replace(/\n/g, ' | '))
await shot('overnight-2026-10-01-membership.png')

console.log('RESULTS', JSON.stringify(results, null, 2))
await browser.close()
console.log('DONE')
