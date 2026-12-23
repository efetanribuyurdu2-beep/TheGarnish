import sys,os
from PIL import Image,ImageFilter
from post import bloom
for a in sys.argv[1:]:
    n,v=a.split(':'); k={'phone':'p','desk':'d'}[v]; o=f'../room/s/{n}-{k}.webp'
    i=Image.open(f'out/{n}-{v}-q.png').convert('RGB'); s=(720,1560) if k=='p' else (1320,825)
    bloom(i.resize(s,Image.LANCZOS)).save(o,quality=80); Image.open(f'out/{n}-{v}-dq.png').convert('L').filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2)).save(o.replace('.webp','-z.webp'),quality=80)
