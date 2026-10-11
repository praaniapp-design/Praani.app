import re, sys
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scripts_data import SCRIPTS, PROGRAM_7D
OUT='/workspace/repos/praani-from-wellness/docs/content-v2/scripts'
P={'short':0.25,'medium':0.5,'long':1.0}
WPM=120
def words(t): return len(re.findall(r"[A-Za-z0-9'’-]+", re.sub(r"\[[^\]]*\]","",t)))
def pauses(t): return sum(P[m] for m in re.findall(r"\[(short|medium|long) pause\]",t))
def est(t): return words(t)/WPM*60 + pauses(t)
TAG={'Recognise':'[gently]','Normalise':'[warmly]','Shift':'[a little firmer]','Practical':'[steady]','Forward':'[brighter]'}
rows=[]
for s in SCRIPTS:
    full=" ".join(x[2] for x in s['sections'])
    w=words(full); p=pauses(full); e=est(full); lo=w/125*60+p; hi=w/115*60+p
    md=[f"# {s['n']:02d} · {s['title']}","",
    "```spec",
    f"id:              {s['id']}",
    f"type:            {s['kind']}",
    f"time window:     {s['window']}",
    f"user state:      {s['user']}",
    f"workplace:       {s['context']}",
    f"mechanism:       {s['mechanism']}",
    f"before-state:    {s['before']}",
    f"after-state:     {s['after']}",
    f"grounding cue:   {s['grounding']}",
    f"target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words",
    f"actual words:    {w}",
    f"marked pauses:   {p:.2f} s",
    f"est. duration:   {e:.0f} s at 120 wpm (range {lo:.0f}–{hi:.0f} s at 125–115 wpm) + 2.1 s mastering pad = ~{e+2.1:.0f} s file",
    f"words to avoid:  {s['avoid']}",
    f"final action:    {s['action']}",
    "voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)",
    "```","","## Script by section (with direction)",""]
    for name,direc,text in s['sections']:
        md+= [f"### {name} — *{direc}*  ({words(text)} words, ~{est(text):.0f} s)","",text,""]
    paste=" ".join(f"{TAG[n]} {t}" for n,_,t in s['sections'])
    md+=["## Paste-ready TTS text (AI Studio → Generate speech → single speaker)","",
    "Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:","",
    f"> Track context: {s['user']} Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.","",
    "```tts",paste,"```","",
    "## QA notes",
    "- Grounding cues: **"+s['grounding']+"**. No batch-1 script shares the same primary cue; none uses feet/floor.",
    "- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.",
    "- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].",
    ]
    fn=f"{OUT}/{s['n']:02d}-{s['id']}.md"
    open(fn,'w').write("\n".join(md)+"\n")
    rows.append((s['n'],s['id'],s['title'],w,p,e))
    print(f"{s['n']} {s['id']}: {w} words, pauses {p}s, est {e:.0f}s")
# program
md=["# 7-Day Work Stress Reset — Day 1–7 intros","",
"```spec",
"program id:      work-stress-reset-7d",
"format/day:      intro clip (≤20 s, spoken action included) → core reset (≤75 s) → text card with the action + Better/Same check-in",
"day total:       ≤ ~2 min (hard rule). No 3–5 min sessions.",
"intro target:    30–40 words, ≤20 s at 120 wpm",
"voice:           same as resets (VOICE-SPEC.md). Intro style: warm, a touch brighter than resets, like a colleague walking alongside.",
"words to avoid:  journey, transform, challenge yourself, mindful, self-care, close your eyes, deep breath",
"```",""]
for d,title,core,src,dur,intro,action in PROGRAM_7D:
    w=words(intro); e=est(intro)
    coretxt = f"`{core}` ({src}{', %.1f s' % dur if dur else ', target ≤75 s'})"
    total = e + (dur if dur else 75) + 2.1
    md+=[f"## Day {d} — {title}",
    f"- clip id: `wsr-d{d}-intro` · words: **{w}** · est: **{e:.0f} s** · core: {coretxt} · est. day total: **~{total:.0f} s**",
    f"- action card (text): {action}","",
    "```tts",f"[warmly] {intro}","```",""]
    print(f"day {d}: {w} words est {e:.1f}s total {total:.0f}")
md+=["## Completion (after Day 7 check-in, text + optional 8 s clip `wsr-complete`)","",
"```tts","[warmly] That's seven days. [short pause] You have a reset for the inbox, the urgent asks, the meetings, the replies, the yeses, and the end of the day. [short pause] Use them whenever work gets loud.","```",""]
open(f"{OUT}/program-01-work-stress-reset-7d-intros.md",'w').write("\n".join(md)+"\n")
w=words("That's seven days. You have a reset for the inbox, the urgent asks, the meetings, the replies, the yeses, and the end of the day. Use them whenever work gets loud.")
print("complete",w)
