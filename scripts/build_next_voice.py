#!/usr/bin/env python3
"""build:next-voice — render the next-phase voice clips (Day Bookends, Desk moves, Meeting prep, Pranayama).

  python3 scripts/build_next_voice.py            render what is missing (resumable; skips finished clips)
  python3 scripts/build_next_voice.py --check    rewrite the map + queue doc only (no API calls)
  python3 scripts/build_next_voice.py --only start-my-day,close-my-day

Voice: gemini-2.5-flash-preview-tts, Callirrhoe, the production colleague prompt, atempo 0.92, -16 LUFS,
64 kbps mono MP3 into assets/audio/next/. Scripts live in moment/next/content/scripts.ts (one sentence per line).
A clip passes QA when its length is within 60-140% of the on-screen pacing. On a daily-quota 429 it stops and
rewrites docs/NEXT-VOICE-QUEUE.md (quota resets at Pacific midnight, about 12:30 PM IST).
GEMINI_API_KEY comes from the environment and is never printed. Until a clip exists the app paces the text.
"""
import os, re, sys, json, time, base64, hashlib, subprocess, urllib.request, urllib.error, argparse, datetime

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(ROOT, 'moment/next/content/scripts.ts')
OUT = os.path.join(ROOT, 'assets/audio/next')
WORK = os.path.join(ROOT, 'audio-source/next')
TS_MAP = os.path.join(ROOT, 'moment/next/content/nextVoiceAudio.ts')
QUEUE = os.path.join(ROOT, 'docs/NEXT-VOICE-QUEUE.md')
MODEL, VOICE = 'gemini-2.5-flash-preview-tts', 'Callirrhoe'
PROMPT = ("Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, "
          "not sleepy, not a meditation teacher, neutral Indian English. Pause for a slow breath at the end of each line.")
# Retired 2026-10-28 (content-9): close-my-day -> close-the-laptop reset, meeting-hard-talk -> before-a-difficult-conversation
# reset, desk-water -> on-screen text only. Their MP3s stay on disk but are not wired.
ORDER = ['start-my-day', 'meeting-review', 'meeting-one-on-one', 'meeting-client',
         'desk-eyes', 'desk-posture', 'desk-stand', 'pranayama-nadi', 'pranayama-bhramari', 'pranayama-sheetali']

ap = argparse.ArgumentParser(); ap.add_argument('--check', action='store_true'); ap.add_argument('--only', default='')
args = ap.parse_args()
os.makedirs(OUT, exist_ok=True); os.makedirs(WORK, exist_ok=True)

def parse():
    src = open(SRC, encoding='utf8').read(); out = {}
    for m in re.finditer(r"'([a-z0-9-]+)': \{\s*id: '[^']+',\s*title: '([^']+)',\s*lineSec: (\d+),\s*lines: \[(.*?)\],\s*\}", src, re.S):
        lines = re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(4))
        out[m.group(1)] = dict(title=m.group(2), lineSec=int(m.group(3)), lines=[l.replace("\\'", "'") for l in lines])
    return out

S = parse()
def h(c): return hashlib.sha256((MODEL + VOICE + PROMPT + '\n'.join(c['lines'])).encode()).hexdigest()[:10]
def meta(cid): return os.path.join(WORK, cid + '.json')
def mp3(cid): return os.path.join(OUT, cid + '.mp3')
def done(cid):
    p = meta(cid)
    return os.path.exists(p) and os.path.exists(mp3(cid)) and json.load(open(p)).get('hash') == h(S[cid]) and json.load(open(p)).get('ok')

class DailyQuota(Exception): pass

def tts(text, raw):
    key = os.environ.get('GEMINI_API_KEY_PAID') or os.environ.get('GEMINI_API_KEY')
    body = {"contents": [{"parts": [{"text": PROMPT + "\n\n" + text}]}], "generationConfig": {"responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}
    for a in range(5):
        try:
            req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                data=json.dumps(body).encode(), headers={"x-goog-api-key": key, "Content-Type": "application/json"})
            r = json.load(urllib.request.urlopen(req, timeout=180)); c = r["candidates"][0]
            if "content" not in c: time.sleep(3 + a); continue
            open(raw, 'wb').write(base64.b64decode(c["content"]["parts"][0]["inlineData"]["data"])); return True
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:1500]
            if e.code == 429:
                if re.search(r'PerDay|per day|daily', msg, re.I): raise DailyQuota('daily quota')
                m = re.search(r'retry in ([\d.]+)s', msg); w = float(m.group(1)) + 2 if m else 30 * (a + 1)
                print(f'  429 per-minute, waiting {w:.0f}s', flush=True); time.sleep(w); continue
            print('  HTTP', e.code, flush=True); time.sleep(8 * (a + 1))
        except Exception as e:
            print('  error', type(e).__name__, flush=True); time.sleep(5)
    return False

