import numpy as np, soundfile as sf, subprocess, sys
from scipy.signal import butter, sosfilt, sosfilt_zi
SR=22050; DUR=25*60; rng=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 7)
N=SR*DUR; t=np.arange(N)/SR
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def slow(n_points,lo,hi):  # smooth random envelope
    k=np.interp(t,np.linspace(0,DUR,n_points),rng.uniform(lo,hi,n_points)); return lp(k,0.05,1)
kind=sys.argv[1]
if kind=="monsoon":
    w=rng.standard_normal(N)
    hiss=bp(w,600,6000)*slow(80,0.6,1.0)
    drops=np.zeros(N); idx=rng.integers(0,N,DUR*35); drops[idx]=rng.uniform(0.3,1,len(idx))
    drops=bp(drops,1500,7000)*3
    rumble=lp(rng.standard_normal(N),120)*slow(30,0.3,1.0)*4
    y=hiss+drops*slow(60,0.4,1)+rumble
elif kind=="tide":
    b=np.cumsum(rng.standard_normal(N)); b=hp(b,20); b/=np.abs(b).max()
    period=rng.uniform(9,13)
    swell=0.35+0.65*(0.5+0.5*np.sin(2*np.pi*t/period+np.sin(2*np.pi*t/97)))**2
    wash=bp(rng.standard_normal(N),300,3000)*swell**3*0.6
    y=lp(b,700)*swell+wash
else: # hum
    y=np.zeros(N)
    for f,a in [(55,1),(82.5,.6),(110,.5),(165,.25),(220,.15)]:
        y+=a*np.sin(2*np.pi*(f+rng.uniform(-.15,.15))*t+rng.uniform(0,6))*slow(40,0.5,1)
    y+=lp(np.cumsum(rng.standard_normal(N)),400)*0.0
    p=bp(rng.standard_normal(N),200,1200)*0.08
    y=lp(y,600)+p
y=y/np.abs(y).max()*0.8
fade=SR*8; y[:fade]*=np.linspace(0,1,fade); y[-fade:]*=np.linspace(1,0,fade)
sf.write(f"/workspace/beds/{kind}.wav",y.astype(np.float32),SR)
