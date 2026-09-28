/**
 * Generates app icons, favicons, splash, and PWA icons from assets/images/icon.png
 * Run: node scripts/generate-pwa-icons.js
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const srcIcon = path.join(ROOT, 'assets/images/icon.png')
const outDir = path.join(ROOT, 'public/icons')
const publicFavicon = path.join(ROOT, 'public/favicon.png')
const assetsFavicon = path.join(ROOT, 'assets/images/favicon.png')
const splashOut = path.join(ROOT, 'assets/images/splash.png')

/** Opaque plate for maskable / iOS home icons — brand green, never white. */
const BRAND_PLATE = { r: 46, g: 94, b: 78, alpha: 1 }
/** Splash band — theme primary behind the transparent mark. */
const BRAND_GREEN = { r: 46, g: 94, b: 78, alpha: 1 }
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 }

const pwaSizes = [
  { name: 'icon-192.png', size: 192, source: srcIcon, flatten: true },
  { name: 'icon-512.png', size: 512, source: srcIcon, flatten: true },
  { name: 'apple-touch-icon.png', size: 180, source: srcIcon, flatten: true },
]

/**
 * Same artwork as the home icon, scaled inside the 80% maskable safe zone
 * on the brand green plate. Does not redesign the illustration.
 */
async function writeMaskable(sharp, size, filename) {
  const safe = Math.round(size * 0.8)
  const full = await sharp(srcIcon)
    .resize(size, size, { fit: 'contain', background: BRAND_PLATE })
    .flatten({ background: BRAND_PLATE })
    .png()
    .toBuffer()
  const scaled = await sharp(full).resize(safe, safe).png().toBuffer()
  const outPath = path.join(outDir, filename)
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: BRAND_PLATE,
    },
  })
    .composite([{ input: scaled, gravity: 'center' }])
    .png()
    .toFile(outPath)
  console.log(`Wrote ${outPath}`)
}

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

  const writeIcon = async (source, size, outPath, flatten) => {
    let pipeline = sharp(source).resize(size, size, {
      fit: 'contain',
      background: flatten ? BRAND_PLATE : TRANSPARENT,
    })
    if (flatten) {
      pipeline = pipeline.flatten({ background: BRAND_PLATE })
    }
    await pipeline.png().toFile(outPath)
  }

  for (const { name, size, source, flatten } of pwaSizes) {
    if (!fs.existsSync(source)) {
      console.warn(`Skip ${name}: missing ${source}`)
      continue
    }
    const outPath = path.join(outDir, name)
    await writeIcon(source, size, outPath, flatten)
    console.log(`Wrote ${outPath}`)
  }

  await writeMaskable(sharp, 512, 'icon-512-maskable.png')
  await writeMaskable(sharp, 192, 'icon-192-maskable.png')

  for (const size of [48, 32]) {
    const outPath = size === 48 ? assetsFavicon : publicFavicon
    await writeIcon(srcIcon, size, outPath, false)
    console.log(`Wrote ${outPath}`)
  }

  const splashIcon = await sharp(srcIcon)
    .resize(420, 420, { fit: 'contain', background: TRANSPARENT })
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
