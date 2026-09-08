import { test, expect } from '@playwright/test'

test.describe('PWA', () => {
  test('service worker or manifest hint present', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('body')).toBeVisible()

    const hasServiceWorker = await page.evaluate(() => {
      return typeof navigator !== 'undefined' && 'serviceWorker' in navigator
    })

    const manifestLink = page.locator('link[rel="manifest"]')
    const hasManifest = (await manifestLink.count()) > 0

    expect(hasServiceWorker || hasManifest).toBeTruthy()

    if (hasServiceWorker) {
      const controllerOrReady = await page
        .evaluate(async () => {
          try {
            const reg = await navigator.serviceWorker.getRegistration()
            return Boolean(reg || navigator.serviceWorker.controller)
          } catch {
            return false
          }
        })
        .catch(() => false)

      // Manifest alone is enough if SW registration is deferred; never || true.
      expect(controllerOrReady || hasManifest).toBeTruthy()
    }
  })
})
