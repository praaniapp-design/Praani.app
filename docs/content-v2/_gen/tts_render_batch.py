import os,re,sys,json,base64,subprocess,difflib,urllib.request,urllib.error,time
import numpy as np,librosa,soundfile as sf
from faster_whisper import WhisperModel
KEY=os.environ["GEMINI_API_KEY"]
MODEL="gemini-2.5-flash-preview-tts"; VOICE="Callirrhoe"
P2="Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line."
SR=24000; W="batch1/work"
TARGET={"sent":0.55,"short":0.6,"medium":0.85,"long":1.2,"long2":2.4,"long3":3.0}
NUM={"1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","11":"eleven","20":"twenty","25":"twenty five","30":"thirty"}
def norm_tokens(t):
    t=t.replace("’","'").replace("‘","'").lower()
    t=re.sub(r"(\d+)",lambda m:" "+NUM.get(m.group(1),m.group(1))+" ",t)
    t=t.replace("-"," ")
    return re.findall(r"[a-z0-9']+",t)
def prep(raw):
    """returns tts_text (one sentence per line, no tags) and token list with boundary-after types"""
    raw=re.sub(r"\[(gently|warmly|a little firmer|steady|brighter)\]\s*","",raw).strip()
    assert not re.search(r"\[(?!short pause|medium pause|long pause)[^\]]*\]",raw), "unknown tag"
    # tokenise into words and pause markers
    parts=re.split(r"((?:\[(?:short|medium|long) pause\]\s*)+)",raw)
    toks=[]; bounds=[]; text_chunks=[]
    for p in parts:
        if not p.strip(): continue
        if p.strip().startswith("["):
            tags=re.findall(r"\[(short|medium|long) pause\]",p); n=tags.count("long")
            typ="long3" if n>=3 else "long2" if n==2 else "long" if n==1 else ("medium" if "medium" in tags else "short")
            if toks: bounds[-1]=typ if TARGET[typ]>TARGET.get(bounds[-1] or "",0) else bounds[-1]
            continue
        text_chunks.append(p.strip())
        for sent in re.split(r"(?<=[.?!])\s+",p.strip()):
            ws=norm_tokens(sent)
            for i,w in enumerate(ws):
                toks.append(w); bounds.append("sent" if i==len(ws)-1 and re.search(r"[.?!]$",sent) else None)
    clean=" ".join(text_chunks)
    lines="\n".join(s for s in re.split(r"(?<=[.?!])\s+",clean) if s)
    return lines,toks,bounds
