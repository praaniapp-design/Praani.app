/**
 * Upload assets to Cloudflare R2 and print URL mapping for soundTherapy.ts / env.
 *
 * Prerequisites:
 * - AWS CLI configured for R2 (S3-compatible endpoint)
 * - R2_BUCKET and R2_PUBLIC_URL in environment
 *
 * Usage:
 *   set R2_BUCKET=heylinda-cdn
 *   set R2_PUBLIC_URL=https://cdn.heylinda.com
 *   node scripts/migrate-to-r2.js
 */
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const bucket = process.env.R2_BUCKET
const publicUrl = (process.env.R2_PUBLIC_URL || 'https://cdn.heylinda.com').replace(/\/$/, '')

if (!bucket) {
  console.error('Set R2_BUCKET to your Cloudflare R2 bucket name.')
  process.exit(1)
}

const uploads = [
  { local: 'assets/audio', remote: 'audio' },
  { local: 'assets/images', remote: 'images' },
]

console.log('# Hey Linda R2 migration')
console.log(`# Public base: ${publicUrl}`)
console.log('')

for (const { local, remote } of uploads) {
  const dir = path.join(__dirname, '..', local)
  if (!fs.existsSync(dir)) {
    console.warn(`Skip missing: ${dir}`)
    continue
  }
  const cmd = `aws s3 sync "${dir}" "s3://${bucket}/${remote}" --endpoint-url "${
    process.env.R2_ENDPOINT || ''
  }"`
  console.log(`> ${cmd}`)
  try {
    if (process.env.R2_ENDPOINT) {
      execSync(cmd, { stdio: 'inherit' })
    } else {
      console.log('  (skipped — set R2_ENDPOINT for S3-compatible API)')
    }
  } catch (e) {
    console.error(e.message)
  }
}

console.log('')
console.log('Sound therapy URLs:')
console.log(`  EXPO_PUBLIC_LISTEN_CDN_URL=${publicUrl}`)
console.log(`  Place binaural MP3s at: ${publicUrl}/sound/*.mp3`)
