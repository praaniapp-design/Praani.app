import { chromium } from 'playwright'
const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
})
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await context.newPage()
await page.goto('http://127.0.0.1:8082/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(5000)
await page.getByText(/Skip for now/i).first().click({ timeout: 5000 }).catch(() => {})
await page.waitForTimeout(2500)
const homeTab = page.getByRole('tab', { name: /Home/i })
if ((await homeTab.count()) > 0) {
  await homeTab.first().click().catch(() => {})
  await page.waitForTimeout(2000)
}
// Wait for Moment zone copy
await page.waitForTimeout(1500)
await page.screenshot({ path: 'shots/preview-home-craft-polish.png', fullPage: false })
// Scroll lower Home into view for second shot
await page.evaluate(() => window.scrollBy(0, 520))
await page.waitForTimeout(800)
await page.screenshot({ path: 'shots/preview-home-craft-lower.png', fullPage: false })
const body = await page.locator('body').innerText().catch(() => '')
console.log('TEXT_SNIP:', body.slice(0, 700).replace(/\n+/g, ' | '))
await browser.close()