def master(raw, out):
    wav = raw + '.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw,
                    '-af', 'atempo=0.92,silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=600,apad=pad_dur=1.5',
                    wav], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16:TP=-2.5:LRA=11,aresample=44100', '-ac', '1',
                    '-c:a', 'libmp3lame', '-b:a', '64k', out], check=True)
    os.remove(wav)
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).decode().strip())

def write_outputs():
    ready = [cid for cid in ORDER if cid in S and done(cid)]
    lines = ['// GENERATED by scripts/build_next_voice.py — do not edit by hand. Only rendered + QA-passed clips appear here.',
             '/* eslint-disable @typescript-eslint/no-var-requires */', 'export const NEXT_VOICE: Record<string, number> = {']
    lines += [f"  '{cid}': require('../../../assets/audio/next/{cid}.mp3')," for cid in ready] + ['}', '']
    lines += ['/** Real clip lengths in seconds (shown on tiles). */', 'export const NEXT_VOICE_SEC: Record<string, number> = {']
    lines += [f"  '{cid}': {round(json.load(open(meta(cid)))['dur'])}," for cid in ready] + ['}', '']
    open(TS_MAP, 'w').write('\n'.join(lines))
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M IST')
    q = [f'# Next-phase voice render queue', '', f'Updated {now}. Rendered {len(ready)} of {len(ORDER)} English clips.',
         'Render: `python3 scripts/build_next_voice.py` (resumable; stops cleanly at the daily cap; cap resets ~12:30 PM IST).',
         'Until a clip is rendered, the app paces the same script on screen (GuidedVoice text fallback).', '',
         '| Clip | Title | Pacing | Status | Length |', '|---|---|---|---|---|']
    for cid in ORDER:
        c = S[cid]; st = 'rendered' if cid in ready else 'queued'
        ln = json.load(open(meta(cid))).get('dur') if cid in ready else None
        q.append(f"| `{cid}` | {c['title']} | {len(c['lines']) * c['lineSec']}s | {st} | {f'{ln:.0f}s' if ln else '-'} |")
    q += ['', '## Hindi and Tamil (scaffolded, not rendered)', '',
          'Clip naming: `<clipId>.hi.mp3`, `<clipId>.ta.mp3`. Order: the 20 ids in `moment/next/content/languages.ts`',
          '(LANGUAGE_PACK_ORDER), then Moment Button and Bookends. Each script needs a native-speaker translation and review',
          'before rendering (Gemini TTS speaks both). Budget: about 20 clips per language = 40 requests, so roughly half a day of cap each.', '',
          '## Not rendered on purpose', '', '- No new resets after batch 4 (Page: "pause after batch 4"). The 23 founder tracks are untouched.']
    open(QUEUE, 'w').write('\n'.join(q) + '\n')
    return ready

if args.check:
    print('ready:', len(write_outputs())); sys.exit(0)
only = [x for x in args.only.split(',') if x]
stopped = False
for cid in ORDER:
    if only and cid not in only: continue
    if done(cid): continue
    c = S[cid]; target = len(c['lines']) * c['lineSec']
    print('render', cid, flush=True)
    raw = os.path.join(WORK, cid + '.pcm')
    try:
        if not tts('\n'.join(c['lines']), raw): print('  failed'); continue
    except DailyQuota:
        print('DAILY QUOTA reached; queue written.'); stopped = True; break
    d = master(raw, mp3(cid)); ok = 0.6 * target <= d <= 1.4 * target and d <= 100
    json.dump(dict(hash=h(c), ok=ok, dur=d, target=target), open(meta(cid), 'w'))
    print(f'  {d:.1f}s (pacing {target}s) {"OK" if ok else "QA FAIL"}', flush=True)
    if not ok: os.remove(mp3(cid))
r = write_outputs(); print('ready:', len(r), 'of', len(ORDER))
sys.exit(2 if stopped else 0)
