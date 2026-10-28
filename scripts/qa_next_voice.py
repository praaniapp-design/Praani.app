#!/usr/bin/env python3
"""QA the next-phase clips: transcribe (faster-whisper small.en) and compare to the script.
Reports word match %, words per minute, longest pause, and writes durations to moment/next/content/nextVoiceDurations.ts.
Run with a Python that has faster-whisper (e.g. /workspace/venv-whisper/bin/python)."""
import os, re, sys, json, difflib, subprocess
import numpy as np
from faster_whisper import WhisperModel
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
src = open(os.path.join(ROOT, 'moment/next/content/scripts.ts'), encoding='utf8').read()
S = {}
for m in re.finditer(r"'([a-z0-9-]+)': \{\s*id: '[^']+',\s*title: '([^']+)',\s*lineSec: (\d+),\s*lines: \[(.*?)\],\s*\}", src, re.S):
    S[m.group(1)] = [l.replace("\\'", "'") for l in re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(4))]
norm = lambda t: re.findall(r"[a-z0-9']+", t.lower().replace('-', ' '))
wm = WhisperModel('small.en', compute_type='int8')
only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
res = {}
for cid, lines in S.items():
    if only and cid not in only: continue
    f = os.path.join(ROOT, 'assets/audio/next', cid + '.mp3')
    if not os.path.exists(f): continue
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    y = np.frombuffer(pcm, dtype='<i2').astype(np.float32) / 32768
    segs, _ = wm.transcribe(y, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    words = [w for s in segs for w in s.words]
    heard = norm(' '.join(w.word for w in words)); want = norm(' '.join(lines))
    match = difflib.SequenceMatcher(None, want, heard).ratio()
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
    speech = (words[-1].end - words[0].start) if words else 0
    gaps = [b.start - a.end for a, b in zip(words, words[1:])]
    wpm = len(heard) / (speech / 60) if speech else 0
    ok = match >= 0.9 and 95 <= wpm <= 165 and (max(gaps) if gaps else 0) < 4.5
    res[cid] = dict(dur=round(dur, 1), match=round(float(match), 3), wpm=int(round(wpm)), maxGap=round(float(max(gaps)) if gaps else 0, 1), ok=bool(ok))
    print(cid, res[cid], flush=True)
json.dump(res, open('/tmp/next-voice-qa.json', 'w'), indent=1)
