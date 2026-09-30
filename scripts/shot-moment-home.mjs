import { chromium } from 'playwright'
const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
})
const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
const page = await context.newPage()
await page.goto('http://localhost:8082/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(4000)

// Persist a completed-onboarding-ish state if the app uses redux-persist
await page.evaluate(() => {
  // Try common keys — best effort so Home mounts
  const payload = {
    onboarding: { completed: true, step: 'done' },
  }
  try {
    for (const [k, v] of Object.entries(localStorage)) {
      if (k.includes('persist')) {
        console.log('persist-key', k, String(v).slice(0, 120))
      }
    }
  } catch (e) {}
})

await page.getByText(/Skip for now/i).first().click({ timeout: 4000 }).catch(() => {})
await page.waitForTimeout(2500)

// Click Home tab if visible
for (const label of ['Home', 'home']) {
  const tab = page.getByText(label, { exact: true })
  if ((await tab.count()) > 0) {
    await tab.first().click().catch(() => {})
    await page.waitForTimeout(2000)
    break
  }
}

// Accessibility role tab
const homeTab = page.getByRole('tab', { name: /Home/i })
if ((await homeTab.count()) > 0) {
  await homeTab.first().click().catch(() => {})
  await page.waitForTimeout(2000)
}

await page.screenshot({ path: 'shots/preview-moment-home-green.png' })
const body = await page.locator('body').innerText().catch(() => '')
console.log('TEXT_SNIP:', body.slice(0, 900).replace(/\n+/g, ' | '))
// Also dump persist keys
const keys = await page.evaluate(() => Object.keys(localStorage))
console.log('LS_KEYS', keys.join(', '))
await browser.close()
