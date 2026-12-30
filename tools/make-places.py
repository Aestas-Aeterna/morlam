# builds the reflections of the places for .indoor() (src/space.mjs): python3 tools/make-places.py sounds/places      (all synthesised, no recordings)
import sys, itertools, numpy as np, scipy.signal as sg, soundfile as sf
SR=44100; N=2*SR; C=346.   # built 2 s long, then cut to SECONDS: the browser's level matching depends on the length, so space.mjs must have the same numbers
SECONDS=dict(room=.6,warehouse=1.4)
def bandtail(rng,T,start,ramp):            # T: seconds to fall 60 dB in each octave band
    t=np.arange(N)/SR; out=np.zeros((N,2)); e=[0,177,354,707,1414,2828,5657,20000]
    mid,side=rng.standard_normal(N),rng.standard_normal(N)
    n=np.stack([mid+.3*side,mid-.3*side],1)      # left and right partly alike: wide, but not two separate rooms
    for k,Tb in enumerate(T):
        lo,hi=e[k],min(e[k+1],20000)
        s=sg.butter(4,hi,'low',fs=SR,output='sos') if lo==0 else sg.butter(3,[lo,hi],'band',fs=SR,output='sos')
        out+=sg.sosfilt(s,n,axis=0)*np.exp(-6.91*t/Tb)[:,None]
    g=np.clip((t-start)/ramp,0,1)**1.5
    return out*g[:,None]
def put(h,t,g,pan,lp,rng,smear=0.):
    L=int((smear+.004)*SR); x=np.zeros(L)
    if smear: x[:]=rng.standard_normal(L)*np.hanning(L)
    else: x[0]=1
    x=sg.sosfilt(sg.butter(1,lp,fs=SR,output='sos'),np.r_[x,np.zeros(300)]); x*=g/np.sqrt((x**2).sum()+1e-12)*1
    i=int(t*SR)
    if i+len(x)<N: h[i:i+len(x)]+=np.stack([x*np.sqrt(.5-.16*pan),x*np.sqrt(.5+.16*pan)],1)
def box(rng,dim,src,mic,beta,upto,lp0):    # mirror images of the source in a box, up to `upto` seconds
    h=np.zeros((N,2)); dim,src,mic=map(np.array,(dim,src,mic)); d0=np.linalg.norm(src-mic); M=[int(np.ceil(upto*C/(2*d)))+1 for d in dim]
    for n in itertools.product(*[range(-m,m+1) for m in M]):
        for u in itertools.product((0,1),repeat=3):
            p=np.array([(1-2*u[i])*src[i]+2*n[i]*dim[i] for i in range(3)]); r=p-mic; d=np.linalg.norm(r); hits=sum(abs(n[i]-u[i])+abs(n[i]) for i in range(3))
            t=(d-d0)/C
            if hits==0 or t>upto: continue
            put(h,t+rng.uniform(0,.0006),beta**hits/d*(1 if rng.random()>.35 else -1),r[0]/d,max(1500,lp0*.8**hits),rng,.0015*hits)
    return h
def smooth(P,w):  # power averaged over w octaves around each frequency
    c=np.r_[0,np.cumsum(P)]; k=np.arange(len(P)); a=np.maximum(1,np.floor(k*2**(-w/2)).astype(int)); b=np.minimum(len(P),np.ceil(k*2**(w/2)).astype(int)+1); return (c[b]-c[np.minimum(a,b-1)])/np.maximum(1,b-a)+1e-20
def steady(h,amount=1.):  # no note may stand out: where the walls make single notes ring louder (or swallow them), pull them to the average of the octave around. The colour and the time shape of the place stay
    H=np.fft.rfft(h,axis=0); f=np.fft.rfftfreq(N,1/SR); P=(np.abs(H)**2).mean(1); g=.5*amount*np.log(smooth(P,1)/smooth(P,1/24)); g[(f<60)|(f>4000)]=0
    c=np.fft.irfft(np.clip(g,-1.4,1.0),N); c[1:N//2]*=2; c[N//2+1:]=0   # minimum phase: nothing sounds before its time
    return np.fft.irfft(H*np.exp(np.fft.rfft(c))[:,None],N,axis=0)
def rms(x): return np.sqrt((x**2).sum())
def finish(h,lowcut):
    h=sg.sosfilt(sg.butter(2,lowcut,'high',fs=SR,output='sos'),h,axis=0); f=int(.03*SR); h[-f:]*=np.linspace(1,0,f)[:,None]
    m,s=h.mean(1),(h[:,0]-h[:,1])/2; s*=min(1,.2*rms(m)/rms(s)); h=np.stack([m+s,m-s],1)   # sides 14 dB under the middle
    return h/np.abs(h).max()*.9
def room():       # 6 x 5 x 2.8 m, falls 60 dB in .4 s: the value measured from real khaen, wot and so recordings
    r=np.random.default_rng(12); e=box(r,(6,5,2.8),(2.1,1.6,1.2),(3.3,3.4,1.4),.72,.035,7000)
    t=bandtail(r,(.42,.42,.42,.4,.38,.34,.28),.004,.03); return finish(steady(e/rms(e)*1.0+t/rms(t)*.9),90)
def warehouse():  # 32 x 25 x 10 m, 1.6 s. The low end is as short as the middle: halls that boom at 63 and 125 Hz are the ones rated worst
    r=np.random.default_rng(17); e=box(r,(32,25,10),(12,6,1.6),(17,13,1.7),.8,.09,6000)
    t=bandtail(r,(1.3,1.5,1.6,1.6,1.4,1.0,.6),.018,.09); return finish(steady(e/rms(e)*.8+t/rms(t)*1.0),150)
if __name__=='__main__':
    for f,name in ((room,'room'),(warehouse,'warehouse')):
        h=f()[:int(SECONDS[name]*SR)]; k=int(.05*SR); h[-k:]*=np.linspace(1,0,k)[:,None]; sf.write(f'{sys.argv[1]}/{name}.wav',h,SR,subtype='PCM_16')
        x=(h**2).sum(1); edc=10*np.log10(np.cumsum(x[::-1])[::-1]/x.sum()+1e-12); a,b=np.argmax(edc<-5),np.argmax(edc<-25)
        print(name,'T20 %.2f s'%((b-a)/SR*3),'L/R alike %.2f'%np.corrcoef(h.T)[0,1],'first 50 ms holds %d%%'%(100*x[:2205].sum()/x.sum()))
