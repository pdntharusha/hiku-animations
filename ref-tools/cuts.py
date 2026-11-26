import subprocess, numpy as np, sys, json
def frames(v, W=135, H=240):
    raw=subprocess.run(["ffmpeg","-v","error","-i",v,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.uint8).reshape(-1,H,W,3)
def ncc(a,b):
    a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-6))
def detect(F):
    G=F.astype(np.float32).mean(-1)
    c=np.array([ncc(G[i],G[i+1]) for i in range(len(G)-1)])
    # long-range: frame vs frame+6 to confirm content change across a transition
    trans=[]; i=0; n=len(c)
    while i<n:
        if c[i]<0.8:
            j=i
            while j<n and c[j]<0.85: j+=1
            a,b=max(0,i-1),min(len(G)-1,j+1)
            if ncc(G[a],G[b])<0.55: trans.append([i+1,j+1])
            i=j+1
        else: i+=1
    return trans, c
if __name__=="__main__":
    F=frames(sys.argv[1]); t,c=detect(F)
    print(len(t), [(a,b-a) for a,b in t])
