// Writes data/yoga/voice/clip-durations.json (seconds) for every rendered voice clip. node scripts/clip-durations.mjs
import { execFileSync } from 'child_process'
import fs from 'fs'
const dir = 'assets/audio/yoga'
const out = {}
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.mp3')).sort()) {
  out[f.replace(/\.mp3$/, '')] = Math.round(parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `${dir}/${f}`]).toString()) * 100) / 100
}
fs.writeFileSync('data/yoga/voice/clip-durations.json', JSON.stringify(out, null, 1) + '\n')
console.log(Object.keys(out).length, 'clips')
