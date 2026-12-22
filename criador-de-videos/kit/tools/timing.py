import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import re,sys,json,subprocess,numpy as np
voice,script,out=sys.argv[1],sys.argv[2],sys.argv[3]
sr=16000
pcm=subprocess.run(['ffmpeg','-v','error','-i',voice,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout
x=np.frombuffer(pcm,np.int16).astype(np.float32)/32768
dur=len(x)/sr
hop=int(0.01*sr); n=len(x)//hop
rms=np.sqrt(np.mean(x[:n*hop].reshape(n,hop)**2,1)+1e-12); db=20*np.log10(rms)
thr=np.percentile(db,90)-30
voiced=db>thr
# segments: merge gaps < 0.09s
segs=[];i=0
while i<n:
    if voiced[i]:
        j=i
        while j<n and voiced[j]: j+=1
        segs.append([i/100,j/100]); i=j
    else: i+=1
m=[]
for s in segs:
    if m and s[0]-m[-1][1]<0.09: m[-1][1]=s[1]
    else: m.append(s)
segs=[s for s in m if s[1]-s[0]>0.05]
text=open(script).read().replace('\n',' ')
ph=[p.strip() for p in re.split(r'(?<=[,.?:…])\s+',text) if p.strip()]
def syl(s): return max(1,len(re.findall(r'[aeiouáéíóúâêôãõà]+',s.lower())))
S=[syl(p) for p in ph]
endsent=[p[-1] in '.?…' for p in ph]

# map syllable fraction -> voiced time, then snap phrase boundaries to nearest real pause
vt=[];acc=0
for a,b in segs: vt.append((a,b,acc)); acc+=b-a
def at(v):
    for a,b,c in vt:
        if v<=c+(b-a)+1e-9: return a+(v-c)
    return segs[-1][1]
tot=sum(S); cum=np.cumsum([0]+S)
bounds=[at(acc*c/tot) for c in cum]
gapmid=[((segs[k][1],segs[k+1][0])) for k in range(len(segs)-1)]
starts=[segs[0][0]]; ends=[]
used=set()
for k in range(1,len(ph)):
    t=bounds[k]; best=None
    for gi,(g0,g1) in enumerate(gapmid):
        dd=min(abs(t-g0),abs(t-g1))
        lim=0.6 if endsent[k-1] else 0.3
        if dd<lim and gi not in used and (best is None or dd<best[0]): best=(dd,gi)
    if best: used.add(best[1]); g0,g1=gapmid[best[1]]; ends.append(g0); starts.append(g1)
    else: ends.append(t); starts.append(t)
ends.append(segs[-1][1])
res=list(zip(ph,starts,ends))
for p,a,b in res: print(f"{a:6.2f} {b:6.2f} f{round(a*30):4d}-{round(b*30):4d}  {p}")
json.dump({"duration":dur,"frames":round(dur*30),"phrases":[{"text":p,"t0":a,"t1":b,"f0":round(a*30),"f1":round(b*30)} for p,a,b in res],"segs":segs},open(out,'w'),ensure_ascii=False,indent=1)
print("frames",round(dur*30),"segs",len(segs),"gaps",[round(g[0],2) for g in gapmid])
