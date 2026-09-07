import { test, expect } from '@playwright/test'

/**
 * Paths derived from navigation/LinkingConfiguration.ts
 * Auth redirects are OK — we only assert no hard crash.
 */
const DEEP_LINK_PATHS = [
  '/',
  '/profile',
  '/stats',
  '/breathe',
  '/yoga',
  '/listen',
  '/walk',
  '/membership',
  '/membership/headphones',
  '/checkin',
  '/habits',
  '/video',
  '/sound',
  '/reset',
  '/daily-flow',
  '/explore',
  '/clear-head',
] as const

function pathSegment(path: string): string {
  if (path === '/') return ''
  return path.replace(/^\//, '').split('/')[0]
}

test.describe('deep links', () => {
  for (const path of DEEP_LINK_PATHS) {
    test(`navigates ${path} without hard crash`, async ({ page }) => {
      await page.goto(path)

      await expect(page.locator('body')).toBeVisible()

      const url = page.url()
      const segment = pathSegment(path)
      const notFoundVisible = await page
        .getByText(/not\s*found|404|page.*(missing|exist)/i)
        .first()
        .isVisible()
        .catch(() => false)

      const urlHasSegment =
        path === '/' || (segment.length > 0 && url.toLowerCase().includes(segment.toLowerCase()))

      const looksLikeAuthRedirect = /login|auth|sign[- ]?in|welcome|onboard/i.test(url)

      // Soft: on-route, NotFound, or auth redirect — all acceptable; body visible is the hard gate
      expect.soft(urlHasSegment || notFoundVisible || looksLikeAuthRedirect).toBeTruthy()
    })
  }
})
