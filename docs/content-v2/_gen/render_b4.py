"""Batch 4 (content-9 queue): render remaining scripts in queue order on the free key, QA with faster-whisper,
save FLAC on pass, flip CSV rows to live. Idempotent. Run: python3 docs/content-v2/_gen/render_b4.py"""
import sys,os,re,io,csv,json,subprocess,glob
REPO="/workspace/repos/praani-from-wellness"
sys.path.insert(0,REPO+"/docs/content-v2/_gen"); os.makedirs("/workspace/render5/batch1/work",exist_ok=True); os.chdir("/workspace/render5")
import tts_render_batch as T
ORDER=["commute-reset","stop-replaying-the-day","write-tomorrows-first-task","the-last-screen-of-the-day","before-you-share-your-self-review",
 "the-night-before-a-deadline","desk-eye-break","desk-posture-reset","desk-neck-release","desk-stand-and-walk-break","after-a-tough-team-meeting","before-giving-feedback"]
CSVP=REPO+"/docs/track-intake-template.csv"
def flip(i):
    lines=open(CSVP,newline='').read().splitlines(); hdr=next(csv.reader([lines[0]]))
    for n,l in enumerate(lines):
        if l.split(',',1)[0]!=i: continue
        r=dict(zip(hdr,next(csv.reader([l]))))
        if r['status']=='live': return
        r['status']='live'; r['notes']=r['notes'].replace('SCRIPT ONLY, audio not rendered; ',''); r['added']='2026-10-29'
        buf=io.StringIO(); csv.writer(buf,lineterminator='').writerow([r[k] for k in hdr]); lines[n]=buf.getvalue()
    open(CSVP,'w',newline='').write('\n'.join(lines)+'\n')
for i in ORDER:
    flac=f"{REPO}/audio-source/resets/{i}.flac"
    if os.path.exists(flac): flip(i); continue
    md=glob.glob(f"{REPO}/docs/content-v2/scripts/batch4/*-{i}.md")[0]
    raw=re.search(r"```tts\n(.*?)\n```",open(md).read(),re.S).group(1)
    try: T.run(i,raw)
    except Exception as e: print("ERR",i,e,flush=True); continue
    m=json.load(open(f"batch1/work/{i}.json"))
    if m["ok"]:
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"batch1/work/{i}.src.wav",flac],check=True); flip(i); print("SAVED",i,flush=True)
    else: print("QAFAIL",i,flush=True)
