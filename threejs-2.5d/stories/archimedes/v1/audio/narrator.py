# Mizo Narrator v2: Kokoro blend + prosody tuning (gaps, intonation detail, emphasis). Style-matched to the reference narrator, own timbre.
import numpy as np, soundfile as sf, librosa, pyworld as pw, warnings; warnings.filterwarnings('ignore')
from kokoro_onnx import Kokoro
k=Kokoro('/home/claude/kokoro/kokoro-v1.0.onnx','/home/claude/kokoro/voices-v1.0.bin'); ST=np.load('/home/claude/kokoro/mizo_narrator_style.npy'); SP=0.931
def intonation(y,sr,boost=1.15):
    x=y.astype(np.float64); f0,t=pw.harvest(x,sr,f0_floor=70,f0_ceil=400); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr)
    v=f0>0; lf=f0.copy(); 
    if v.sum()>10:
        base=np.convolve(np.where(v,f0,np.nan_to_num(np.median(f0[v]))),np.ones(25)/25,'same')   # slow contour
        lf[v]=base[v]+(f0[v]-base[v])*boost                                                     # widen the fast movements (emphasis)
    return pw.synthesize(lf,sp,ap,sr).astype(np.float32)
def punch(y,sr,e=0.22):
    env=librosa.feature.rms(y=y,frame_length=1024,hop_length=256)[0]; env=np.interp(np.arange(len(y)),np.arange(len(env))*256,env)
    g=(env/(env.mean()+1e-6))**e; z=y*g; return z/np.abs(z).max()*0.95
def line(t, boost=1.15, e=0.22):
    a,sr=k.create(t,voice=ST,speed=SP,lang='en-us'); a=intonation(a,sr,boost); return punch(a,sr,e), sr
def tighten(y,sr,cap=0.12,thr_db=-38):
    # shorten long internal silences to `cap` seconds (pacing only)
    hop=240; e=librosa.feature.rms(y=y,frame_length=960,hop_length=hop)[0]; db=20*np.log10(e/(e.max()+1e-9)+1e-9)
    sil=db<thr_db; keep=np.ones(len(y),bool); i=0; capf=int(cap*sr/hop)
    while i<len(sil):
        if sil[i]:
            j=i
            while j<len(sil) and sil[j]: j+=1
            if j-i>capf: keep[(i+capf//2)*hop:(j-capf//2)*hop]=False
            i=j
        else: i+=1
    return y[keep]
