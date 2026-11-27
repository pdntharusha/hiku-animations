import numpy as np, librosa, warnings; warnings.filterwarnings('ignore')
def feats(y,sr):
    f0,vf,_=librosa.pyin(y,fmin=70,fmax=400,sr=sr,frame_length=1024); f=f0[~np.isnan(f0)]
    rms=librosa.feature.rms(y=y)[0]; act=rms>rms.max()*0.05; r=rms[act]
    pause=1-act.mean()
    return np.array([np.median(f), np.percentile(f,90)-np.percentile(f,10), np.std(np.diff(f[::3])), np.std(r)/np.mean(r), pause])
NAMES=['pitch','pitch range','intonation movement','energy/emphasis','pause share']
def similarity(S,R): d=np.minimum(1,np.abs(S-R)/np.abs(R)); return 100*(1-d.mean()), 100*(1-d)
