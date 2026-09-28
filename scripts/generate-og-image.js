/**
 * Link-preview image and the static boot mark.
 * Cream ground, existing artwork, the word Praani in Fraunces.
 * Run: node scripts/generate-og-image.js
 */
const { execSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const srcIcon = path.join(ROOT, 'assets/images/icon.png')
const fontFile = path.join(
  ROOT,
  'node_modules/@expo-google-fonts/fraunces/700Bold/Fraunces_700Bold.ttf'
)
const ogOut = path.join(ROOT, 'public/og.png')
const bootOut = path.join(ROOT, 'public/boot-mark.png')

const CREAM = { r: 255, g: 251, b: 246, alpha: 1 }
const INK = '#1A2B25'

function keyEdgeWhite(raw, width, height, channels) {
  const count = width * height
  const bg = new Uint8Array(count)
  const stack = []
  const nearWhite = (i) => {
    const o = i * channels
    return raw[o] >= 246 && raw[o + 1] >= 246 && raw[o + 2] >= 246
  }
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return
    const i = y * width + x
    if (bg[i] || !nearWhite(i)) return
    bg[i] = 1
    stack.push(i)
  }
  for (let x = 0; x < width; x += 1) {
    push(x, 0)
    push(x, height - 1)
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y)
    push(width - 1, y)
  }
  while (stack.length) {
    const i = stack.pop()
    const x = i % width
    const y = (i / width) | 0
    push(x - 1, y)
    push(x + 1, y)
    push(x, y - 1)
    push(x, y + 1)
  }
  const out = Buffer.from(raw)
  for (let i = 0; i < count; i += 1) {
    if (bg[i]) out[i * channels + 3] = 0
  }
  return out
}

async function artworkOnCream(sharp) {
  const { data, info } = await sharp(srcIcon).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const keyed = keyEdgeWhite(data, info.width, info.height, info.channels)
  return sharp(keyed, {
    raw: { width: info.width, height: info.height, channels: info.channels },
  })
    .trim()
    .png()
    .toBuffer()
}

async function wordPraani(sharp) {
  const svg = `<?xml version="1.0"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="160">
  <text x="600" y="118" text-anchor="middle" font-family="Fraunces" font-size="92" font-weight="700" fill="${INK}">Praani</text>
</svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

function useFraunces() {
  const fontDir = fs.mkdtempSync(path.join(os.tmpdir(), 'praani-font-'))
  fs.copyFileSync(fontFile, path.join(fontDir, 'Fraunces.ttf'))
  fs.mkdirSync(path.join(fontDir, 'cache'))
  const conf = path.join(fontDir, 'fonts.conf')
  fs.writeFileSync(
    conf,
    `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>${fontDir}</dir>
  <cachedir>${path.join(fontDir, 'cache')}</cachedir>
</fontconfig>
`
  )
  execSync(`fc-cache -f "${fontDir}"`, {
    env: { ...process.env, FONTCONFIG_FILE: conf },
  })
  process.env.FONTCONFIG_FILE = conf
}

async function main() {
  const sharp = require('sharp')
  if (!fs.existsSync(srcIcon)) {
    throw new Error(`Missing artwork: ${srcIcon}`)
  }
  if (!fs.existsSync(fontFile)) {
    throw new Error(`Missing Fraunces: ${fontFile}`)
  }
  useFraunces()

  const art = await artworkOnCream(sharp)
  const artPng = await sharp(art).resize({ height: 320, fit: 'inside' }).png().toBuffer()
  const artMeta = await sharp(artPng).metadata()
  const word = await sharp(await wordPraani(sharp)).trim().png().toBuffer()
  const wordMeta = await sharp(word).metadata()
  const gap = 36
  const group = artMeta.height + gap + wordMeta.height
  const artTop = Math.max(24, Math.round((630 - group) / 2))
  const artLeft = Math.round((1200 - artMeta.width) / 2)
  const wordTop = artTop + artMeta.height + gap
  const wordLeft = Math.round((1200 - wordMeta.width) / 2)

  await sharp({
    create: { width: 1200, height: 630, channels: 4, background: CREAM },
  })
    .composite([
      { input: artPng, left: artLeft, top: artTop },
      { input: word, left: wordLeft, top: wordTop },
    ])
    .png()
    .toFile(ogOut)
  console.log(
    `layout art ${artMeta.width}x${artMeta.height} @ ${artLeft},${artTop}; word ${wordMeta.width}x${wordMeta.height} @ ${wordLeft},${wordTop}`
  )

  const meta = await sharp(ogOut).metadata()
  if (meta.width !== 1200 || meta.height !== 630) {
    throw new Error(`og.png is ${meta.width}x${meta.height}, expected 1200x630`)
  }
  console.log(`Wrote ${ogOut} (${meta.width}x${meta.height})`)

  await sharp(srcIcon)
    .resize(168, 168, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toFile(bootOut)
  console.log(`Wrote ${bootOut}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
