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
      // Log the offending markup: a bare rule id is not actionable, and some
      // of these only appear while a transient element is mounted.
      console.log(
        'axe serious/critical:',
        JSON.stringify(
          serious.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => ({ target: n.target, html: n.html })),
          })),
          null,
          2
        )
      )
    }

    expect(serious.map((v) => v.id)).toEqual([])
  })
})
