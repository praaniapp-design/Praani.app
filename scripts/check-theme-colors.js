/* eslint-disable no-console */
const { execSync } = require('child_process')

const blockedPatterns = [
  /#000000\b/i,
  /#000\b/i,
  /#4ADE80\b/i,
  /#5CE1E6\b/i,
  /#8AB4F8\b/i,
  /#2DD4BF\b/i,
  /#6B8FEE\b/i,
]

const targetDiff = execSync('git diff --unified=0 -- "*.ts" "*.tsx"').toString()
const addedLines = targetDiff
  .split('\n')
  .filter((line) => line.startsWith('+') && !line.startsWith('+++'))

const violations = []

for (const line of addedLines) {
  for (const pattern of blockedPatterns) {
    if (pattern.test(line)) {
      violations.push(line.trim())
      break
    }
  }
}

if (violations.length > 0) {
  console.error('Theme guard failed: blocked color literals found in added lines.')
  for (const v of violations) {
    console.error(`  ${v}`)
  }
  process.exit(1)
}

console.log('Theme guard passed: no blocked color literals in added lines.')
