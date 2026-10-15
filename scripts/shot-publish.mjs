// Publish walk at 390px. node scripts/shot-publish.mjs [outDir]
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const dir = process.argv[2] || 'shots/publish'
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
const shot = async (n) => {
  await page.screenshot({ path: `${dir}/${n}.png` })
  const unnamed = await page.evaluate(() => {
    const bad = []
    document.querySelectorAll('button,[role=button],a,input,select,textarea,[role=link]').forEach((e) => {
      const r = e.getBoundingClientRect(); if (!r.width || !r.height) return
      const name = (e.getAttribute('aria-label') || e.innerText || e.getAttribute('placeholder') || e.getAttribute('title') || '').trim()
      if (!name) bad.push(e.tagName + ':' + (e.getAttribute('role') || ''))
    })
    return bad.slice(0, 5)
  })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  console.log(n, '| overflowX:', overflow, '| unnamed controls:', unnamed.join(',') || 'none', '|', (await page.locator('body').innerText()).replace(/\n+/g, ' / ').slice(0, 160))
}
const go = async (u, w = 4500) => { await page.goto(`${B}${u}`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForTimeout(w) }
await go('/?at=10:15&day=2026-10-14&plan=free', 6000); await shot('01-first-open')
for (let i = 2; i <= 6; i++) {
  const names = await page.getByRole('button').locator('visible=true').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent.trim()).filter(Boolean))
  const primary = names.find((n) => /continue|start|begin|next|get started|skip/i.test(n))
  if (!primary) break
  await page.getByText(primary, { exact: false }).locator('visible=true').first().click({ timeout: 4000 }).catch(() => {})
  await page.waitForTimeout(1800); await shot(`0${i}-step`)
}
await page.waitForTimeout(1500); await shot('07-home')
await go('/membership?plan=free'); await shot('08-membership')
await page.getByText(/^Continue$/).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1500); await shot('09-details')
await page.getByText(/^Pay · /).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(2500); await shot('10-details-errors')
await go('/membership?mode=previewPostPay&plan=free'); await shot('11-pay-success')
await go('/membership/headphones?preview=claim-form&plan=free'); await shot('12-claim-form')
await page.getByText(/Claim my free earbuds/).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1200); await shot('13-claim-form-errors')
for (const st of ['pending', 'packed', 'shipped', 'delivered']) { await go(`/membership/headphones?preview=claim-${st}&plan=free`, 3500); await shot(`14-claim-status-${st}`) }
await go('/membership/headphones?preview=claim-pending&plan=free', 3500)
await page.getByText(/Edit delivery details/).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1000); await shot('15-claim-edit')
await go('/membership?plan=free', 3000)
await ctx.setOffline(true); await page.waitForTimeout(1500); await shot('16-offline-banner'); await ctx.setOffline(false)
console.log('console/page errors:', errors.length, errors.slice(0, 3).join(' || ').slice(0, 400))
await browser.close()
