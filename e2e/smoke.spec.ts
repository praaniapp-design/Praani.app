import { test, expect } from '@playwright/test'

test.describe('smoke', () => {
  test('home loads', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('body')).toBeVisible()

    // Soft: app may show Home, onboarding, or brand copy first
    const hint = page.getByText(/Home|Welcome|Praani|studio|Start/i).first()
    await expect.soft(hint).toBeVisible({ timeout: 10_000 })
  })
})
