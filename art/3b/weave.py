"""the kilim of Anatolia's bar, designed and woven: kilim.png (the cloth: hand-spun wefts packed over warps, dye that shifts from skein to skein) and kilim-h.png (its height)"""
import numpy as np, os, sys
from PIL import Image, ImageFilter
rng=np.random.default_rng(7)
# the design, a knot a cell: hooked medallions (çengel), ram's horns between them (koçboynuzu), stars, a border of running water
W,H=192,576; pal=np.array([[26,14,14],[236,216,180],[190,118,38],[22,104,106],[150,22,28],[34,50,112],[72,12,20],[164,62,30]]); DK,CR,OC,TE,RD,IN,MA,TI=range(8)
g=np.full((H,W),RD); cx=(W-1)/2; xx=np.abs(np.arange(W)-cx)[None]; Pd=144
def dia(cy,b,col,st=3,k=.92):
    y=np.abs(np.arange(H)-cy)[:,None]; y=(y//st)*st; g[(xx+0*y)<(b-y)*k]=col
def mark(cy,cxs,rows,cols,sc=2):
    r=np.array([[c for c in q] for q in rows]).repeat(sc,0).repeat(sc,1)
    for c0 in cxs:
        y0,x0=int(round(cy-r.shape[0]/2)),int(round(c0-r.shape[1]/2))
        for y in range(r.shape[0]):
            for x in range(r.shape[1]):
                if r[y,x]!='.' and 0<=y0+y<H and 0<=x0+x<W: g[y0+y,x0+x]=cols[r[y,x]]
HORN=['XXXX...XXXX','X..X...X..X','X.XX...XX.X','X....O....X','XXXXXXXXXXX','....XOX....','.....X.....']
STAR=['...X...','.X.X.X.','..XOX..','XXOOOXX','..XOX..','.X.X.X.','...X...']
SM=['..X..','.XOX.','XOOOX','.XOX.','..X..']
for n in range(-1,5):
    cy=n*Pd+Pd/2-.5; A=[TE,IN][n%2]
    # hooks first: bars that leave the medallion's edge and turn up
    for t in range(-5,6):
        yb=cy+t*12
        for s_ in(-1,1):
            e=(74-abs(yb-cy))*.92; 
            if e<8: continue
            for y in range(int(yb)-1,int(yb)+2):
                if 0<=y<H:
                    for x in range(int(e)-3,int(e)+9): 
                        for sd in(-1,1): g[y,int(cx+.5+sd*x-(sd<0))]=DK
            d=-1 if t<=0 else 1
            for y in range(6):
                q=int(yb)+d*y
                if 0<=q<H:
                    for x in range(int(e)+6,int(e)+9):
                        for sd in(-1,1): g[q,int(cx+.5+sd*x-(sd<0))]=DK
    for b,c in((74,DK),(70,CR),(65,A),(47,DK),(44,OC),(39,MA),(24,CR),(20,RD),(9,DK),(6,CR)): dia(cy,b,c)
    for t in(-1,1): mark(cy,[cx+.5+t*46],SM,{'X':CR,'O':OC},2); mark(cy+t*51,[cx+.5],SM,{'X':CR,'O':RD},1)
    q=cy+Pd/2; mark(q-13,[cx+.5-44,cx+.5+44],HORN,{'X':CR,'O':OC},2); mark(q+13,[cx+.5-44,cx+.5+44],HORN[::-1],{'X':CR,'O':OC},2)
    mark(q,[cx+.5-44,cx+.5+44],SM,{'X':OC,'O':DK},1); mark(q,[cx+.5],STAR,{'X':OC,'O':CR},2)
# the border: guard, running water, guard
B=27
for x in range(B):
    for y in range(H):
        if x<4: c=DK
        elif x<6: c=OC
        elif x<21:
            u=x-6; p=(y//2*2)%24; z=abs(p-12)/12*15; c=CR if u<z-1.5 else(DK if u<z+1.5 else [TE,TI,IN][(y+12)//24%3])
        elif x<23: c=OC
        elif x<25: c=DK
        else: c=MA if (y//4)%2 else CR
        g[y,x]=g[y,W-1-x]=c
K=10; X=np.arange(W*K); Y=np.arange(H*K); hh,ww=len(Y),len(X)  # 10 px a knot
WARP,WEFT=8.0,3.6
def soft(n,m,s): z=rng.normal(size=(n,m)).astype('float32'); im=Image.fromarray(((z-z.min())/(z.max()-z.min())*255).astype('uint8')).resize((ww,hh),Image.BICUBIC).filter(ImageFilter.GaussianBlur(s)); q=np.asarray(im).astype('float32'); return (q-q.mean())/q.std()
wob=soft(hh//40,ww//60,8)*1.3; wx=soft(hh//90,6,10)*1.6
yy=(Y[:,None]+wob); xx=(X[None]+wx); row=np.floor(yy/WEFT).astype(int); col=np.floor(xx/WARP).astype(int)
fy=yy/WEFT-row; fx=xx/WARP-col; over=((row+col)%2==0)
# a weft is a lens where it passes over a warp and dips where it goes under
prof=np.sqrt(np.clip(1-(2*fy-1)**2,0,1)); rib=.5+.5*np.cos((fx-.5)*2*np.pi); ht=prof*(.55+.45*np.where(over,rib,1-rib*.75))
gy=np.clip(np.floor((row+.5)*WEFT/K).astype(int),0,H-1); gx=np.clip(np.floor((col+.5)*WARP/K+0*yy).astype(int),0,W-1); base=pal[g[gy,gx]].astype('float32')
nr=row.max()-row.min()+1; r0=row-row.min()
skein=np.interp(np.arange(nr),np.sort(rng.choice(nr,nr//26,replace=False)),rng.normal(0,.075,nr//26)); thread=rng.normal(0,.055,nr)+skein   # abrash
tw=np.sin((xx*.55+yy*1.7)+rng.uniform(0,6.28,nr)[r0])                                                                           # the twist of the yarn
lum=(1+thread[r0])*(.62+.44*ht)*(1+.045*tw)*(1+.03*soft(hh//7,ww//7,2)); warm=rng.normal(0,.03,nr)[r0]
out=base*lum[...,None]*np.stack([1+warm,np.ones_like(warm),1-warm],-1)
Image.fromarray(np.clip(out,0,255).astype('uint8')).save('kilim.png',optimize=True); Image.fromarray(np.clip(ht*235+12*tw*ht,0,255).astype('uint8')).save('kilim-h.png'); print(ww,hh,os.path.getsize('kilim.png')//1024,'KB')
