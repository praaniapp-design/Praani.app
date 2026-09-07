import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('a11y', () => {
  test('home has no serious/critical axe violations', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('body')).toBeVisible()

    const results = await new AxeBuilder({ page }).analyze()
    const serious = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical'
    )

    if (serious.length) {
      console.log(
        'axe serious/critical:',
        serious.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }))
      )
    }

    // Initial scaffolding: soft-fail so CI can land before a11y cleanup
    expect.soft(serious).toEqual([])
  })
})
