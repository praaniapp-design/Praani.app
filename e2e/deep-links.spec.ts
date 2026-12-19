import { test, expect } from '@playwright/test'

/**
 * Paths derived from navigation/LinkingConfiguration.ts
 * Auth redirects are OK. A visible NotFound/404 is NOT — that is how stale
 * bundles silently broke membership/verify-email.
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
  '/terms',
  '/privacy',
  '/refund',
  '/shipping',
  '/health',
  '/about',
] as const

function pathSegment(path: string): string {
  if (path === '/') return ''
  return path.replace(/^\//, '').split('/')[0]
}

test.describe('deep links', () => {
  for (const path of DEEP_LINK_PATHS) {
    test(`navigates ${path} without hard crash or 404`, async ({ page }) => {
      await page.goto(path)

      await expect(page.locator('body')).toBeVisible()

      const url = page.url()
      const segment = pathSegment(path)
      const notFoundVisible = await page
        .getByText(/not\s*found|404|page.*(missing|exist)/i)
        .first()
        .isVisible()
        .catch(() => false)

      // Hard fail: mapped routes must not land on NotFound.
      expect(notFoundVisible).toBe(false)

      const urlHasSegment =
        path === '/' || (segment.length > 0 && url.toLowerCase().includes(segment.toLowerCase()))

      const looksLikeAuthRedirect = /login|auth|sign[- ]?in|welcome|onboard/i.test(url)
      const isIntentionalHomeRedirect = path === '/habits' && new URL(url).pathname === '/'

      expect(urlHasSegment || looksLikeAuthRedirect || isIntentionalHomeRedirect).toBeTruthy()
    })
  }
})
