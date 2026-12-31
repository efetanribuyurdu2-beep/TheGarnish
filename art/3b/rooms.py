# the rooms into the site: python3 rooms.py <garnish> [worlds…]  (pn/<world>-<view>.png, or the quick look -q while it is all there is)
import sys, os, json
from PIL import Image, ImageFilter
from post import bloom
G=sys.argv[1]; J=G+'/src/data/scene3d.json'; D=json.load(open(J)); O=f"{G}/public/3b/{D['v']}/r/"; R='../room/s/'; W=sys.argv[2:] or 'maison midnight bordeaux anatolia cosmos jazz sakura alchemist tiki boreal riviera'.split()
for n in W:
    for v,k,sz in(('phone','p',(900,1942)),('desk','d',(1800,1125))):
        f=f'pn/{n}-{v}.png'; q=0
        if not os.path.exists(f): f=f'pn/{n}-{v}-q.png'; q=1
        if not os.path.exists(f): print('no',n,v); continue
        im=Image.open(f).convert('RGB'); im=im if im.size==sz else im.resize(sz,Image.LANCZOS); im=bloom(im); o=R+f'{n}-b{k}.webp'; im.save(o,quality=80,method=6)
        own=n not in('midnight','bordeaux') # Maison's other stones: the same bar, so maison's own depth and places
        if own: z=Image.open(f'pn/{n}-{v}-depth.png').convert('L'); z.resize((225,486) if k=='p' else (450,281),Image.LANCZOS).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.6)).save(o.replace('.webp','-z.webp'),quality=80)
        if k=='d': t=im.crop((int(im.width*.34),0,im.width,im.height)); t.resize((620,int(620*t.height/t.width)),Image.LANCZOS).save(R+f'{n}-t.webp',quality=78); open(O+f'{n}-t.webp','wb').write(open(R+f'{n}-t.webp','rb').read())
        for a,b in((f'{n}-b{k}',f'{n}-{k}'),(f'{n}-b{k}-z',f'{n}-{k}-z'))[:2 if own else 1]: open(O+b+'.webp','wb').write(open(R+a+'.webp','rb').read())
        p=json.load(open(f'pn/{n}-{v}.json'))
        if own: D['pl'][n+'-'+k]={q_:p[q_] for q_ in('0','1.8')}
        print(n,v,'quick' if q else 'final',os.path.getsize(o)//1024,'KB')
json.dump(D,open(J,'w'),separators=(',',':'))
