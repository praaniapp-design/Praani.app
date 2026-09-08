/**
 * Web artifact budget gate (L5).
 *
 * Deterministic replacement for the previous `lighthouse-ci.js`, which only
 * checked that dist/ existed and always exited 0 — so it could never fail.
 *
 * Budgets are uncompressed bytes measured against the real `npm run build:web`
 * output. Raise them deliberately in a PR, never to make CI green.
 */
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')
const distDir = path.join(root, 'dist')

// Measured 8 Sept 2026: entry 4,827,631 B / total JS 4,941,033 B.
// Headroom is intentionally small so a bundle regression is visible.
const BUDGETS = {
  entryJsBytes: Number(process.env.BUDGET_ENTRY_JS_BYTES || 5_200_000),
  totalJsBytes: Number(process.env.BUDGET_TOTAL_JS_BYTES || 5_500_000),
}

const REQUIRED_ARTIFACTS = ['index.html', 'manifest.json', 'sw.js']

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })
}

function mb(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

function main() {
  const failures = []

  if (!fs.existsSync(distDir)) {
    console.error('[web-budget] dist/ not found. Run `npm run build:web` first.')
    process.exit(1)
  }

  for (const artifact of REQUIRED_ARTIFACTS) {
    if (!fs.existsSync(path.join(distDir, artifact))) {
      failures.push(`missing required artifact dist/${artifact}`)
    }
  }

  const jsFiles = walk(distDir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => ({ name: path.relative(distDir, f), bytes: fs.statSync(f).size }))
    .sort((a, b) => b.bytes - a.bytes)

  if (jsFiles.length === 0) {
    failures.push('no .js bundles found in dist/')
  }

  const totalJs = jsFiles.reduce((sum, f) => sum + f.bytes, 0)
  const entry = jsFiles[0]

  console.log(`[web-budget] ${jsFiles.length} JS bundles, ${mb(totalJs)} total`)
  for (const f of jsFiles.slice(0, 5)) {
    console.log(`[web-budget]   ${f.name} — ${mb(f.bytes)}`)
  }

  if (entry && entry.bytes > BUDGETS.entryJsBytes) {
    failures.push(
      `entry bundle ${entry.name} is ${mb(entry.bytes)}, over the ${mb(
        BUDGETS.entryJsBytes
      )} budget`
    )
  }
  if (totalJs > BUDGETS.totalJsBytes) {
    failures.push(`total JS is ${mb(totalJs)}, over the ${mb(BUDGETS.totalJsBytes)} budget`)
  }

  if (failures.length > 0) {
    console.error('\n[web-budget] FAILED:')
    for (const f of failures) {
      console.error(`  - ${f}`)
    }
    console.error(
      '\nIf the growth is intended, raise the budget in scripts/check-web-budget.js in the same PR.'
    )
    process.exit(1)
  }

  console.log('[web-budget] OK — all artifacts present and within budget.')
}

main()
