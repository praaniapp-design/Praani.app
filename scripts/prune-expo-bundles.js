/**
 * Keep only the AppEntry bundle referenced in dist/index.html (removes stale hashes).
 */
const fs = require('fs')
const path = require('path')

const dist = path.join(__dirname, '..', 'dist')
const indexPath = path.join(dist, 'index.html')
const webDir = path.join(dist, '_expo', 'static', 'js', 'web')

if (!fs.existsSync(indexPath) || !fs.existsSync(webDir)) {
  console.log('prune-expo-bundles: skip (dist not ready)')
  process.exit(0)
}

const indexHtml = fs.readFileSync(indexPath, 'utf8')
const match = indexHtml.match(/AppEntry-[a-f0-9]+\.js/)
if (!match) {
  console.warn('prune-expo-bundles: no AppEntry script in index.html')
  process.exit(0)
}

const active = match[0]
let removed = 0
for (const file of fs.readdirSync(webDir)) {
  if (file.startsWith('AppEntry-') && file !== active) {
    fs.unlinkSync(path.join(webDir, file))
    removed += 1
    console.log(`Removed stale bundle: ${file}`)
  }
}
console.log(`Active bundle: ${active}${removed ? ` (pruned ${removed})` : ''}`)
