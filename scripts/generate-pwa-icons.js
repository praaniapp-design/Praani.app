/**
 * Generates app icons, favicons, splash, and PWA icons from assets/images/icon.png
 * Run: node scripts/generate-pwa-icons.js
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const srcIcon = path.join(ROOT, 'assets/images/icon.png')
const adaptiveIcon = path.join(ROOT, 'assets/images/adaptive-icon.png')
const outDir = path.join(ROOT, 'public/icons')
const publicFavicon = path.join(ROOT, 'public/favicon.png')
const assetsFavicon = path.join(ROOT, 'assets/images/favicon.png')
const splashOut = path.join(ROOT, 'assets/images/splash.png')

/** Pure white icon plate (matches app mark). */
const BRAND_WHITE = { r: 255, g: 255, b: 255, alpha: 1 }
/** Splash band only — theme primary behind the white icon. */
const BRAND_GREEN = { r: 46, g: 94, b: 78, alpha: 1 }

const pwaSizes = [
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

  if (!fs.existsSync(srcIcon)) {
    console.error(`Missing source icon: ${srcIcon}`)
    process.exit(1)
  }

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true })
  }

  const resizeIcon = (source, size, outPath, background = BRAND_WHITE) =>
    sharp(source)
      .resize(size, size, { fit: 'contain', background })
      .flatten({ background })
      .png()
      .toFile(outPath)

  for (const { name, size, source } of pwaSizes) {
    if (!fs.existsSync(source)) {
      console.warn(`Skip ${name}: missing ${source}`)
      continue
    }
    const outPath = path.join(outDir, name)
    await resizeIcon(source, size, outPath, BRAND_WHITE)
    console.log(`Wrote ${outPath}`)
  }

  for (const size of [48, 32]) {
    const outPath = size === 48 ? assetsFavicon : publicFavicon
    await resizeIcon(srcIcon, size, outPath, BRAND_WHITE)
    console.log(`Wrote ${outPath}`)
  }

  // Splash: green field with white-plated icon centered (icon itself stays white).
  const splashIcon = await sharp(srcIcon)
    .resize(420, 420, { fit: 'contain', background: BRAND_WHITE })
    .flatten({ background: BRAND_WHITE })
    .png()
    .toBuffer()

  await sharp({
    create: {
      width: 1284,
      height: 2778,
      channels: 4,
      background: BRAND_GREEN,
    },
  })
    .composite([{ input: splashIcon, gravity: 'center' }])
    .png()
    .toFile(splashOut)
  console.log(`Wrote ${splashOut}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
