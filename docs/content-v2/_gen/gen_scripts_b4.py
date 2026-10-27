"""Batch 4 generator: writes docs/content-v2/scripts/batch4/*.md and appends DRAFT rows to docs/track-intake-template.csv.
No audio is rendered. Run: python3 docs/content-v2/_gen/gen_scripts_b4.py"""
import re, sys, os, csv
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scripts_data_b4 import SCRIPTS
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','..'))
OUT=os.path.join(ROOT,'docs/content-v2/scripts/batch4'); os.makedirs(OUT,exist_ok=True)
CSVP=os.path.join(ROOT,'docs/track-intake-template.csv')
P={'short':0.25,'medium':0.5,'long':1.0}; WPM=120; CAL=0.91
def words(t): return len(re.findall(r"[A-Za-z0-9'’-]+", re.sub(r"\[[^\]]*\]","",t)))
def pauses(t): return sum(P[m] for m in re.findall(r"\[(short|medium|long) pause\]",t))
def est(t): return words(t)/WPM*60 + pauses(t)
TAG={'Recognise':'[gently]','Normalise':'[warmly]','Shift':'[a little firmer]','Practical':'[steady]','Forward':'[brighter]'}
BASE="Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line."
rows=list(csv.DictReader(open(CSVP))); cols=list(rows[0].keys()); have={r['id'] for r in rows}
newrows=[]; report=[]
for s in SCRIPTS:
    full=" ".join(x[2] for x in s['sections']); w=words(full); p=pauses(full); e=est(full); c=e*CAL+2.1
    assert 45<=c<=80, (s['id'], round(c,1), w)
    assert '…' not in full and '...' not in full
    md=[f"# {s['n']:02d} · {s['title']}","","```spec",f"id:              {s['id']}",f"type:            {s['kind']}"]
    if s['series']: md.append(f"series:          {s['series']}")
    md+=[f"time window:     {s['window']}",f"user state:      {s['user']}",f"workplace:       {s['context']}",f"mechanism:       {s['mechanism']}",
    f"before-state:    {s['before']}",f"after-state:     {s['after']}",f"grounding cue:   {s['grounding']}",
    "target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)",f"actual words:    {w}",f"marked pauses:   {p:.2f} s",
    f"est. duration:   script estimate {e:.0f} s at 120 wpm → calibrated {c:.0f} s mastered file",f"words to avoid:  {s['avoid']}",f"final action:    {s['action']}",
    "tags:            "+"; ".join(f"{k}={v}" for k,v in s['tags'].items() if v!=""),
    "status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.",
    "voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)","```","","## Script by section (with direction)",""]
    for name,d,t in s['sections']: md+=[f"### {name} — *{d}*  ({words(t)} words, ~{est(t):.0f} s)","",t,""]
    paste=" ".join(f"{TAG[n]} {t}" for n,_,t in s['sections'])
    md+=["## Paste-ready TTS text","","Render prompt (as used by `_gen/tts_render_batch.py`):","",f"> {BASE}","","```tts",paste,"```","","## QA notes",
    f"- Grounding cue: **{s['grounding']}**.","- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.",
    "- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice."]
    open(f"{OUT}/{s['n']:02d}-{s['id']}.md","w").write("\n".join(md)+"\n")
    t=s['tags']
    first=s['sections'][0][2]; first=re.sub(r"\[[^\]]*\]\s*","",first).split('. ')[0].strip()
    if not first.endswith(('.','?')): first+='.'
    r={c:'' for c in cols}
    r.update(id=s['id'],title=s['title'],source=s['id']+'.flac',time_blocks=t['time_blocks'],time_locked=t['time_locked'],is_hero='no',
      intents=t['intents'],moods=t['moods'],situations=t['situations'],needs=t['needs'],explore_group=t['explore_group'],explore_rank=t['explore_rank'],
      related=t['related'],transcript_first_line=first,status='draft',
      notes=f"v3 batch 4 ({s['group']}{'; '+s['series'] if s['series'] else ''}); Callirrhoe · gemini-2.5-flash-preview-tts; SCRIPT ONLY, audio not rendered; script: docs/content-v2/scripts/batch4/{s['n']:02d}-{s['id']}.md; est {c:.0f} s",
      hero_b='',window='',added='2026-10-15',type='reset')
    newrows.append(r); report.append((s['id'],w,round(c)))
import io
buf=io.StringIO(); wr=csv.DictWriter(buf,fieldnames=cols,lineterminator='\n')
raw=open(CSVP).read()
if not raw.endswith('\n'): raw+='\n'
for r in newrows:
    if r['id'] in have: continue  # idempotent: never rewrites existing rows
    wr.writerow(r)
open(CSVP,'w').write(raw+buf.getvalue())
for x in report: print(x)
