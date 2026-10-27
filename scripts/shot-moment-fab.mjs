import { chromium } from 'playwright'

const BASE = process.env.SHOT_BASE || 'http://127.0.0.1:8082'
const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
})
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const page = await context.newPage()
page.setDefaultTimeout(60000)

await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(3500)

// Dismiss onboarding / gates
for (const label of [/Skip for now/i, /Continue/i, /Not now/i, /Maybe later/i, /Got it/i]) {
  const el = page.getByText(label).first()
  if ((await el.count()) > 0) {
    await el.click({ timeout: 2500 }).catch(() => {})
    await page.waitForTimeout(800)
  }
}
await page.waitForTimeout(2000)

// Ensure Home tab
const homeTab = page.getByText('Home', { exact: true }).first()
if ((await homeTab.count()) > 0) {
  await homeTab.click().catch(() => {})
  await page.waitForTimeout(1500)
}

await page.screenshot({ path: 'shots/ceo-p0-dock-moment-fab.png', fullPage: false })
const homeText = await page.locator('body').innerText().catch(() => '')
console.log('HOME_SNIP:', homeText.slice(0, 700).replace(/\n+/g, ' | '))

// Confirm Walk card on Home (modality row)
const walkCard = page.getByText('Walk', { exact: true })
console.log('WALK_LABEL_COUNT', await walkCard.count())

// Open Moment via center FAB label or a11y
const momentFab = page.getByLabel(/Open Moment/i).first()
const momentLabel = page.getByText('Moment', { exact: true }).first()
if ((await momentFab.count()) > 0) {
  await momentFab.click()
} else if ((await momentLabel.count()) > 0) {
  await momentLabel.click()
} else {
  // fallback: tap center of dock
  await page.mouse.click(195, 800)
}
await page.waitForTimeout(3500)

await page.screenshot({ path: 'shots/ceo-p0-moment-sphere.png', fullPage: false })
const momentText = await page.locator('body').innerText().catch(() => '')
console.log('MOMENT_SNIP:', momentText.slice(0, 900).replace(/\n+/g, ' | '))

// Try Yes if present
const yes = page.getByText(/Yes, let's go/i).first()
if ((await yes.count()) > 0) {
  console.log('YES_VISIBLE')
} else {
  console.log('YES_MISSING')
}

await browser.close()
console.log('DONE')
