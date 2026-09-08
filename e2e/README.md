# Playwright E2E

Smoke, deep-link, onboarding, PWA, offline, and axe checks for the web build.

## Prerequisites

```bash
npm install
npx playwright install chromium webkit
```

## Run locally

1. Build the web export:

```bash
npm run build:web
```

2. Serve `dist` on port 4173:

```bash
npm run serve:web
```

3. In another terminal, run Playwright:

```bash
npm run test:e2e
# or
npx playwright test
```

Optional:

```bash
npm run test:e2e:ui      # interactive UI
npm run test:e2e:headed # headed browsers
```

Override the base URL if needed:

```bash
set PLAYWRIGHT_BASE_URL=http://127.0.0.1:4173
npx playwright test
```

## Notes

- The app may show onboarding before Home; specs use flexible matchers.
- Deep-link tests tolerate auth redirects; they assert no hard crash.
- No payment / Razorpay automation.
- Artifact budget: `npm run perf:budget` (blocking; fails on missing PWA artifacts or JS bundle growth).
