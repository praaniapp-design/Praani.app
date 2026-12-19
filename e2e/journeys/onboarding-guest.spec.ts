import { test, expect } from '@playwright/test'

async function clickIfPresent(
  page: import('@playwright/test').Page,
  locator: import('@playwright/test').Locator
) {
  try {
    await locator.click({ timeout: 1500 })
    return true
  } catch {
    return false
  }
}

test.describe('onboarding guest', () => {
  test('can reach Home or Progress after optional onboarding', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('body')).toBeVisible()

    const homeOrProgress = page.getByText(/Home|Progress/i).first()

    // Best-effort click-through if onboarding gate is shown:
    // 1. Welcome gate has "Try a 60-second reset" (no Skip).
    // 2. Closing or finishing the first-minute reset enters the app as a guest.
    const labels = [
      /try a 60-second reset/i,
      /skip for now/i,
      /^skip$/i,
      /start free/i,
      /enter studio/i,
      /^close$/i,
      /^back$/i,
      /continue/i,
      /get started/i,
    ]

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
      await page.waitForTimeout(500)
    }

    await expect(homeOrProgress).toBeVisible({ timeout: 15_000 })
  })
})
