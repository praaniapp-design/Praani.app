/**
 * Bust PWA / favicon cache by content-hashing icon assets and rewriting
 * public/manifest.json, index.html, and pwa-sw-extra.js query strings.
 * Run before web export so dist picks up versioned URLs.
 *
 * Usage: node scripts/bust-pwa-icon-cache.js
 */
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const PUBLIC = path.join(ROOT, 'public')

const HASH_SOURCES = [
  path.join(ROOT, 'assets/images/icon.png'),
  path.join(ROOT, 'assets/images/adaptive-icon.png'),
  path.join(ROOT, 'assets/images/favicon.png'),
  path.join(PUBLIC, 'favicon.png'),
  path.join(PUBLIC, 'icons/icon-192.png'),
  path.join(PUBLIC, 'icons/icon-512.png'),
  path.join(PUBLIC, 'icons/icon-512-maskable.png'),
  path.join(PUBLIC, 'icons/icon-192-maskable.png'),
  path.join(PUBLIC, 'icons/apple-touch-icon.png'),
]

function fileHash(filePath) {
  if (!fs.existsSync(filePath)) {
    return ''
  }
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').slice(0, 10)
}

function computeVersion() {
  const h = crypto.createHash('sha256')
  for (const file of HASH_SOURCES) {
    h.update(fileHash(file))
  }
  return h.digest('hex').slice(0, 10)
}

function withV(url, v) {
  const base = url.split('?')[0]
  return `${base}?v=${v}`
}

function patchManifest(v) {
  const file = path.join(PUBLIC, 'manifest.json')
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (Array.isArray(manifest.icons)) {
    manifest.icons = manifest.icons.map((icon) => ({
      ...icon,
      src: withV(icon.src, v),
    }))
  }
  fs.writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  console.log(`Updated manifest.json icons → ?v=${v}`)
}

function patchIndexHtml(v) {
  const file = path.join(PUBLIC, 'index.html')
  let html = fs.readFileSync(file, 'utf8')
  html = html.replace(/href="\/manifest\.json[^"]*"/, `href="${withV('/manifest.json', v)}"`)
  html = html.replace(/href="\/favicon\.png[^"]*"/, `href="${withV('/favicon.png', v)}"`)
  html = html.replace(
    /href="\/icons\/apple-touch-icon\.png[^"]*"/,
    `href="${withV('/icons/apple-touch-icon.png', v)}"`
  )
  fs.writeFileSync(file, html, 'utf8')
  console.log(`Updated index.html icon links → ?v=${v}`)
}

function patchSwExtra(v) {
  const file = path.join(PUBLIC, 'pwa-sw-extra.js')
  let js = fs.readFileSync(file, 'utf8')
  js = js.replace(
    /icon:\s*'\/icons\/icon-192\.png[^']*'/,
    `icon: '${withV('/icons/icon-192.png', v)}'`
  )
  js = js.replace(
    /badge:\s*'\/icons\/icon-192\.png[^']*'/,
    `badge: '${withV('/icons/icon-192.png', v)}'`
  )
  fs.writeFileSync(file, js, 'utf8')
  console.log(`Updated pwa-sw-extra.js → ?v=${v}`)
}

function writeVersionFile(v) {
  const file = path.join(PUBLIC, 'pwa-icon-version.json')
  fs.writeFileSync(
    file,
    `${JSON.stringify({ v, generatedAt: new Date().toISOString() }, null, 2)}\n`
  )
}

const v = computeVersion()
patchManifest(v)
patchIndexHtml(v)
patchSwExtra(v)
writeVersionFile(v)
console.log(`PWA icon cache bust version: ${v}`)
