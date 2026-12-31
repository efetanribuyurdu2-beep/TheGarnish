# the rendered pictures into the real site: public/3b/<v>/… and src/data/scene3d.json (sizes, feet, the bar's lines)
import json, os, sys, glob, shutil, hashlib
from PIL import Image
G=sys.argv[1] if len(sys.argv)>1 else '/home/user/garnish-3b'; R='../room/'; V='2'; O=f'{G}/public/3b/{V}/'
for d in [*'dtblrsp','b/en']: os.makedirs(O+d,exist_ok=True)
def cp(a,b):
    if not os.path.exists(b) or open(a,'rb').read()!=open(b,'rb').read(): shutil.copy2(a,b); return 1
    return 0
n=0; s=open(R+'data.js').read(); M=json.loads(s[s.index('=')+1:].rstrip(';\n'))['M']
# N: a picture that replaces one already on the site gets a new address (?n), or browsers would keep the old one for a year
J=G+'/src/data/scene3d.json'; D0=json.load(open(J)) if os.path.exists(J) else {}; N=D0.get('n',{}) if D0.get('v')==V else {}; PL=D0['pl'] # the bar's lines come with the rooms (rooms.py)
for f in glob.glob(R+'d/*.webp'):
    i=os.path.basename(f); old=os.path.exists(O+'d/'+i); c=cp(f,O+'d/'+i); n+=c
    if old and c: N[i[:-5]]=N.get(i[:-5],1)+1
for f in glob.glob(R+'t/*.webp'): n+=cp(f,O+'t/'+os.path.basename(f))
for f in glob.glob(R+'l/*.webp'): n+=cp(f,O+('s/' if 'shelf-' in f else 'l/')+os.path.basename(f).replace('shelf-',''))
W='maison anatolia cosmos jazz sakura alchemist tiki boreal riviera'.split()
for w in W:
    for a,b in(('bp','p'),('bp-z','p-z'),('bd','d'),('bd-z','d-z'),('t','t')): n+=cp(R+f's/{w}-{a}.webp',O+f'r/{w}-{b}.webp')
# bottles: the size they stand at beside a drink; lists take the same file (they are small)
for f in glob.glob(R+'b/*.webp'): n+=cp(f,O+'b/'+os.path.basename(f))
for f in glob.glob(R+'b/en/*.webp'): n+=cp(f,O+'b/en/'+os.path.basename(f)) # English labels
for f in glob.glob(R+'p/*.webp'): n+=cp(f,O+'p/'+os.path.basename(f))
# where a garnish lies in its own picture (centre and longer side, shares of the width): the Atelier shows it alone
def box(f):
    a=Image.open(f).convert('RGBA').getchannel('A').point(lambda v:255 if v>40 else 0); l,t,r,b=a.getbbox(); w=a.width; return [round(x,3) for x in((l+r)/2/w,(t+b)/2/w,max(r-l,b-t)/w)]
GB={os.path.basename(f)[2:-5]:box(f) for f in sorted(glob.glob(O+'l/g-*.webp'))}
json.dump(dict(v=V,n=N,d=M['d'],b=M['b'],p=M['p'],g=GB,pl={k:{q:[round(x,4) for x in PL[k][q]] for q in('0','1.8')} for k in PL}),open(G+'/src/data/scene3d.json','w'),separators=(',',':'))
json.dump(M['l'],open(G+'/src/data/glass3d.json','w'),separators=(',',':'))
T={}
for f in glob.glob(O+'**/*',recursive=True):
    if os.path.isfile(f): k=f[len(O):].split('/')[0]; a=T.setdefault(k,[0,0]); a[0]+=1; a[1]+=os.path.getsize(f)//1024
print(n,'copied',T,os.path.getsize(G+'/src/data/scene3d.json')//1024,'KB json')
