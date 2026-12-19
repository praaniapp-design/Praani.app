import { test, expect } from '@playwright/test'

async function clickIfPresent(
  page: import('@playwright/test').Page,
  locator: import('@playwright/test').Locator
) {
  try {
    await locator.click({ timeout: 600 })
    return true
  } catch {
    return false
  }
}

test.describe('onboarding guest', () => {
  test('can reach Home or Progress after optional onboarding', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('body')).toBeVisible()

    // Best-effort click-through if onboarding is shown
    const labels = [
      /welcome/i,
      /continue/i,
      /start free/i,
      /enter studio/i,
      /get started/i,
      /skip/i,
    ]

    const homeOrProgress = page.getByText(/Home|Progress/i).first()

    for (let i = 0; i < 6; i++) {
      if (await homeOrProgress.isVisible().catch(() => false)) break
      let clicked = false
      for (const label of labels) {
        const byRole = page.getByRole('button', { name: label }).first()
        if (await clickIfPresent(page, byRole)) {
          clicked = true
          break
        }
        const byText = page.getByText(label).first()
        if (await clickIfPresent(page, byText)) {
          clicked = true
          break
        }
      }
      if (!clicked) break
      await page.waitForTimeout(400)
    }

    await expect(homeOrProgress).toBeVisible({ timeout: 15_000 })
  })
})
