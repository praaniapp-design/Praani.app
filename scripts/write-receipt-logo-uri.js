/**
 * Writes logo assets used by HTML receipts/emails and the PDF receipt.
 * Run after regenerating assets/images/icon.png
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const ROOT = path.join(__dirname, '..')
const src = path.join(ROOT, 'assets/images/icon.png')
const htmlOut = path.join(ROOT, 'supabase/functions/_shared/praaniLogoDataUri.ts')
const pdfOut = path.join(ROOT, 'services/billing/receiptLogoJpeg.ts')
const SIZE = 64

async function main() {
  const png = await sharp(src)
    .resize(128, 128, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer()
  const b64 = png.toString('base64')
  fs.writeFileSync(
    htmlOut,
    '/** Auto-generated Praani mark for receipt/email HTML. Do not edit by hand. */\n' +
      `export const PRAANI_LOGO_DATA_URI = 'data:image/png;base64,${b64}'\n`
  )
  console.log(`Wrote ${htmlOut} (${b64.length} chars)`)

  const jpeg = await sharp(src)
    .resize(SIZE, SIZE, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .jpeg({ quality: 90, chromaSubsampling: '4:4:4' })
    .toBuffer()
  const hex = jpeg.toString('hex').toUpperCase()
  fs.writeFileSync(
    pdfOut,
    [
      '/** Auto-generated Praani mark for the PDF receipt. Do not edit by hand. */',
      `export const RECEIPT_LOGO_JPEG_WIDTH = ${SIZE}`,
      `export const RECEIPT_LOGO_JPEG_HEIGHT = ${SIZE}`,
      `export const RECEIPT_LOGO_JPEG_HEX = '${hex}'`,
      '',
    ].join('\n')
  )
  console.log(`Wrote ${pdfOut} (${jpeg.length} jpeg bytes)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
