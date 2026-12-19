/** Owner rule (2026-10-28): no "founder", no personal name, no Bala/Murugan in any shipped source. */
import fs from 'fs'
import path from 'path'

const ROOTS = [
  'app',
  'moment',
  'components',
  'screens',
  'data',
  'services',
  'utils',
  'constants',
  'public',
  'supabase/functions',
  'navigation',
  'hooks',
  'contexts',
  'legal',
  'engine',
  'redux',
  'types',
  'navigation',
]
const BANNED = /\bfounders?\b|\bbala\b|murugan/i

function walk(dir: string, out: string[]): void {
  if (!fs.existsSync(dir)) return
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (/\.(tsx?|jsx?|json|html|md|txt|webmanifest|css)$/.test(e.name)) out.push(p)
  }
}

describe('no founder or personal names in shipped sources', () => {
  it('finds none', () => {
    const files: string[] = []
    const root = path.join(__dirname, '..')
    ROOTS.forEach((r) => walk(path.join(root, r), files))
    for (const f of ['app.json', 'App.tsx', 'App.web.tsx', 'app.config.js', 'types.tsx'])
      files.push(path.join(root, f))
    const hits = files
      .filter((f) => fs.existsSync(f) && BANNED.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(root, f))
    expect(hits).toEqual([])
  })
})
