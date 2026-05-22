/**
 * Generates PWA icons from assets/images/icon.png
 * Run: node scripts/generate-pwa-icons.js
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const srcIcon = path.join(ROOT, 'assets/images/icon.png')
const adaptiveIcon = path.join(ROOT, 'assets/images/adaptive-icon.png')
const outDir = path.join(ROOT, 'public/icons')

const sizes = [
  { name: 'icon-192.png', size: 192, source: srcIcon },
  { name: 'icon-512.png', size: 512, source: srcIcon },
  { name: 'icon-512-maskable.png', size: 512, source: adaptiveIcon },
  { name: 'apple-touch-icon.png', size: 180, source: srcIcon },
]

async function main() {
  let sharp
  try {
    sharp = require('sharp')
  } catch {
    console.error('Install sharp first: npm install --save-dev sharp')
    process.exit(1)
  }

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true })
  }

  for (const { name, size, source } of sizes) {
    if (!fs.existsSync(source)) {
      console.warn(`Skip ${name}: missing ${source}`)
      continue
    }
    const outPath = path.join(outDir, name)
    await sharp(source)
      .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .png()
      .toFile(outPath)
    console.log(`Wrote ${outPath}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
