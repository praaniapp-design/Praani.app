/**
 * Compress hub/card PNGs to WebP and remove originals.
 * Run: node scripts/compress-hub-images.js
 */
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')

const HERO_NAMES = new Set([
  'breathe-hub-hero',
  'breathe-program-morning',
  'breathe-session-bg',
  'yoga-hub-hero',
  'yoga-morning-routine',
  'yoga-evening-wind-down',
])

const HERO_MAX_WIDTH = 1200
const CARD_MAX_WIDTH = 800
const WEBP_QUALITY = 82

async function main() {
  let sharp
  try {
    sharp = require('sharp')
  } catch {
    console.error('Install sharp: npm install --save-dev sharp')
    process.exit(1)
  }

  const jobs = []

  const breatheDir = path.join(ROOT, 'assets/images/breathe')
  if (fs.existsSync(breatheDir)) {
    for (const file of fs.readdirSync(breatheDir)) {
      if (!file.endsWith('.png')) {
        continue
      }
      const base = path.basename(file, '.png')
      jobs.push({
        input: path.join(breatheDir, file),
        output: path.join(breatheDir, `${base}.webp`),
        maxWidth: HERO_NAMES.has(base) ? HERO_MAX_WIDTH : CARD_MAX_WIDTH,
      })
    }
  }

  const yogaDir = path.join(ROOT, 'assets/images/yoga')
  for (const file of fs.readdirSync(yogaDir)) {
    if (!file.endsWith('.png')) {
      continue
    }
    const base = path.basename(file, '.png')
    jobs.push({
      input: path.join(yogaDir, file),
      output: path.join(yogaDir, `${base}.webp`),
      maxWidth: HERO_MAX_WIDTH,
    })
  }

  const coursesDir = path.join(yogaDir, 'courses')
  const hashToOutput = new Map()

  if (fs.existsSync(coursesDir)) {
    for (const file of fs.readdirSync(coursesDir)) {
      if (!file.endsWith('.png')) {
        continue
      }
      const input = path.join(coursesDir, file)
      const hash = crypto.createHash('md5').update(fs.readFileSync(input)).digest('hex')
      const base = path.basename(file, '.png')
      const output = path.join(coursesDir, `${base}.webp`)

      if (hashToOutput.has(hash)) {
        jobs.push({
          input,
          output,
          maxWidth: CARD_MAX_WIDTH,
          skipEncode: true,
          copyFrom: hashToOutput.get(hash),
        })
      } else {
        jobs.push({ input, output, maxWidth: CARD_MAX_WIDTH, hash })
      }
    }
  }

  const homeDir = path.join(ROOT, 'assets/images/home')
  if (fs.existsSync(homeDir)) {
    for (const file of fs.readdirSync(homeDir)) {
      if (!file.endsWith('.jpg') && !file.endsWith('.jpeg')) {
        continue
      }
      const base = path.basename(file).replace(/\.(jpe?g)$/i, '')
      if (!fs.existsSync(path.join(homeDir, `${base}.webp`))) {
        jobs.push({
          input: path.join(homeDir, file),
          output: path.join(homeDir, `${base}.webp`),
          maxWidth: HERO_MAX_WIDTH,
        })
      }
    }
  }

  let totalIn = 0
  let totalOut = 0

  for (const job of jobs) {
    if (job.skipEncode) {
      fs.copyFileSync(job.copyFrom, job.output)
      const outSize = fs.statSync(job.output).size
      totalOut += outSize
      totalIn += fs.statSync(job.input).size
      fs.unlinkSync(job.input)
      console.log(
        `Copied duplicate -> ${path.relative(ROOT, job.output)} (${(outSize / 1024).toFixed(1)} KB)`
      )
      continue
    }

    const inStat = fs.statSync(job.input)
    totalIn += inStat.size

    await sharp(job.input)
      .resize(job.maxWidth, null, { withoutEnlargement: true, fit: 'inside' })
      .webp({ quality: WEBP_QUALITY })
      .toFile(job.output)

    const outSize = fs.statSync(job.output).size
    totalOut += outSize

    if (job.hash) {
      hashToOutput.set(job.hash, job.output)
    }

    fs.unlinkSync(job.input)
    console.log(
      `${path.relative(ROOT, job.input)} -> ${path.relative(ROOT, job.output)} ` +
        `(${(inStat.size / 1024 / 1024).toFixed(2)} MB -> ${(outSize / 1024).toFixed(1)} KB)`
    )
  }

  console.log(
    `\nDone: ${jobs.length} files, ${(totalIn / 1024 / 1024).toFixed(1)} MB in -> ${(
      totalOut /
      1024 /
      1024
    ).toFixed(2)} MB out`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
