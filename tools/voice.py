# The narrator. Kokoro voice af_bella, pitched up 1.36x, over a short synth pop sting.
# Needs kokoro-onnx, soundfile, ffmpeg, and build/kokoro-v1.0.onnx + voices-v1.0.bin (GitHub thewh1teagle/kokoro-onnx releases). Run from the game folder.
import numpy as np, soundfile as sf, subprocess
from kokoro_onnx import Kokoro
k=Kokoro('build/kokoro-v1.0.onnx','build/voices-v1.0.bin')
words=[('ready','Ready?'),('go','Go!'),('score','Score!'),('nice','Nice one!'),('match','Match point!'),('winner','Winner!'),('again','Try again!'),('record','New record!')]
parts=[]
for key,w in words:
    a,sr=k.create(w,voice='af_bella',speed=0.72,lang='en-us')
    sf.write(f'build/{key}.wav',a,sr)
    # brighter and higher, with a little pop-studio echo
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'build/{key}.wav','-af',f'asetrate={int(sr*1.36)},aresample={sr},atempo=0.68,highpass=f=140,treble=g=4,aecho=0.8:0.5:45:0.18,apad=pad_dur=0.12,loudnorm=I=-14','-ar','44100',f'build/{key}_p.wav'],check=True)
    b,r=sf.read(f'build/{key}_p.wav');parts+=[b,np.zeros(int(r*.9))]
sf.write('build/all.wav',np.concatenate(parts),r)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','build/all.wav','-b:a','128k','build/Voice shouts.mp3'],check=True)
print(len(np.concatenate(parts))/r)
import numpy as np, soundfile as sf, subprocess
SR=44100; rng=np.random.default_rng(3); B=60/128   # 128 bpm
f=lambda n:440*2**((n-69)/12)
def t(d): return np.arange(int(d*SR))/SR
def env(x,a=.005,r=.08):
    n=len(x);e=np.ones(n);A=int(a*SR);R=min(n,int(r*SR));e[:A]=np.linspace(0,1,A);e[-R:]*=np.linspace(1,0,R);return x*e
def saw(n,d):
    x=t(d);return sum(2*((x*f(n)*k)%1)-1 for k in (0.994,1,1.006))/3
def chord(ns,d):
    y=sum(saw(n,d) for n in ns)/len(ns)
    # soften the edge
    y=np.convolve(y,np.ones(6)/6,'same');return env(y,.004,.12)
def pluck(n,d=.22):
    x=t(d);return (np.sin(2*np.pi*f(n)*x)+.35*np.sign(np.sin(2*np.pi*f(n)*x)))*np.exp(-x*14)
def kick():
    x=t(.22);return np.sin(2*np.pi*(45*x+90*(1-np.exp(-x*30))/30))*np.exp(-x*14)
def clap():
    x=t(.18);n=np.diff(rng.standard_normal(len(x)+1));return n*np.exp(-x*28)*.5
def hat():
    x=t(.05);n=np.diff(rng.standard_normal(len(x)+2),2);return n*np.exp(-x*90)*.18
def put(m,s,at,g=1):
    i=int(at*SR);j=min(len(m),i+len(s))
    if j>i:m[i:j]+=s[:j-i]*g
C=[60,64,67,72];F=[65,69,72,77];G=[67,71,74,79];Am=[57,60,64,69];E=[64,68,71,76]
# name: (chords on each half beat group, melody notes, beats)
J={'ready':([C,F],[72,76,79,84],4),'go':([G,C],[79,83,86,91],3),'score':([F,G,C],[84,88,91,96],4),
'nice':([Am,F,C],[81,84,88,91],4),'match':([Am,E],[76,75,76,80,81],4),'winner':([F,G,C,C],[72,76,79,84,88,91,96],6),
'again':([F,E,Am],[81,77,76,72],4),'record':([C,G,Am,F,C],[79,84,88,86,91,96],6)}
for k,(ch,mel,beats) in J.items():
    v,r=sf.read(f'build/{k}_p.wav');assert r==SR
    start=B                      # one beat of music before the voice
    total=max(beats*B,start+len(v)/SR+B)+.5
    m=np.zeros(int(total*SR))
    nb=int((total-.5)/B)
    for i in range(nb):
        put(m,kick(),i*B,.75)
        if i%2: put(m,clap(),i*B,.5)
        put(m,hat(),i*B+B/2,.9)
    each=(total-.5)/len(ch)
    for i,c in enumerate(ch):
        for s in np.arange(i*each,(i+1)*each-.01,B/2): put(m,chord(c,B*.42),s,.3)
        put(m,env(np.sin(2*np.pi*f(c[0]-24)*t(each)),.01,.1),i*each,.3)
    for i,n in enumerate(mel): put(m,pluck(n),i*B/4,.28)                 # sparkle in
    end=total-.5
    put(m,chord([x+12 for x in ch[-1]],.45),end,.45); put(m,kick(),end,.8); put(m,pluck(mel[-1],.45),end,.3)
    # duck the music under the voice
    duck=np.ones(len(m));a=int(start*SR);b=min(len(m),a+len(v));duck[a:b]=.45
    duck=np.convolve(duck,np.ones(2000)/2000,'same');m*=duck
    put(m,v,start,1.25)
    m=np.tanh(m*.9);m/=max(1,np.abs(m).max()/.95)
    sf.write(f'build/{k}_m.wav',m,SR)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'build/{k}_m.wav','-af','loudnorm=I=-14','-ar','44100','-b:a','160k',f'voice/{k}.mp3'],check=True)
    print(k,round(total,2))
