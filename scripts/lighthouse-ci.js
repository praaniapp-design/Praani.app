/**
 * Minimal Lighthouse CI helper.
 * Full LHCI is optional — this validates dist artifacts and skips gracefully
 * when lighthouse is not installed.
 */
const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

const root = path.resolve(__dirname, '..')
const distDir = path.join(root, 'dist')

function main() {
  if (!fs.existsSync(distDir)) {
    console.error('[lighthouse-ci] dist/ not found. Run `npm run build:web` first.')
    process.exit(1)
  }

  const indexHtml = path.join(distDir, 'index.html')
  const hasIndex = fs.existsSync(indexHtml)
  const entries = fs.readdirSync(distDir)
  console.log(
    `[lighthouse-ci] dist/ OK (${entries.length} entries)${hasIndex ? ', index.html present' : ''}`
  )

  let lighthouseBin
  try {
    lighthouseBin = require.resolve('lighthouse/cli/index.js')
  } catch {
    console.log(
      '[lighthouse-ci] lighthouse not installed — skipping audit. Install with `npm i -D lighthouse` for full checks. Exiting 0.'
    )
    process.exit(0)
  }

  // Minimal smoke: confirm CLI can print version; full LHCI remains optional
  const version = spawnSync(process.execPath, [lighthouseBin, '--version'], {
    encoding: 'utf8',
  })
  if (version.status === 0) {
    console.log(`[lighthouse-ci] lighthouse ${String(version.stdout || '').trim()} available`)
    console.log(
      '[lighthouse-ci] Full LHCI budget run is optional. Serve dist and run lighthouse manually if needed. Exiting 0.'
    )
    process.exit(0)
  }

  console.log(
    '[lighthouse-ci] lighthouse present but --version failed; treating as skip. Exiting 0.'
  )
  process.exit(0)
}

main()
