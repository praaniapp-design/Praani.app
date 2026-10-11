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
    // Guided resets + the music bed (assets/audio/bed, our own same-origin mp3s): not precached. Cached the first time a reset plays
    // (the player warms this cache with a full GET); rangeRequests lets <audio> seek inside the cached file.
    // eslint-disable-next-line no-undef -- runs inside the service worker
    urlPattern: ({ url }) => url.origin === self.location.origin && /\.mp3$/i.test(url.pathname),
    handler: 'CacheFirst',
    options: {
      cacheName: 'praani-reset-audio-v1',
      rangeRequests: true,
      expiration: {
        maxEntries: 60,
        maxAgeSeconds: 60 * 60 * 24 * 60,
      },
      cacheableResponse: {
        statuses: [200],
      },
    },
  },
  {
    // Sound-tab ambient loops + Breathe soundscape (kept by founder decision).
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
  // App shell only (code, styles, fonts). Images and audio are cached at runtime when first used,
  // so installing the PWA no longer downloads ~40 MB of art and every reset up front.
  globPatterns: ['**/*.{js,css,html,ico,json,ttf,otf,woff,woff2}'],
  // Icons / favicon use NetworkFirst + versioned URLs — do not freeze them in precache.
  globIgnores: ['**/node_modules/**/*', 'icons/**', 'favicon.png', 'serve.json', 'metadata.json'],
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
