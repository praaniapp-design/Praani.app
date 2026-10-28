import sys,os,json,subprocess
REPO="/workspace/repos/praani-from-wellness"
sys.path.insert(0,REPO+"/docs/content-v2/_gen"); os.makedirs("/workspace/render5/batch1/work",exist_ok=True); os.chdir("/workspace/render5")
import tts_render_batch as T, re
_n=T.norm_tokens
FIX={"telemanas":"tele manas","tellemanas":"tele manas","telimanas":"tele manas","telemanus":"tele manas","tellemanus":"tele manas","14416":"one four four one six","144":"one four four","16":"one six","1":"one","4":"four","6":"six"}
def norm(t):
    out=[]
    for w in _n(t):
        out+= FIX.get(w,w).split()
    return out
T.norm_tokens=norm
from scripts_data_b5 import B5
order=["sleep","anxious","burnout","start","angry","home","money"]
items=sorted(B5,key=lambda x:order.index(x[2]))
for i,*_,tts in items:
    flac=f"{REPO}/audio-source/resets/{i}.flac"
    if os.path.exists(flac): continue
    try: T.run(i,tts)
    except Exception as e: print("ERR",i,e,flush=True); continue
    m=json.load(open(f"batch1/work/{i}.json"))
    if m["ok"]:
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"batch1/work/{i}.src.wav",flac],check=True); print("SAVED",i,flush=True)
    else:
        # second opinion: whisper can drop a tail on long files; transcribe in two overlapping halves
        import librosa
        y,_=librosa.load(f"batch1/{i}.mp3",sr=16000); h=len(y)//2; ov=16000*3
        w1,_=T.transcribe(y[:h+ov]); w2,_=T.transcribe(y[h-ov:])
        lines,stoks,_b=T.prep(tts)
        _,c1,_,_,_=T.align(stoks,w1); _,c2,_,_,_=T.align(stoks,w2)
        both=set(); 
        for ww in (w1,w2):
            mp,_,_,_,_=T.align(stoks,ww); both|=set(mp)
        cov=len(both)/len(stoks); print("RECHECK",i,round(cov,3),flush=True)
        if cov>=0.97:
            subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"batch1/work/{i}.src.wav",flac],check=True); print("SAVED",i,flush=True)
        else: print("QAFAIL",i,flush=True)
