#!/usr/bin/env node
/**
 * build-resets — the ONE command for guided-reset audio.
 *
 *   node scripts/build-resets.js            master new/changed tracks + regenerate code
 *   node scripts/build-resets.js --force    re-master every track
 *   node scripts/build-resets.js --check    validate CSV + outputs only (no writes; CI-safe)
 *
 * Single source of truth: docs/track-intake-template.csv (one row per track).
 * Originals (wav / flac / mp3) live in audio-source/resets/ — never bundled.
 *
 * Per track:  trim edge silence → 0.6 s lead-in / 1.5 s tail → loudnorm −16 LUFS, peaks ≤ −1.5 dBTP after encode (2-pass)
 *             → MP3 64 kbps mono 44.1 kHz → assets/audio/resets/<id>.mp3
 * Then writes: assets/audio/resets/manifest.json
 *              moment/content/tracks.generated.ts   (titles, tags, routing data)
 *              moment/content/resetAudio.ts         (Metro require map)
 * Needs ffmpeg + ffprobe on PATH. Spoken content is never changed — only edges, level and encoding.
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { execFileSync } = require('child_process')

const ROOT = path.join(__dirname, '..')
const CSV = path.join(ROOT, 'docs/track-intake-template.csv')
const SRC_DIR = path.join(ROOT, 'audio-source/resets')
const OUT_DIR = path.join(ROOT, 'assets/audio/resets')
const MANIFEST = path.join(OUT_DIR, 'manifest.json')
const GEN_TS = path.join(ROOT, 'moment/content/tracks.generated.ts')
const AUDIO_TS = path.join(ROOT, 'moment/content/resetAudio.ts')

const MASTER = { version: 3, lufs: -16, tp: -1.5, /** limiter target below tp: MP3 encoding overshoots ~1 dB */ encodeHeadroom: 1.0, lra: 11, leadSec: 0.6, tailSec: 1.5, kbps: 64, rate: 44100 }
const BLOCKS = ['morning', 'midday', 'afternoon', 'evening', 'night']
/** Row types: a routable reset, or a program clip (intro / completion) that only programs play. */
const TYPES = ['reset', 'program_intro']
const isClip = (r) => (r.type || 'reset') === 'program_intro'
/** Weekly window, local time: <day><hour>-<day><hour>, e.g. sun17-mon11. */
const WINDOW_RE = /^(sun|mon|tue|wed|thu|fri|sat)([01]?\d|2[0-4])-(sun|mon|tue|wed|thu|fri|sat)([01]?\d|2[0-4])$/
const args = new Set(process.argv.slice(2))
const FORCE = args.has('--force')
const CHECK = args.has('--check')

function parseCsv(text) {
  const rows = []
  let row = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') q = false
      else cell += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(cell); cell = ''
      if (row.some((x) => x.trim() !== '')) rows.push(row)
      row = []
    } else cell += c
  }
  row.push(cell)
  if (row.some((x) => x.trim() !== '')) rows.push(row)
  const [head, ...body] = rows
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])))
}
const list = (v) => (v ? v.split('|').map((s) => s.trim()).filter(Boolean) : [])
const yes = (v) => /^(y|yes|true|1)$/i.test(v || '')
const fail = (msg) => { console.error(`✖ ${msg}`); process.exitCode = 1 }

function ffStderr(args) {
  const r = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 64 << 20 })
  if (r.status !== 0) throw new Error(r.stderr.slice(-800))
  return r.stderr
}
function duration(file) {
  return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim()
}
function sha8(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8) }

