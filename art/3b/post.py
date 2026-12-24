# bloom, web sizes, a smoothed depth map (edges pushed outward so the parallax never tears the glass)
import sys, os
import numpy as np
from PIL import Image, ImageFilter
OUT='../room/s/'
V={'phone':'p','desk':'d'}
def bloom(im):
    a=np.asarray(im).astype(np.float32)/255; l=a**2.2; hi=np.clip(l-.55,0,1)*1.6
    H=Image.fromarray((np.clip(hi,0,1)*255).astype(np.uint8)); w=im.width; acc=np.zeros_like(l)
    for r,k in ((w*.008,.20),(w*.03,.16),(w*.09,.13)): acc+=(np.asarray(H.filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255)*k
    o=1-(1-np.clip(l,0,1))*(1-np.clip(acc,0,1)); return Image.fromarray((np.clip(o,0,1)**(1/2.2)*255+.5).astype(np.uint8))
def do(n,v):
    f=f'out/{n}-{v}.png'; d=f'out/{n}-{v}-depth.png'
    if not (os.path.exists(f) and os.path.exists(d)): return False
    o=OUT+f'{n}-{V[v]}.webp'
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(d): return True
    im=bloom(Image.open(f).convert('RGB')); im.save(o,quality=84,method=6)
    z=Image.open(d).convert('L'); z=z.resize((z.width//2,z.height//2),Image.LANCZOS).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.2)); z.save(OUT+f'{n}-{V[v]}-z.webp',quality=80)
    if v=='desk':
        t=im.crop((int(im.width*.34),0,im.width,im.height)); t.resize((620,int(620*t.height/t.width)),Image.LANCZOS).save(OUT+f'{n}-t.webp',quality=78)
    print(n,v,os.path.getsize(o)//1024,'KB'); return True
W='maison anatolia cosmos jazz sakura alchemist tiki boreal riviera'.split()
if __name__=="__main__":
  for n in W:
      for v,s,w in (('p','390',780),('d','1440',1440)):
          o=OUT+f'{n}-{v}-was.webp'
          if not os.path.exists(o):
              i=Image.open(f'../audit/cur/{n}-home-{s}.png').convert('RGB'); i.resize((w,int(w*i.height/i.width)),Image.LANCZOS).save(o,quality=70)
      for v in V: do(n,v)
      if not os.path.exists(OUT+f'{n}-t.webp') and os.path.exists(f'out/{n}-phone.png'):
          i=Image.open(f'out/{n}-phone.png').convert('RGB'); i.crop((0,int(i.height*.12),i.width,int(i.height*.76))).resize((480,640),Image.LANCZOS).save(OUT+f'{n}-t.webp',quality=78)
