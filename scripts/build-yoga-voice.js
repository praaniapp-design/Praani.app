#!/usr/bin/env node
/** npm run build:yoga-voice — wrapper that finds a Python with the TTS QA deps. See scripts/build_yoga_voice.py. */
const { spawnSync } = require('child_process')
const path = require('path')
const fs = require('fs')
const cands = [process.env.YOGA_VOICE_PYTHON, path.join(__dirname, '..', '.venv-yoga-voice/bin/python'), '/workspace/venv/bin/python', 'python3'].filter(Boolean)
const py = cands.find((p) => p === 'python3' || fs.existsSync(p))
const r = spawnSync(py, [path.join(__dirname, 'build_yoga_voice.py'), ...process.argv.slice(2)], { stdio: 'inherit' })
process.exit(r.status ?? 1)
