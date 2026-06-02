#!/usr/bin/env node
/**
 * Upload Hey Linda Listen catalog + media to Cloudflare R2.
 *
 * Prerequisites:
 *   npm install -g wrangler
 *   wrangler login
 *
 * Env:
 *   R2_BUCKET=heylinda-listen
 *   LISTEN_CDN_URL=https://cdn.heylinda.com
 *
 * Usage:
 *   node scripts/upload-listen-to-r2.mjs --mirror-dir "D:/Clone_wellness/medito-mirror-sample"
 *
 * Uploads:
 *   catalog/essentials.json
 *   ambient/*.mp3 (from mirror-dir/ambient)
 *   audio/** (optional, from mirror-dir/audio)
 *
 * Legacy Netlify MP3s: download once and place in ./listen-upload/audio/legacy/
 * before running with --legacy-dir ./listen-upload
 */

import { readFileSync, readdirSync, statSync, copyFileSync, mkdirSync, writeFileSync } from 'fs'
import { join, basename } from 'path'
import { execSync } from 'child_process'

const BUCKET = process.env.R2_BUCKET || 'heylinda-listen'
const CDN_URL = (process.env.LISTEN_CDN_URL || 'https://cdn.heylinda.com').replace(/\/$/, '')

function parseArgs() {
  const args = process.argv.slice(2)
  const out = { mirrorDir: '', legacyDir: '', dryRun: false }
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--mirror-dir') out.mirrorDir = args[++i] ?? ''
    if (args[i] === '--legacy-dir') out.legacyDir = args[++i] ?? ''
    if (args[i] === '--dry-run') out.dryRun = true
  }
  return out
}

function wranglerPut(localPath, r2Key, dryRun) {
  const cmd = `wrangler r2 object put ${BUCKET}/${r2Key} --file="${localPath}"`
  console.log(dryRun ? `[dry-run] ${cmd}` : cmd)
  if (!dryRun) execSync(cmd, { stdio: 'inherit' })
}

function walkFiles(dir) {
  const results = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) results.push(...walkFiles(full))
    else results.push(full)
  }
  return results
}

const { mirrorDir, legacyDir, dryRun } = parseArgs()
const repoRoot = new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')
const catalogSrc = join(repoRoot, 'catalog', 'essentials.json')
const catalogFallback = join(repoRoot, 'data', 'listen-essentials.json')

mkdirSync(join(repoRoot, 'catalog'), { recursive: true })
if (!statSync(catalogSrc, { throwIfNoError: false })) {
  copyFileSync(catalogFallback, catalogSrc)
}

const catalog = JSON.parse(readFileSync(catalogSrc, 'utf8'))
catalog.updatedAt = new Date().toISOString().slice(0, 10)

const stagingDir = join(repoRoot, '.listen-upload-staging')
mkdirSync(stagingDir, { recursive: true })
const stagedCatalog = join(stagingDir, 'essentials.json')
writeFileSync(stagedCatalog, JSON.stringify(catalog, null, 2))

console.log(`Uploading catalog → ${BUCKET}/catalog/essentials.json`)
wranglerPut(stagedCatalog, 'catalog/essentials.json', dryRun)

if (mirrorDir) {
  const ambientDir = join(mirrorDir, 'ambient')
  if (statSync(ambientDir, { throwIfNoError: false })) {
    for (const file of readdirSync(ambientDir).filter((f) => f.endsWith('.mp3'))) {
      wranglerPut(join(ambientDir, file), `ambient/${file}`, dryRun)
    }
  }
  const audioDir = join(mirrorDir, 'audio')
  if (statSync(audioDir, { throwIfNoError: false })) {
    for (const file of walkFiles(audioDir).filter((f) => f.endsWith('.mp3'))) {
      const rel = file.slice(audioDir.length + 1).replace(/\\/g, '/')
      wranglerPut(file, `audio/${rel}`, dryRun)
    }
  }
}

if (legacyDir) {
  for (const file of walkFiles(legacyDir).filter((f) => f.endsWith('.mp3'))) {
    const name = basename(file)
    wranglerPut(file, `audio/legacy/${name}`, dryRun)
  }
}

console.log(`\nDone. CDN base: ${CDN_URL}`)
console.log('Set EXPO_PUBLIC_LISTEN_CDN_URL in app env to match.')
