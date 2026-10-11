import csv,sys
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tracks_data import T,M,PROGRAMS
cols="id,title,source,time_blocks,time_locked,is_hero,intents,moods,situations,needs,explore_group,explore_rank,related,transcript_first_line,status,notes".split(',')
out=open('/workspace/repos/praani-from-wellness/docs/content-v2/tracks-v2.csv','w',newline='')
w=csv.writer(out,lineterminator='\n'); w.writerow(cols)
for r in T:
    rank,id_,title,tb,tl,hero,intents,moods,sits,needs,g,er,rel,fl,batch,dur,mech,why=r
    note=f"v2 rank {rank}; batch {batch}; target {dur}s (hard max 90s); script: content-v2/scripts/" + (f"{rank:02d}-{id_}.md" if batch==1 else "TBD")
    if hero: note += f"; {hero}"
    if hero.startswith("HERO-B"): note += " — is_hero stays no (build allows one hero per block); place row directly after the slot's hero row so it is alt #1 and anti-repeat promotes it"
    if id_=="just-need-a-reset": note += "; proposed QUICK_RESET_ID; rank 1 in mind shelf (bump 60-second-reset to 2)"
    w.writerow([id_,title,f"{id_}.wav",tb,tl,"no",intents,moods,sits,needs,g,er,rel,fl,"draft",note])
for id_,title,fl,mech in M:
    w.writerow([id_,title,f"{id_}.wav","","no","no","","","","","","","","",fl,"draft",f"phase 2; program-only core for first-90-days-manager (not routed in Moment yet); mechanism: {mech}"][:0] or [id_,title,f"{id_}.wav","","no","no","","","","","","","",fl,"draft",f"phase 2; core for first-90-days-manager; keep out of Moment routing until manager pack ships; mechanism: {mech}"])
for key,pid,pname,days in PROGRAMS:
    for d,title,core,src,action,fl in days:
        w.writerow([f"{key}-d{d}-intro",f"{pname} · Day {d}: {title}",f"{key}-d{d}-intro.wav","","no","no","","","","","","","",fl,"draft",
          f"PROGRAM INTRO (≤20s, includes spoken action) — program={pid}; day={d}; core={core} ({src}); action=\"{action}\"; plays intro → core → action card; day total ≤2 min; keep draft: no tags so never routed, needs programs manifest"+("; script: content-v2/scripts/program-01-work-stress-reset-7d-intros.md" if key=='wsr' else "; script TBD")])
    if key=='wsr':
        w.writerow(["wsr-complete","7-Day Work Stress Reset · Complete","wsr-complete.wav","","no","no","","","","","","","","That's seven days.","draft",f"PROGRAM COMPLETION clip (~16s); program={pid}"])
out.close()
