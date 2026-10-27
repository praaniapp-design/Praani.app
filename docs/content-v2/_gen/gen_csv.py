"""Writes docs/content-v2/tracks-v2.csv in the current track-intake-template.csv columns.
Batch 1 rows are copied verbatim from the template (they're already in it, status review).
Batch 2 + 7-Day Work Stress Reset clips → status ready_to_render. Everything else stays draft."""
import csv,sys,os,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tracks_data import T,M,PROGRAMS
from scripts_data_b2 import SCRIPTS as B2
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','..'))
TPL=os.path.join(ROOT,'docs/track-intake-template.csv'); OUT=os.path.join(ROOT,'docs/content-v2/tracks-v2.csv')
tpl=list(csv.DictReader(open(TPL))); cols=list(tpl[0].keys())
byid={r['id']:r for r in tpl}
b2={s['id']:s for s in B2}
rows=[]
def row(**k): r={c:'' for c in cols}; r.update({x:str(y) for x,y in k.items()}); return r
# batch 1 (incl. Pick the One Thing) straight from the template
for r in tpl:
    if 'v2 ' in r.get('notes',''): rows.append(dict(r))
for t in T:
    rank,id_,title,tb,tl,hero,intents,moods,sits,needs,g,er,rel,fl,batch,dur,mech,why=t
    if id_ in byid: continue
    if id_ in b2:
        s=b2[id_]; tg=s['tags']; full=" ".join(x[2] for x in s['sections'])
        first=re.sub(r"\[[^\]]*\]\s*","",s['sections'][0][2]).split('. ')[0].strip().rstrip('.')+'.'
        rows.append(row(id=id_,title=s['title'],source=f"{id_}.flac",time_blocks=tg['time_blocks'],time_locked=tg['time_locked'],is_hero='no',
            intents=tg['intents'],moods=tg['moods'],situations=tg['situations'],needs=tg['needs'],explore_group=tg['explore_group'],explore_rank=tg['explore_rank'],
            related=tg['related'],transcript_first_line=first,status='ready_to_render',
            notes=f"v2 batch 2 (rank {rank}); Callirrhoe · gemini-2.5-flash-preview-tts; script: docs/content-v2/scripts/batch2/{s['n']:02d}-{id_}.md; target 45–75 s, hard max 80 s",
            hero_b=tg['hero_b'],window='',added=''))
    else:
        rows.append(row(id=id_,title=title,source=f"{id_}.flac",time_blocks=tb,time_locked=tl,is_hero='no',intents=intents,moods=moods,situations=sits,needs=needs,
            explore_group=g,explore_rank=er,related=rel,transcript_first_line=fl,status='draft',notes=f"v2 rank {rank}; not yet scripted"))
for id_,title,fl,mech in M:
    rows.append(row(id=id_,title=title,source=f"{id_}.flac",time_locked='no',is_hero='no',transcript_first_line=fl,status='draft',
        notes=f"phase 2; core for first-90-days-manager; keep out of Moment routing until manager pack ships; mechanism: {mech}"))
from scripts_data_b2 import PROGRAM_7D
wsr={d:(core,action) for d,t,core,i,action in PROGRAM_7D}
for key,pid,pname,days in PROGRAMS:
    for d,title,core,src,action,fl in days:
        ready = key=='wsr'
        if ready:
            core,action=wsr[d]; fl='. '.join([i for dd,t,c,i,a in PROGRAM_7D if dd==d][0].split('. ')[:2]).rstrip('.')+'.'
        rows.append(row(id=f"{key}-d{d}-intro",title=f"{pname} · Day {d}: {title}",source=f"{key}-d{d}-intro.flac",time_locked='no',is_hero='no',
            transcript_first_line=fl,status='ready_to_render' if ready else 'draft',
            notes=f"PROGRAM INTRO (≤20 s, spoken action) — program={pid}; day={d}; core={core}; action=\"{action}\"; never routed (no tags); needs programs manifest"
                  +(f"; script: docs/content-v2/scripts/batch2/program-wsr/{key}-d{d}-intro.md" if ready else "; script TBD")))
    if key=='wsr':
        rows.append(row(id="wsr-complete",title="7-Day Work Stress Reset · Complete",source="wsr-complete.flac",time_locked='no',is_hero='no',
            transcript_first_line="That's seven days.",status='ready_to_render',notes=f"PROGRAM COMPLETION clip (~20 s); program={pid}; script: docs/content-v2/scripts/batch2/program-wsr/wsr-complete.md"))
with open(OUT,'w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=cols,lineterminator='\n'); w.writeheader(); w.writerows(rows)
print(len(rows),'rows', {s:sum(r['status']==s for r in rows) for s in set(r['status'] for r in rows)})
