import re, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scripts_data_b2 import SCRIPTS, PROGRAM_7D, COMPLETE
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','..'))
OUT=os.path.join(ROOT,'docs/content-v2/scripts/batch2'); PO=os.path.join(OUT,'program-wsr'); os.makedirs(PO,exist_ok=True)
MAN={t['id']:t['duration_sec'] for t in json.load(open(os.path.join(ROOT,'assets/audio/resets/manifest.json')))}
P={'short':0.25,'medium':0.5,'long':1.0}; WPM=120
CAL=0.91  # batch-1 renders: (mastered − 2.1 s pads) ÷ script estimate ≈ 0.91 (8 tracks, range 0.89–0.93)
def words(t): return len(re.findall(r"[A-Za-z0-9'’-]+", re.sub(r"\[[^\]]*\]","",t)))
def pauses(t): return sum(P[m] for m in re.findall(r"\[(short|medium|long) pause\]",t))
def est(t): return words(t)/WPM*60 + pauses(t)
TAG={'Recognise':'[gently]','Normalise':'[warmly]','Shift':'[a little firmer]','Practical':'[steady]','Forward':'[brighter]'}
BASE="Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line."
summary=[]
for s in SCRIPTS:
    full=" ".join(x[2] for x in s['sections']); w=words(full); p=pauses(full); e=est(full); c=e*CAL+2.1
    assert 105<=w<=140, (s['id'],w); assert c<=80
    md=[f"# {s['n']:02d} · {s['title']}","","```spec",
    f"id:              {s['id']}",f"type:            {s['kind']}",f"time window:     {s['window']}",
    f"user state:      {s['user']}",f"workplace:       {s['context']}",f"mechanism:       {s['mechanism']}",
    f"before-state:    {s['before']}",f"after-state:     {s['after']}",f"grounding cue:   {s['grounding']} (unique across the 32 live/review tracks and batch 2)",
    "target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words",
    f"actual words:    {w}",f"marked pauses:   {p:.2f} s",
    f"est. duration:   script estimate {e:.0f} s at 120 wpm → calibrated {c:.0f} s mastered file (batch-1 renders ran at {CAL}× the estimate, + 2.1 s pads)",
    f"words to avoid:  {s['avoid']}",f"final action:    {s['action']}",
    "tags:            "+"; ".join(f"{k}={v}" for k,v in s['tags'].items() if v!=""),
    "voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)",
    "```","","## Script by section (with direction)",""]
    for name,d,t in s['sections']: md+=[f"### {name} — *{d}*  ({words(t)} words, ~{est(t):.0f} s)","",t,""]
    paste=" ".join(f"{TAG[n]} {t}" for n,_,t in s['sections'])
    md+=["## Paste-ready TTS text","","Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):","",f"> {BASE}","",
    "Track context to append in AI Studio (optional; the batch script doesn't use it):",f"> {s['user']} End on the final sentence settled, not rising.","",
    "```tts",paste,"```","","## QA notes",
    f"- Grounding cue: **{s['grounding']}**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.",
    "- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.",
    "- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice."]
    open(f"{OUT}/{s['n']:02d}-{s['id']}.md","w").write("\n".join(md)+"\n")
    summary.append((s['n'],s['id'],s['title'],w,round(e),round(c),s['tags'],s['grounding']))
# program clips
ov=["# 7-Day Work Stress Reset — FINAL (intros, cores, completion)","",
"```spec","program id:   work-stress-reset-7d","format/day:   intro clip (≤20 s, spoken action) → core reset → action card + Better/Same check-in",
"day budget:   ≤ ~2 min total. All cores are live/review tracks with measured durations from assets/audio/resets/manifest.json",
"voice:        Callirrhoe · gemini-2.5-flash-preview-tts. Intro delivery: warm, a touch brighter than resets.",
"render:       each clip is its own file in program-wsr/ so `python tts_render_batch.py program-wsr/*.md` works (slug = file name)",
"```","","| Day | Title | Intro words | Intro est (cal.) | Core reset (measured) | Day total | Action card |","|---|---|---|---|---|---|---|"]
for d,title,core,intro,action in PROGRAM_7D:
    w=words(intro); e=est(intro); c=e*CAL+2.1; cd=MAN[core]; tot=c+cd
    assert w<=40 and c<=20.5 and tot<=120,(d,w,c,tot)
    ov.append(f"| {d} | {title} | {w} | {e:.0f} s ({c:.0f} s) | `{core}` ({cd:.0f} s) | ~{tot:.0f} s | {action} |")
    open(f"{PO}/wsr-d{d}-intro.md","w").write("\n".join([f"# 7-Day Work Stress Reset · Day {d}: {title} — intro","","```spec",
      f"id:            wsr-d{d}-intro",f"program/day:   work-stress-reset-7d / {d}",f"core reset:    {core} ({cd:.1f} s measured)",
      f"words:         {w}  ·  est {e:.0f} s → calibrated {c:.0f} s file  ·  day total ~{tot:.0f} s",f"action card:   {action}","```","",
      "```tts",f"[warmly] {intro}","```",""]))
    summary.append((f"D{d}",f"wsr-d{d}-intro",title,w,round(e),round(c),{'core':core,'core_s':cd,'day_total':round(tot)},""))
w=words(COMPLETE); e=est(COMPLETE); c=e*CAL+2.1
open(f"{PO}/wsr-complete.md","w").write("\n".join(["# 7-Day Work Stress Reset · Completion clip","","```spec","id:            wsr-complete",
  f"words:         {w}  ·  est {e:.0f} s → calibrated {c:.0f} s","plays:         after the Day 7 check-in, over the completion card","```","","```tts",f"[warmly] {COMPLETE}","```",""]))
ov+=["",f"**Completion clip** `wsr-complete`: {w} words, ~{c:.0f} s.","",
"**Completion card copy (text):** \"Seven days done. You now have a reset for the load, the inbox, the urgent asks, the meetings, the replies, the yeses, and the end of the day. They're all in Explore, ready whenever work gets loud.\"","",
"Unlock: one day per calendar day; catch-up allowed, max 2 days per sitting. Day 2 is best done before opening mail; if it's opened after 11:00 the card says \"Do this tomorrow morning before mail.\"","",
"Supersedes `../program-01-work-stress-reset-7d-intros.md` (batch-1 draft)."]
open(f"{OUT}/program-01-work-stress-reset-7d-FINAL.md","w").write("\n".join(ov)+"\n")
w=words(COMPLETE); summary.append(("C","wsr-complete","Completion",w,round(e),round(c),{},""))
json.dump(summary,open('/tmp/b2summary.json','w'),default=str)
for r in summary: print(r[:6])
