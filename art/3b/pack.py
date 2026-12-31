# everything the page needs, cropped, sized and measured
import json, os, glob, sys
from PIL import Image, ImageFilter, ImageChops
from post import bloom
from clear import clear, CLEAR as GLASS
R='../room/'
for d in [*'dtblsp','b/en']: os.makedirs(R+d,exist_ok=True)
mf='pack.json'; P=json.load(open(mf)) if os.path.exists(mf) else dict(d={},b={},pl={})
def lite(im,to=.4): # clear glass: its black edges (it mirrors a dark studio) let the room through
    import numpy as np
    a=np.asarray(im).astype(float); l=a[...,:3].max(2)/255; k=np.clip((l-.08)/.3,0,1); a[...,3]*=to+(1-to)*k*k*(3-2*k); return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
def snow(im,g,w): # the studio's brown out of the ice: crushed ice is white, a clear cube keeps its glints
    import numpy as np
    a=np.asarray(im).astype(float)/255; c=a[...,:3]; l=c.mean(-1,keepdims=True); c=np.clip(l+(c-l)*.45,0,1)**g; a[...,:3]=c*(1-w)+w*np.array([.97,.985,1.]); return Image.fromarray((a*255).astype('uint8'),'RGBA')
ALL='-f' in sys.argv # everything again
def newer(a,b): return ALL or not os.path.exists(b) or os.path.getmtime(a)>os.path.getmtime(b)
SHP={i['id']:i['sh'] for i in json.load(open('ings.json'))}
# shape: neck height, height with the stopper, where the open bottle ends
NK=dict(tall=(2.84,3.14,2.83),squat=(2.1,2.4,2.09),round=(2.17,2.75,2.14),square=(2.36,2.6,2.05),tapered=(2.57,2.87,2.56),wine=(3.05,3.1,3.04),sparkling=(2.98,3.28,2.9),decanter=(1.86,2.36,1.85),carafe=(1.72,1.77,1.77),syrup=(1.72,1.92,1.70),soda=(1.87,1.95,1.8),beer=(2.48,2.56,2.4),jar=(.98,1.08,.86),bitters=(1.26,1.76,1.76))
FT=json.load(open('feet.json')); GL={d['id']:d['gl'] for d in json.load(open('drinks.json'))}
def cut(im,pad=2):
    a=im.getchannel('A').point(lambda v:255 if v>6 else 0); x0,y0,x1,y1=a.getbbox(); return max(0,x0-pad),max(0,y0-pad),min(im.width,x1+pad),min(im.height,y1+pad)
for f in glob.glob('dr/*.json'):
    i=os.path.basename(f)[:-5]
    if i.endswith('-q'):
        i=i[:-2]
        if os.path.exists(f'dr/{i}.png'): continue
        p=f'dr/{i}-q.png'
    else: p=f'dr/{i}.png'
    o=R+f'd/{i}.webp'
    if newer(p,o) or i not in P['d']:
        m=json.load(open(f)); im=clear(Image.open(p).convert('RGBA'),m,GL[i]) if i in GL else Image.open(p).convert('RGBA'); b=cut(im); c=im.crop(b); c.save(o,quality=84,method=4,alpha_quality=88); u=m['u']; k=118/u; c.resize((max(1,round(c.width*k)),max(1,round(c.height*k))),Image.LANCZOS).save(R+f't/{i}.webp',quality=80,method=4)
        fx=m['bx']*m['w']-b[0]; fy=(1-m['by'])*m['h']-b[1]; P['d'][i]=[round(c.width/u,3),round(c.height/u,3),round(fx/c.width,3),round(fy/c.height,3),round(m['H'],2)]
for i in SHP:
    f=next((x for x in(f'bt/{i}.json',f'bt0/{i}.json',f'bt/{i}-q.json') if os.path.exists(x)),None)
    if not f: print('NO BOTTLE',i); continue
    p=f[:-5]+'.png'; o=R+f'b/{i}.webp'
    if newer(p,o) or i not in P['b']:
        m=json.load(open(f)); im=Image.open(p).convert('RGBA'); b=cut(im); c=im.crop(b); c.save(o,quality=82,method=4,alpha_quality=88); fx=m['w']/2-b[0]; fy=m['h']-m['b']-b[1]; P['b'][i]=[round(c.width/m['u'],3),round(c.height/m['u'],3),round(fx/c.width,3),round(fy/c.height,3)]
    e=f'bt-en/{i}.png'; oe=R+f'b/en/{i}.webp' # the same bottle with its English label (LG=en), cut as the Turkish one so it stands in the same place
    if os.path.exists(e) and (newer(e,oe) or newer(p,oe)): Image.open(e).convert('RGBA').crop(cut(Image.open(p).convert('RGBA'))).save(oe,quality=82,method=4,alpha_quality=88)
