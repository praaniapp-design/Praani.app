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

/** Matches the logo background green. */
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

  const resizeIcon = (source, size, outPath) =>
    sharp(source)
      .resize(size, size, { fit: 'contain', background: BRAND_GREEN })
      .png()
      .toFile(outPath)

  for (const { name, size, source } of pwaSizes) {
    if (!fs.existsSync(source)) {
      console.warn(`Skip ${name}: missing ${source}`)
      continue
    }
    const outPath = path.join(outDir, name)
    await resizeIcon(source, size, outPath)
    console.log(`Wrote ${outPath}`)
  }

  for (const size of [48, 32]) {
    const outPath = size === 48 ? assetsFavicon : publicFavicon
    await resizeIcon(srcIcon, size, outPath)
    console.log(`Wrote ${outPath}`)
  }

  await sharp({
    create: {
      width: 1284,
      height: 2778,
      channels: 4,
      background: BRAND_GREEN,
    },
  })
    .composite([
      {
        input: await sharp(srcIcon)
          .resize(420, 420, { fit: 'contain', background: BRAND_GREEN })
          .png()
          .toBuffer(),
        gravity: 'center',
      },
    ])
    .png()
    .toFile(splashOut)
  console.log(`Wrote ${splashOut}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
