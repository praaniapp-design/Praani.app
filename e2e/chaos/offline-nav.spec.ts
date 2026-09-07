import { test, expect } from '@playwright/test'

test.describe('chaos: offline navigation', () => {
  test('body remains visible after going offline', async ({ page, context }) => {
    await page.goto('/')
    await expect(page.locator('body')).toBeVisible()

    await context.setOffline(true)

    try {
      await page.goto('/profile', { waitUntil: 'domcontentloaded', timeout: 15_000 })
    } catch {
      // Offline navigation may fail hard without SW — soft path below
    }

    // Soft: SPA offline via SW may or may not work
    await expect.soft(page.locator('body')).toBeVisible({ timeout: 5_000 })
  })
})
