/**
 * Writes supabase/functions/_shared/praaniLogoDataUri.ts from the app icon.
 * Run after regenerating assets/images/icon.png
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const ROOT = path.join(__dirname, '..')
const src = path.join(ROOT, 'assets/images/icon.png')
const out = path.join(ROOT, 'supabase/functions/_shared/praaniLogoDataUri.ts')

async function main() {
  const buf = await sharp(src)
    .resize(128, 128, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .png()
    .toBuffer()
  const b64 = buf.toString('base64')
  const body =
    '/** Auto-generated Praani mark for receipt/email HTML. Do not edit by hand. */\n' +
    `export const PRAANI_LOGO_DATA_URI = 'data:image/png;base64,${b64}'\n`
  fs.writeFileSync(out, body)
  console.log(`Wrote ${out} (${b64.length} chars)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
