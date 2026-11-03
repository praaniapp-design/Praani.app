/**
 * Ensure Cloudflare Pages SPA fallback exists in dist output.
 */
const fs = require('fs')
const path = require('path')

const dist = path.join(__dirname, '..', 'dist')
const redirectsPath = path.join(dist, '_redirects')

if (!fs.existsSync(dist)) {
  console.log('write-cloudflare-redirects: skip (dist not ready)')
  process.exit(0)
}

fs.writeFileSync(redirectsPath, '/login /signin 302\n/* /index.html 200\n', 'utf8')
console.log('Wrote dist/_redirects for Cloudflare Pages SPA fallback')