const EDGE = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04,afade=t=in:d=0.12,areverse,afade=t=in:d=0.02'
function master(src, out, headroom = MASTER.encodeHeadroom) {
  const pad = `adelay=${Math.round(MASTER.leadSec * 1000)}:all=1,apad=pad_dur=${MASTER.tailSec}`
  const base = `aformat=channel_layouts=mono,${EDGE},${pad}`
  const m1 = ffStderr(['-i', src, '-af', `${base},loudnorm=I=${MASTER.lufs}:TP=${MASTER.tp - headroom}:LRA=${MASTER.lra}:print_format=json`, '-f', 'null', '-'])
  const j = JSON.parse(m1.slice(m1.lastIndexOf('{'), m1.lastIndexOf('}') + 1))
  const ln = `loudnorm=I=${MASTER.lufs}:TP=${MASTER.tp - headroom}:LRA=${MASTER.lra}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`
  ffStderr(['-y', '-i', src, '-af', `${base},${ln}`, '-ar', String(MASTER.rate), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', `${MASTER.kbps}k`, '-map_metadata', '-1', out])
}
function measure(file) {
  const e = ffStderr(['-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
  const s = e.slice(e.lastIndexOf('Summary:'))
  const I = +(/I:\s+(-?[\d.]+) LUFS/.exec(s) || [])[1]
  const tp = +(/Peak:\s+(-?[\d.]+) dBFS/.exec(s) || [])[1]
  return { lufs: I, true_peak: tp }
}

const rows = parseCsv(fs.readFileSync(CSV, 'utf8')).filter((r) => r.id && (r.status || 'live') !== 'draft')
const ids = new Set()
for (const r of rows) {
  if (!/^[a-z0-9-]+$/.test(r.id)) fail(`${r.id}: id must be lowercase-with-dashes`)
  if (ids.has(r.id)) fail(`${r.id}: duplicate id`)
  ids.add(r.id)
  if (!r.title) fail(`${r.id}: title is empty`)
  if (!TYPES.includes(r.type || 'reset')) fail(`${r.id}: unknown type "${r.type}" (use ${TYPES.join('|')})`)
  if (isClip(r) && (list(r.time_blocks).length || yes(r.is_hero) || yes(r.hero_b) || list(r.intents).length || list(r.moods).length))
    fail(`${r.id}: program_intro rows carry no routing tags (time_blocks, hero, intents, moods)`)
  for (const b of list(r.time_blocks)) if (!BLOCKS.includes(b)) fail(`${r.id}: unknown time block "${b}" (use ${BLOCKS.join('|')})`)
  if (yes(r.time_locked) && !list(r.time_blocks).length) fail(`${r.id}: time_locked needs at least one time block`)
  if (yes(r.is_hero) && !list(r.time_blocks).length) fail(`${r.id}: a hero needs a time block`)
  if (yes(r.hero_b) && !list(r.time_blocks).length) fail(`${r.id}: hero_b needs a time block`)
  if (yes(r.hero_b) && yes(r.is_hero)) fail(`${r.id}: is_hero and hero_b are exclusive`)
  if (r.window && !WINDOW_RE.test(r.window)) fail(`${r.id}: window "${r.window}" must look like sun17-mon11`)
  if (r.added && !/^\d{4}-\d{2}-\d{2}$/.test(r.added)) fail(`${r.id}: added must be YYYY-MM-DD`)
  const src = path.join(SRC_DIR, r.source || '')
  if (!r.source || !fs.existsSync(src)) fail(`${r.id}: source file not found: audio-source/resets/${r.source || '(empty)'}`)
}
for (const r of rows.filter(isClip)) if (!/^program-[a-z0-9]+-(day\d+-intro|complete)$/.test(r.id)) fail(`${r.id}: program clip ids look like program-wsr-day1-intro or program-wsr-complete`)
for (const r of rows) for (const rel of list(r.related)) if (!ids.has(rel)) fail(`${r.id}: related "${rel}" is not a track id`)
for (const b of BLOCKS) {
  const heroes = rows.filter((r) => !isClip(r) && yes(r.is_hero) && list(r.time_blocks)[0] === b)
  if (heroes.length !== 1) fail(`time block ${b}: needs exactly one hero (has ${heroes.length})`)
  const bs = rows.filter((r) => yes(r.hero_b) && list(r.time_blocks)[0] === b)
  if (bs.length > 1) fail(`time block ${b}: at most one hero_b (has ${bs.length})`)
}
if (process.exitCode) process.exit(1)

const prev = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : []
const prevById = Object.fromEntries(prev.map((p) => [p.id, p]))
const manifest = []
for (const r of rows) {
  const src = path.join(SRC_DIR, r.source)
  const out = path.join(OUT_DIR, `${r.id}.mp3`)
  const hash = sha8(src)
  const p = prevById[r.id]
  const fresh = p && p.source_sha === hash && p.master_version === MASTER.version && fs.existsSync(out)
  let stats = fresh ? { duration_sec: p.duration_sec, lufs: p.lufs, true_peak: p.true_peak } : null
  if (!fresh || FORCE) {
    if (CHECK) { fail(`${r.id}: needs mastering — run node scripts/build-resets.js`); continue }
    process.stdout.write(`• mastering ${r.id} … `)
    // MP3 encoding can push peaks up; retry with more limiter headroom until the encoded file passes.
    for (let headroom = MASTER.encodeHeadroom; ; headroom += 0.5) {
      master(src, out, headroom)
      stats = { duration_sec: +duration(out).toFixed(1), ...measure(out) }
      if (stats.true_peak <= MASTER.tp || headroom >= MASTER.encodeHeadroom + 2) break
    }
    console.log(`${stats.duration_sec}s  ${stats.lufs} LUFS  TP ${stats.true_peak}`)
  }
  const tb = list(r.time_blocks)
  manifest.push({
    id: r.id,
    type: r.type || 'reset',
    file: `${r.id}.mp3`,
    title: r.title,
    duration_sec: stats.duration_sec,
    time_block: tb[0] ?? 'anytime',
    time_blocks: tb,
    time_locked: yes(r.time_locked),
    is_hero: yes(r.is_hero),
    hero_b: yes(r.hero_b),
    window: r.window || '',
    added: r.added || '',
    intents: list(r.intents),
    mood: list(r.moods),
    situation: list(r.situations),
    need: list(r.needs),
    explore_group: r.explore_group || 'more',
    explore_rank: +r.explore_rank || 999,
    related: list(r.related),
    transcript_first_line: r.transcript_first_line || '',
    source: `audio-source/resets/${r.source}`,
    source_sha: hash,
    master_version: MASTER.version,
    lufs: stats.lufs,
    true_peak: stats.true_peak,
    kbps: MASTER.kbps,
  })
}
if (process.exitCode) process.exit(1)

// Audio QA gate
for (const m of manifest) {
  if (Math.abs(m.lufs - MASTER.lufs) > 1) fail(`${m.id}: loudness ${m.lufs} LUFS is outside −16 ±1`)
  if (m.true_peak > MASTER.tp) fail(`${m.id}: true peak ${m.true_peak} dBTP is above ${MASTER.tp}`)
}

const banner = '// GENERATED by scripts/build-resets.js from docs/track-intake-template.csv — do not edit by hand.\n'
const tracksTs = `${banner}import type { IntentId, TimeBlock } from './resets'
import type { MoodId, NeedId, SituationId } from './mind'

export interface GeneratedTrack {
  id: string
  title: string
  file: string
  duration_sec: number
  time_blocks: TimeBlock[]
  time_locked: boolean
  is_hero: boolean
  /** Second hero for its first time_block; A plays on even days of the year, B on odd. */
  hero_b: boolean
  /** Weekly availability window (e.g. sun17-mon11); empty = always. */
  window: string
  /** Date added (YYYY-MM-DD) — drives the 14-day "New" pill. */
  added: string
  intents: IntentId[]
  mood: MoodId[]
  situation: SituationId[]
  need: NeedId[]
  explore_group: string
  explore_rank: number
  related: string[]
}

export const TRACKS: GeneratedTrack[] = [
${manifest.filter((m) => m.type === 'reset').map((m) => '  ' + JSON.stringify({
    id: m.id, title: m.title, file: m.file, duration_sec: m.duration_sec, time_blocks: m.time_blocks, time_locked: m.time_locked,
    is_hero: m.is_hero, hero_b: m.hero_b, window: m.window, added: m.added, intents: m.intents, mood: m.mood, situation: m.situation, need: m.need,
    explore_group: m.explore_group, explore_rank: m.explore_rank, related: m.related,
  }) + ',').join('\n')}
]

/** Program clips (type=program_intro) that have audio. Programs fall back to the text intro when an id is missing. */
export const PROGRAM_CLIPS: Record<string, { duration_sec: number }> = {
${manifest.filter((m) => m.type === 'program_intro').map((m) => `  '${m.id}': { duration_sec: ${m.duration_sec} },`).join('\n')}
}
`
const audioTs = `${banner}/** Metro needs literal require paths, so this map is generated. */
export const RESET_AUDIO: Record<string, number> = {
${manifest.map((m) => `  '${m.id}': require('../../assets/audio/resets/${m.file}'),`).join('\n')}
}
`
const manifestJson = JSON.stringify(manifest, null, 2) + '\n'
if (CHECK) {
  const same = (f, s) => fs.existsSync(f) && fs.readFileSync(f, 'utf8') === s
  if (!same(MANIFEST, manifestJson) || !same(GEN_TS, tracksTs) || !same(AUDIO_TS, audioTs)) fail('generated files are out of date — run node scripts/build-resets.js')
  if (!process.exitCode) console.log(`✓ ${manifest.length} tracks valid and up to date`)
} else {
  fs.writeFileSync(MANIFEST, manifestJson)
  fs.writeFileSync(GEN_TS, tracksTs)
  fs.writeFileSync(AUDIO_TS, audioTs)
  // Remove mastered files that no longer have a row.
  for (const f of fs.readdirSync(OUT_DIR)) if (f.endsWith('.mp3') && !manifest.some((m) => m.file === f)) fs.unlinkSync(path.join(OUT_DIR, f))
  const mb = manifest.reduce((s, m) => s + fs.statSync(path.join(OUT_DIR, m.file)).size, 0) / 1048576
  console.log(`✓ ${manifest.length} tracks · ${mb.toFixed(1)} MB bundled audio · manifest + code regenerated`)
}