def tts(text,out):
    body={"contents":[{"parts":[{"text":P2+"\n\n"+text}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":VOICE}}}}}
    for a in range(4):
        try:
            req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",data=json.dumps(body).encode(),headers={"x-goog-api-key":KEY,"Content-Type":"application/json"})
            r=json.load(urllib.request.urlopen(req,timeout=240))
            c=r["candidates"][0]
            if "content" not in c: print("  empty response",c.get("finishReason"),flush=True); time.sleep(3); continue
            pcm=base64.b64decode(c["content"]["parts"][0]["inlineData"]["data"])
            y=np.frombuffer(pcm,dtype="<i2").astype(np.float32)/32768; sf.write(out,y,SR); return True
        except urllib.error.HTTPError as e:
            print("  HTTP",e.code,e.read().decode()[:200],flush=True); time.sleep(20*(a+1))
    return False
WM=None
def transcribe(y16):
    global WM
    if WM is None: WM=WhisperModel("small.en",compute_type="int8")
    segs,_=WM.transcribe(y16,word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=True,vad_parameters=dict(min_silence_duration_ms=400))
    words=[]; text=[]
    for s in segs:
        text.append(s.text.strip())
        for w in s.words:
            for t in norm_tokens(w.word): words.append((t,w.start,w.end))
    return words," ".join(text)
def align(stoks,wwords):
    sm=difflib.SequenceMatcher(a=stoks,b=[w[0] for w in wwords],autojunk=False)
    mapping={}; issues=[]
    for op,i1,i2,j1,j2 in sm.get_opcodes():
        if op=="equal":
            for k in range(i2-i1): mapping[i1+k]=j1+k
        else:
            issues.append((op," ".join(stoks[i1:i2])," ".join(w[0] for w in wwords[j1:j2])))
            if op=="replace" and i2-i1==j2-j1:
                for k in range(i2-i1): mapping[i1+k]=j1+k
    cov=sum(1 for _ in mapping)/len(stoks)
    missing=sum(i2-i1 for op,i1,i2,j1,j2 in sm.get_opcodes() if op in("delete",))
    extra=sum(j2-j1 for op,i1,i2,j1,j2 in sm.get_opcodes() if op=="insert")
    repl=[(a,b) for op,a,b in issues if op=="replace"]
    return mapping,cov,missing,extra,issues
def stretch(y,sr,stoks,bounds,wwords,mapping):
    hop=int(sr*0.01); rms=librosa.feature.rms(y=y,frame_length=int(sr*0.025),hop_length=hop)[0]
    thr=max(rms.max()*10**(-38/20),1e-5); quiet=rms<thr
    cuts=[]  # (sample position, extra seconds)
    for i,b in enumerate(bounds):
        if not b or i+1>=len(stoks) or i not in mapping or (i+1) not in mapping: continue
        e=wwords[mapping[i]][2]; s=wwords[mapping[i+1]][1]
        lo=int(max(0,(min(e,s)-0.25))*sr/hop); hi=min(len(quiet),int((s+0.1)*sr/hop))
        runs=[]; run=None
        for f in range(lo,hi):
            if quiet[f]: run=f if run is None else run
            else:
                if run is not None: runs.append((run,f))
                run=None
        if run is not None: runs.append((run,hi))
        runs=[r for r in runs if (r[1]-r[0])*hop/sr>=0.08]
        if not runs: continue
        r=max(runs,key=lambda r:r[1])  # latest quiet run: after any stop release of the previous word
        best=(r[1]-r[0],r[0],r[1])
        cur=best[0]*hop/sr; tgt=TARGET[b]
        cuts.append([int((best[1]+best[2])/2*hop),max(0.0,tgt-cur)])
    words=len(stoks); tspan=words/125*60
    have=len(y)/sr+sum(c[1] for c in cuts); need=tspan-have
    if need>0 and cuts:
        e=min(0.9,need/len(cuts))
        for c in cuts: c[1]+=e
    cuts=[c for c in cuts if c[1]>0.01]
    out=[]; last=0
    for pos,ext in sorted(cuts):
        out.append(y[last:pos]); out.append(np.zeros(int(sr*ext),dtype=y.dtype)); last=pos
    out.append(y[last:]); return np.concatenate(out),len(cuts)
def finalize(srcwav,mp3):
    tmp=mp3+".pad.wav"; y,sr=sf.read(srcwav)
    sf.write(tmp,np.concatenate([np.zeros(int(sr*0.6)),y,np.zeros(int(sr*1.5))]),sr)
    ln=subprocess.run(["ffmpeg","-hide_banner","-i",tmp,"-af","loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json","-f","null","-"],capture_output=True,text=True).stderr
    s=ln[ln.rfind("{"):]; j=json.loads(s[:s.find("}")+1])
    af=f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",tmp,"-af",af+",aresample=44100","-ac","1","-c:a","libmp3lame","-b:a","128k",mp3],check=True); os.remove(tmp)
def trim(y,sr):
    iv=librosa.effects.split(y,top_db=40,frame_length=1024,hop_length=256); return y[max(0,iv[0][0]-int(0.03*sr)):min(len(y),iv[-1][1]+int(0.08*sr))]
def run(slug,raw,attempts=3):
    lines,stoks,bounds=prep(raw); open(f"{W}/{slug}.tts.txt","w").write(lines)
    res=None
    for att in range(1,attempts+1):
        rawwav=f"{W}/{slug}-take{att}.wav"
        if not os.path.exists(rawwav) and not tts(lines,rawwav): print(slug,"tts failed"); continue
        tw=f"{W}/{slug}-take{att}-t92.wav"
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",rawwav,"-af","atempo=0.92","-ar",str(SR),"-ac","1",tw],check=True)
        y,_=librosa.load(tw,sr=SR); y=trim(y,SR)
        ww,_=transcribe(librosa.resample(y,orig_sr=SR,target_sr=16000))
        mapping,cov,missing,extra,issues=align(stoks,ww)
        ok=cov>=0.97 and missing<=2 and extra<=2
        print(f"{slug} take{att}: cov={cov:.3f} missing={missing} extra={extra} issues={issues}",flush=True)
        res=dict(take=att,cov=cov,missing=missing,extra=extra,issues=issues,ok=ok,y=y,ww=ww,mapping=mapping)
        if ok: break
    y2,ncut=stretch(res["y"],SR,stoks,bounds,res["ww"],res["mapping"])
    src=f"{W}/{slug}.src.wav"; sf.write(src,y2,SR,subtype="PCM_16")
    mp3=f"batch1/{slug}.mp3"; finalize(src,mp3)
    # verify final mp3 transcript
    yf,_=librosa.load(mp3,sr=16000); wf,txt=transcribe(yf); _,covf,mf,ef,isf=align(stoks,wf)
    iv=librosa.effects.split(yf,top_db=40,frame_length=512,hop_length=128); iso=[]
    for k in range(1,len(iv)-1):
        a,b=iv[k]
        if (b-a)/16000<0.12 and (a-iv[k-1][1])/16000>0.3 and (iv[k+1][0]-b)/16000>0.3: iso.append(round(a/16000,2))
    meta=dict(isolated_bursts=iso,slug=slug,take=res["take"],words=len(stoks),cuts=ncut,final_cov=round(covf,3),final_missing=mf,final_extra=ef,final_issues=isf,transcript=txt,ok=covf>=0.97 and mf<=2 and ef<=2)
    json.dump(meta,open(f"{W}/{slug}.json","w"),indent=1); print("FINAL",json.dumps({k:v for k,v in meta.items() if k!="transcript"}),flush=True)
if __name__=="__main__":
    for f in sys.argv[1:]:
        md=open(f).read(); raw=re.search(r"```tts\n(.*?)\n```",md,re.S).group(1)
        slug=re.sub(r"^\d+-","",os.path.basename(f)[:-3]); run(slug,raw)
