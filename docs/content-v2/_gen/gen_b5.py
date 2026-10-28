"""Batch 5 (content-9): writes script docs and draft CSV rows; flips rows to live when the FLAC exists.
Idempotent. Run: python3 docs/content-v2/_gen/gen_b5.py"""
import csv,io,os,re,sys
HERE=os.path.dirname(__file__); ROOT=os.path.abspath(os.path.join(HERE,'../../..'))
sys.path.insert(0,HERE); from scripts_data_b5 import B5
CSV=os.path.join(ROOT,'docs/track-intake-template.csv'); OUT=os.path.join(ROOT,'docs/content-v2/scripts/batch5')
os.makedirs(OUT,exist_ok=True)
NAMES={'sleep':'Sleep','anxious':'Anxious or panicky','angry':'Anger','burnout':'Burnout','home':'Home and family','money':'Money worry','start':'First week with Praani'}
def plain(t): return re.sub(r'\s+',' ',re.sub(r'\[[^\]]*\]','',t)).strip()
rows=list(csv.DictReader(open(CSV,newline='')))
fields=list(rows[0].keys()); byid={r['id']:r for r in rows}
groups={}
for b in B5: groups.setdefault(b[2],[]).append(b[0])
for n,(i,title,g,intent,moods,tech,tts) in enumerate(B5,1):
    words=len(plain(tts).split())
    md=f"""# B5-{n:02d} · {title}

```spec
id:         {i}
shelf:      {NAMES[g]}
technique:  {tech}
words:      {words} (target 45–75 s mastered, hard max 90 s)
voice:      Callirrhoe · gemini-2.5-flash-preview-tts, voice only, no music
```

## Script

{plain(tts)}

## TTS text

```tts
{tts}
```
"""
    open(f"{OUT}/{n:02d}-{i}.md",'w').write(md)
    first=re.split(r'(?<=[.?!])\s',plain(tts))[0]
    live=os.path.exists(os.path.join(ROOT,'audio-source/resets',i+'.flac'))
    rel=[x for x in groups[g] if x!=i][:2]
    tb='night' if g=='sleep' and i!='short-nap-reset' else ('midday|afternoon' if i=='short-nap-reset' else '')
    r=byid.get(i) or {k:'' for k in fields}
    r.update(id=i,title=title,source=i+'.flac',time_blocks=tb,time_locked='no',is_hero='no',intents=intent if g!='start' else '',moods=moods,
      situations='',needs='',explore_group=g,explore_rank=str(groups[g].index(i)+1),related='|'.join(rel),
      transcript_first_line=first,status='live' if live else 'draft',
      notes=f"v3 batch 5 content-9 ({NAMES[g]}; {tech}); script: docs/content-v2/scripts/batch5/{n:02d}-{i}.md",
      added=r.get('added') or '2026-10-28',type='reset')
    if i not in byid: rows.append(r); byid[i]=r
mine={b[0] for b in B5}
text=open(CSV,newline='').read(); keep=[l for l in text.splitlines() if l.split(',',1)[0] not in mine]
for b in B5:
    buf=io.StringIO(); csv.writer(buf,lineterminator='').writerow([byid[b[0]].get(k,'') for k in fields]); keep.append(buf.getvalue())
open(CSV,'w',newline='').write('\n'.join(keep)+'\n')
print('live',sum(1 for b in B5 if byid[b[0]]['status']=='live'),'of',len(B5))
