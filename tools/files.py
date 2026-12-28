# lists every file the game needs, with a fingerprint, so phones only download what changed
import os,json,hashlib
out={}
for p in ['index.html','icon.png']+sorted(os.path.join(d,f) for top in ('art','lib','voice') for d,_,fs in os.walk(top) for f in fs):
    b=open(p,'rb').read();out[p]=[hashlib.md5(b).hexdigest()[:10],len(b)]
json.dump(out,open('files.json','w'),separators=(',',':'))
