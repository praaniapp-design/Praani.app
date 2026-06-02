/** @type {import('workbox-build').GenerateSWOptions} */
module.exports = {
  globDirectory: 'dist',
  globPatterns: ['**/*.{js,css,html,ico,png,webp,svg,woff,woff2,json,mp3}'],
  /** AppEntry bundle is ~4 MB; default 2 MB limit skips it and breaks offline + stale-hash 404s. */
  maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
  swDest: 'dist/sw.js',
  clientsClaim: true,
  skipWaiting: false,
  cleanupOutdatedCaches: true,
  importScripts: ['pwa-sw-extra.js'],
  navigateFallback: '/index.html',
  navigateFallbackDenylist: [/^\/_/, /\/[^/?]+\.[^/]+$/],
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/.*\.supabase\.co\/functions\/v1\/.*/i,
      handler: 'NetworkOnly',
    },
    {
      urlPattern: /^https:\/\/v2\.api\.medito\.dev\/.*/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'medito-api',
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
        cacheName: 'medito-media',
        expiration: {
          maxEntries: 120,
          maxAgeSeconds: 60 * 60 * 24 * 30,
        },
        cacheableResponse: {
          statuses: [200],
        },
      },
    },
    {
      urlPattern: /^https:\/\/cdn\.heylinda\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'heylinda-listen-cdn',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 60 * 60 * 24 * 30,
        },
        cacheableResponse: {
          statuses: [0, 200],
        },
      },
    },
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
      urlPattern: ({ request }) => request.destination === 'image',
      handler: 'CacheFirst',
      options: {
        cacheName: 'images',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 60 * 60 * 24 * 14,
        },
      },
    },
  ],
}
