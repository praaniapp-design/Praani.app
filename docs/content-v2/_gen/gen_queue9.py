"""Writes docs/CONTENT-9-QUEUE.md from the batch-5 data, the CSV and the yoga queue. Run after each render day."""
import csv,os,re,sys
HERE=os.path.dirname(__file__); ROOT=os.path.abspath(os.path.join(HERE,'../../..')); sys.path.insert(0,HERE)
from scripts_data_b5 import B5
rows={r['id']:r for r in csv.DictReader(open(os.path.join(ROOT,'docs/track-intake-template.csv'),newline=''))}
man={}
import json
for m in json.load(open(os.path.join(ROOT,'assets/audio/resets/manifest.json'))): man[m['id']]=m['duration_sec']
done=[b for b in B5 if rows[b[0]]['status']=='live']; todo=[b for b in B5 if rows[b[0]]['status']!='live']
b4=[r for r in rows.values() if 'batch 4' in r.get('notes','') and r['status']=='draft' and r['id']!='after-you-read-your-rating']
yq=open(os.path.join(ROOT,'docs/YOGA-VOICE-QUEUE.md')).read(); ym=re.search(r'Remaining: \*\*(\d+)\*\*',yq)
L=["# Content-9 voice queue","","Voice: Callirrhoe, gemini-2.5-flash-preview-tts, free tier (100 requests a day per project; a script uses 1–3 requests). Voice only, no music under it.","",
"## How to render the next batch","1. `python3 docs/content-v2/_gen/render_b5.py` (renders batch 5 in priority order, skips finished FLACs, QA-checks each take with faster-whisper and re-takes mismatches).",
"2. `python3 docs/content-v2/_gen/gen_b5.py` flips rendered rows to live.","3. `node scripts/build-resets.js` then `npx jest`. Commit the FLAC, MP3, CSV and generated files together.","4. `python3 docs/content-v2/_gen/gen_queue9.py` refreshes this file.","",
f"## Batch 5: voiced and live ({len(done)} of {len(B5)})","","| id | shelf | length |","|---|---|---|"]
L+=[f"| {b[0]} | {b[2]} | {man.get(b[0],'?')} s |" for b in done]
L+=["",f"## Batch 5: still to voice ({len(todo)})","","Order: sleep, anxious, burnout, first week, anger, home, money. Scripts: `docs/content-v2/scripts/batch5/`.","","| id | shelf | words |","|---|---|---|"]
L+=[f"| {b[0]} | {b[2]} | {len(re.sub(r'\\[[^\\]]*\\]','',b[6]).split())} |" for b in todo]
L+=["",f"## Batch 4 scripts still to voice ({len(b4)})","","Skipping `after-you-read-your-rating` (duplicate of the appraisal and criticism tracks). Scripts: `docs/content-v2/scripts/batch4/`. Render with `_gen/tts_render_batch.py`.","","| id | title |","|---|---|"]
L+=[f"| {r['id']} | {r['title']} |" for r in b4]
L+=["",f"## Yoga and Breathe clips: {ym.group(1) if ym else '?'} remaining","","Tracked in `docs/YOGA-VOICE-QUEUE.md`; run `npm run build:yoga-voice` after the daily quota resets. Hidden sessions appear by themselves once their clips pass QA.","",
"## Hidden or merged on 2026-10-28 (none of the original 23)","",
"| item | what happened | why |","|---|---|---|",
"| when-they-havent-replied | hidden from Explore and chips | duplicate of When You're Waiting for an Answer |",
"| going-back-and-forth | hidden from Explore and chips | duplicate of the difficult-decision reset |",
"| when-everyone-wants-it-now | hidden from Explore and chips (still Day 3 of Work Stress Reset) | overlaps Too Much to Do, Everything Feels Urgent, Pick the One Thing |",
"| close-my-day (clip) | merged: evening bookend now plays Close the Laptop | same job, weaker clip |",
"| meeting-hard-talk (clip) | merged: Meeting Coach plays Before a Difficult Conversation | same job, 45 s vs 84 s full reset |",
"| desk-water (clip, 32 s) | reclassified as on-screen text only | advice, not a reset |","",
"## Clips under 45 s, reclassified","",
"Desk eyes, posture and stand (33–41 s), meeting one-on-one and client (37–39 s) and the three pranayama intros (38–48 s) are now counted as tool cues inside their tools, not as resets. They are not listed in Explore and are not counted in the reset library. Lengthening them is optional and low priority.",""]
open(os.path.join(ROOT,'docs/CONTENT-9-QUEUE.md'),'w').write("\n".join(L))
print(len(done),len(todo),len(b4))
