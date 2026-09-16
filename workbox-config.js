const path = require('path')
try {
  require('dotenv').config({ path: path.join(__dirname, '.env') })
} catch {
  /* dotenv optional at Workbox generate time */
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const listenCdn = (process.env.EXPO_PUBLIC_LISTEN_CDN_URL || '').replace(/\/$/, '')

/** @type {import('workbox-build').RuntimeCaching[]} */
const runtimeCaching = [
  {
    urlPattern: /^https:\/\/.*\.supabase\.co\/functions\/v1\/.*/i,
    handler: 'NetworkOnly',
  },
  {
    urlPattern: /^https:\/\/v2\.api\.medito\.dev\/.*/i,
    handler: 'StaleWhileRevalidate',
    options: {
      cacheName: 'listen-api',
      expiration: {
        maxEntries: 64,
        maxAgeSeconds: 60 * 60 * 24,
      },
      cacheableResponse: {
        statuses: [200],
      },
    },
  },
  {
    urlPattern: /^https:\/\/auth\.medito\.dev\/.*/i,
    handler: 'NetworkOnly',
  },
  {
    urlPattern: /^https:\/\/.*\.medito\.app\/.*/i,
    handler: 'CacheFirst',
    options: {
      cacheName: 'listen-media',
      expiration: {
        maxEntries: 120,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      },
      cacheableResponse: {
        statuses: [200],
      },
    },
  },
]

if (listenCdn) {
  runtimeCaching.push({
    urlPattern: new RegExp(`^${escapeRegex(listenCdn)}/.*`, 'i'),
    handler: 'CacheFirst',
    options: {
      cacheName: 'praani-listen-cdn',
      expiration: {
        maxEntries: 200,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      },
      cacheableResponse: {
        statuses: [0, 200],
      },
    },
  })
}

runtimeCaching.push(
  {
    urlPattern: /^https:\/\/goofy-ritchie-dd0c3d\.netlify\.app\/meditations\/.*/i,
    handler: 'CacheFirst',
    options: {
      cacheName: 'legacy-meditations',
      expiration: {
        maxEntries: 24,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      },
      cacheableResponse: {
        statuses: [200],
      },
    },
  },
  {
    // PWA / favicon must refresh when logo updates — never CacheFirst for a year.
    urlPattern: ({ url }) =>
      url.pathname === '/favicon.png' ||
      url.pathname.startsWith('/icons/') ||
      url.pathname === '/manifest.json',
    handler: 'NetworkFirst',
    options: {
      cacheName: 'praani-pwa-chrome',
      networkTimeoutSeconds: 3,
      expiration: {
        maxEntries: 32,
        maxAgeSeconds: 60 * 60 * 24,
      },
      cacheableResponse: {
        statuses: [200],
      },
    },
  },
  {
    urlPattern: ({ request, url }) =>
      request.destination === 'image' &&
      url.pathname !== '/favicon.png' &&
      !url.pathname.startsWith('/icons/'),
    handler: 'CacheFirst',
    options: {
      cacheName: 'images',
      expiration: {
        maxEntries: 200,
        maxAgeSeconds: 60 * 60 * 24 * 14,
      },
    },
  }
)

/** @type {import('workbox-build').GenerateSWOptions} */
module.exports = {
  globDirectory: 'dist',
  globPatterns: ['**/*.{js,css,html,ico,png,webp,svg,json,mp3}'],
  // Icons / favicon use NetworkFirst + versioned URLs — do not freeze them in precache.
  globIgnores: ['**/node_modules/**/*', 'icons/**', 'favicon.png'],
  /** AppEntry bundle is ~4 MB; default 2 MB limit skips it and breaks offline + stale-hash 404s. */
  maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
  swDest: 'dist/sw.js',
  clientsClaim: true,
  skipWaiting: false,
  cleanupOutdatedCaches: true,
  importScripts: ['pwa-sw-extra.js'],
  navigateFallback: '/index.html',
  navigateFallbackDenylist: [/^\/_/, /\/[^/?]+\.[^/]+$/],
  runtimeCaching,
}
