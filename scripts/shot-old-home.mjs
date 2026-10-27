import { chromium } from 'playwright'
const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
})
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await context.newPage()
await page.goto('http://127.0.0.1:8082/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await page.waitForTimeout(6000)
await page.getByText(/Skip for now/i).first().click({ timeout: 5000 }).catch(() => {})
await page.waitForTimeout(3000)
const body = await page.locator('body').innerText()
const hasWednesday = /Wednesday Open/i.test(body)
const hasStartDaily = /Start daily/i.test(body)
const hasDay1 = /Day 1|Start Day 1/i.test(body)
const hasMoment = /MomentHomeZone|Start a Moment|Yes, open Moment/i.test(body)
console.log(JSON.stringify({ hasWednesday, hasStartDaily, hasDay1, hasMoment, snippet: body.slice(0, 800) }))
await page.screenshot({ path: 'shots/old-home-studio.png', fullPage: false })
// scroll to hero / today block
const wed = page.getByText(/Wednesday Open/i)
await wed.first().scrollIntoViewIfNeeded().catch(() => {})
await page.waitForTimeout(500)
await page.screenshot({ path: 'shots/old-home-wednesday-open.png', fullPage: false })
console.log('shots written')
await browser.close()
