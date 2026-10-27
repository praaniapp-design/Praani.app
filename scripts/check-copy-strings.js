/**
 * Copy lint for membership / billing / profile surfaces.
 * Fails when hardcoded user-visible prop strings appear outside ProductCopy
 * on the money-critical paths. Broader hubs remain on the allowlist burn-down.
 *
 * Usage: node scripts/check-copy-strings.js
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')

/** Critical paths that must prefer ProductCopy. */
const SCAN_GLOBS = [
  'screens/KitJoinScreen.tsx',
  'screens/HeadphoneClaimScreen.tsx',
  'screens/VerifyOrgEmailScreen.tsx',
  'screens/Profile/index.tsx',
  'screens/Profile/ManageDataScreen.tsx',
  'components/billing',
  'components/membership',
]

/** Files still burning down inside those paths. */
const ALLOWLIST = new Set([
  'screens/KitJoinScreen.tsx',
  'screens/HeadphoneClaimScreen.tsx',
  'screens/VerifyOrgEmailScreen.tsx',
  'screens/Profile/index.tsx',
  'screens/Profile/ManageDataScreen.tsx',
  'components/billing/BillingSyncErrorStrip.tsx',
  'components/billing/PaywallSheet.tsx',
  'components/billing/MembershipGuestStrip.tsx',
  'components/billing/BillingPaywallProvider.tsx',
  'components/billing/ProfileIdentityCard.tsx',
  'components/membership/PlanSelector.tsx',
  'components/membership/FormPrimitives.tsx',
  'components/membership/FormSelect.tsx',
  'components/membership/StudioFormShell.tsx',
])

const STRING_RE =
  /(?:accessibilityLabel|label|title|placeholder|message|confirmLabel|cancelLabel)\s*[:=]\s*['"`]([^'"`]{3,})['"`]/g

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  const st = fs.statSync(dir)
  if (st.isFile()) {
    out.push(dir)
    return out
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (/\.(tsx|ts)$/.test(entry.name) && !entry.name.includes('.test.')) out.push(full)
  }
  return out
}

const files = []
for (const g of SCAN_GLOBS) {
  walk(path.join(ROOT, g), files)
}

const violations = []
for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/')
  if (ALLOWLIST.has(rel)) continue
  const src = fs.readFileSync(file, 'utf8')
  // Skip if file already imports ProductCopy (still flag raw prop strings)
  let m
  STRING_RE.lastIndex = 0
  while ((m = STRING_RE.exec(src))) {
    const value = m[1].trim()
    if (/^https?:|^#|^\/|^\$/.test(value)) continue
    if (value.length < 4) continue
    violations.push(`${rel}: hardcoded prop string "${value}"`)
  }
}

/**
 * Banned words in user-visible strings (string literals only; comments are ignored).
 * Praani is positioned for working professionals — never "bank" / "bank employee" / "reimbursement".
 */
const BANNED = [/\bbank(s|ing)?\b/i, /\breimburse(ment|d)?\b/i]
const BANNED_SCAN = [
  'constants/ProductCopy.ts',
  'services/billing',
  'moment/content',
  'screens/KitJoinScreen.tsx',
  'screens/HeadphoneClaimScreen.tsx',
  'components/billing',
  'components/membership',
]
const LITERAL_RE = /(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
}
const bannedFiles = []
for (const g of BANNED_SCAN) walk(path.join(ROOT, g), bannedFiles)
for (const file of bannedFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/')
  const src = stripComments(fs.readFileSync(file, 'utf8'))
  let m
  LITERAL_RE.lastIndex = 0
  while ((m = LITERAL_RE.exec(src))) {
    const value = m[2]
    // Matching on lowercase input text (e.g. lower.includes('bank')) is logic, not copy.
    if (/^[a-z]+$/.test(value) && value.length < 12) continue
    for (const re of BANNED) {
      if (re.test(value)) violations.push(`${rel}: banned word in "${value.slice(0, 80)}"`)
    }
  }
}

if (violations.length) {
  console.error('Copy lint failed — move strings into ProductCopy.ts:\n')
  for (const v of violations.slice(0, 40)) console.error('  ' + v)
  if (violations.length > 40) console.error(`  …and ${violations.length - 40} more`)
  process.exit(1)
}

console.log(`Copy lint OK (${files.length} membership/billing/profile files scanned; ${bannedFiles.length} files checked for banned words).`)