def endless(im,k=200):
    """a shelf's board, its end led into its beginning: it runs on along the row"""
    import numpy as np
    a=np.asarray(im).astype(float); w=a.shape[1]; t=np.linspace(0,1,k)[None,:,None]; b=a[:,:w-k].copy(); b[:,:k]=a[:,w-k:]*(1-t)+a[:,:k]*t; return Image.fromarray(b.round().astype('uint8'))
CLEAR={k:v['clear'] for d in('lv0','lv') if os.path.exists(d+'/meta.json') for k,v in json.load(open(d+'/meta.json'))['v'].items()}
for f in glob.glob('lv/*.png'):
    n=os.path.basename(f)[:-4]; o=R+f'l/{n}.webp'
    if newer(f,o):
        im=Image.open(f).convert('RGBA'); im=endless(im) if n[:6]=='shelf-' else clear(im,dict(w=im.width,h=im.height,u=im.width/2,bx=.5,by=1-.928892),n[:-6],0,(14,3.49,0)) if n.endswith('-shell') and n[:-6] in GLASS else im; (lite(snow(im,.72,.10)) if n=='iceglass-shell' else lite(im) if n.endswith('-shell') and CLEAR.get(n[:-6]) else snow(im,.82,.07) if n=='i-crushed' else snow(im,.55,.16) if n[:2]=='i-' else im).save(o,quality=86,method=4,alpha_quality=90)
P.setdefault('p',{}); FOOT=dict(book=.66,passport=.5,secret=.42,shaker=.285,tool=.40) # what else stands on a bar: a season's flowers (season.py), the Cocktail Book (book.py), the secret's wrapped bottle (secret.py), the shut shakers (tools.py)
for f in glob.glob('se/*.json'):
    i=os.path.basename(f)[:-5]; o=R+f'p/{i}.webp'
    if newer(f[:-5]+'.png',o) or i not in P['p']:
        m=json.load(open(f)); im=Image.open(f[:-5]+'.png').convert('RGBA'); im=lite(im) if i.startswith('tool-') else im; b=cut(im); c=im.crop(b); c.save(o,quality=84,method=6,alpha_quality=88); u=m['u']; fx=m['bx']*m['w']-b[0]; fy=(1-m['by'])*m['h']-b[1]; P['p'][i]=[round(c.width/u,3),round(c.height/u,3),round(fx/c.width,3),round(fy/c.height,3),round(m['H'],2),FOOT.get(i.split('-')[0],.22)]
# the rooms: rooms.py
for i,b in P['b'].items():
    h,t,o=NK[SHP[i]]; b[4:]=[round((t-o)/(t+.17),3),FT['b'][SHP[i]]]
for i,b in P['d'].items(): b[5:]=[FT['d'][GL[i]]]
json.dump(P,open(mf,'w'))
L=json.load(open('lv/meta.json')) if os.path.exists('lv/meta.json') else {}
O=json.load(open('lv0/meta.json')); L={k:({**O[k],**L.get(k,{})} if isinstance(O[k],dict) else L.get(k,O[k])) for k in O}
TOOL=dict(jig60=.345,jig30=.452,jug=.43,mixing=.42,tin=.285) # Guided Making's tools (tools.py)
for k in L['v']: L['v'][k]['f']=TOOL.get(k) or FT['d'][k]
pg=json.load(open('page.json')); pg['M']=dict(d=P['d'],b=P['b'],l=L,p=P['p']); open(R+'data.js','w').write('window.P='+json.dumps(pg,ensure_ascii=False,separators=(',',':'))+';')
print({k:len(P[k]) for k in P}, sum(os.path.getsize(f) for f in glob.glob(R+'**/*',recursive=True) if os.path.isfile(f))//1024,'KB')
