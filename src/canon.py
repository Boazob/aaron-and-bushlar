# Pachelbel's Canon in D (public domain), played on a modelled harp
import numpy as np, subprocess
S=44100; rng=np.random.default_rng(4); BPM=60; q=60/BPM
N={n:i for i,n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
def m(s): return 12*(int(s[-1])+1)+N[s[:-1]]
def pluck(n,d,v):
    f=440*2**((n-69)/12); L=int(S*d); t=np.arange(L)/S; y=np.zeros(L); B=.00006
    for k in range(1,14):
        fk=f*k*np.sqrt(1+B*k*k)
        if fk>9000: break
        a=np.abs(np.sin(np.pi*k*.31))/k**1.55*np.exp(-k*.05*(1.5-v)); dec=(.55+f/900)*(1+.42*(k-1)); y+=a*np.sin(2*np.pi*fk*t+rng.uniform(0,.3))*np.exp(-t*dec)
    y*=1-np.exp(-t*900); y[-2000:]*=np.linspace(1,0,2000); return y*v
ground='D3 A2 B2 F#2 G2 D2 G2 A2'.split(); ch=['D F# A','A C# E','B D F#','F# A C#','G B D','D F# A','G B D','A C# E']
def arp(c,o): a=[m(x+str(o)) for x in c.split()]; a=[a[0]]+[x if x>a[0] else x+12 for x in a[1:]]; return [a[0],a[1],a[2],a[1]+12 if 0 else a[0]+12]
A='F#5 E5 D5 C#5 B4 A4 B4 C#5'; B_='D5 C#5 B4 A4 G4 F#4 G4 E4'; C1='D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5'; C2='F#5 D5 E5 C#6 D6 F#6 A6 A5 B5 G5 A5 F#5 D5 D6 D6 C#6'
ev=[]; bars=[(None,0),(A,1),(B_,1),(A,2),(B_,2),(C1,2),(C2,2),(C1,1),(A,2),(B_,2),(A,1),(None,1)]
for c,(mel,dens) in enumerate(bars):
    for k in range(8):
        t=(c*8+k)*q; g=m(ground[k]); ev.append((t,g,.50)); 
        a=arp(ch[k],3 if ch[k][0] in 'GAB' else 4); a=[x-12 if x>71 else x for x in a]
        if dens==0: ev+= [(t+.5*q,a[1],.20)]
        else:
            for i in range(4 if dens==2 else 2): ev.append((t+(i*q/4 if dens==2 else i*q/2)+(0 if i else .02),sorted(a)[i%len(a)] if dens==2 else sorted(a)[i+1],.19-.02*(i%2)))
    if mel:
        M=mel.split(); st=8/len(M)
        for i,x in enumerate(M): t=(c*8+i*st)*q; ev.append((t+.012,m(x),.42)); (dens==2 and st==1 and c>6) and ev.append((t+.03,m(x)-([3,4][(m(x)%12) in(2,7,9)]),.20))
LEN=len(bars)*8*q; tail=6; Y=np.zeros((int(S*(LEN+tail)),2))
for t,n,v in ev:
    t=max(0,t+rng.normal(0,.007)); y=pluck(n,5 if n<60 else 4,v*rng.uniform(.9,1.05)); i=int(t*S); y=y[:len(Y)-i]; p=np.clip(.5+(n-62)/70,.25,.75); Y[i:i+len(y),0]+=y*np.cos(p*np.pi/2); Y[i:i+len(y),1]+=y*np.sin(p*np.pi/2)
from scipy.signal import fftconvolve,butter,lfilter
L=int(S*2.6); ir=rng.standard_normal((L,2))*np.exp(-np.arange(L)/S*2.9)[:,None]; b,a=butter(1,3600/(S/2)); ir=lfilter(b,a,ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
W=np.stack([fftconvolve(Y[:,k],ir[:,k])[:len(Y)] for k in(0,1)],1); Y=Y+.30*W
n=int(LEN*S); Y[:len(Y)-n]+=Y[n:]; Y=Y[:n]  # the tail rings over the start, so it loops without a gap
Y*=.80/np.abs(Y).max(); print(LEN,np.sqrt((Y**2).mean()))
(Y*32767).astype('<i2').tofile('/tmp/c.raw'); subprocess.run('ffmpeg -y -loglevel error -f s16le -ar 44100 -ac 2 -i /tmp/c.raw -b:a 112k art/canon.mp3',shell=True,check=True)
