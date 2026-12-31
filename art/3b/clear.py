"""Clear glass under the drink. A foot, a stem and a thick base are rendered in front of the studio's floor and came out
as solid brown; here only what the glass itself does stays (its glints, its dark edges, the light along the rim, a little
of the drink's own colour running down into it), and the bar's marble shows through the rest."""
import json, numpy as np
from math import atan2, cos, sin, pi
from PIL import Image, ImageDraw, ImageFilter
I=json.load(open('insides.json')); IN,OUT=I['i'],I['o']; CLEAR=set(I['clear'])-{'iceglass'}
def camera(m,eye=(11,2.74,.05)):
    """world point -> pixel of a drink's picture (drink.py's camera: 11 away, 2.74 above what it looks at, .05 aside; live.py's: 14, 3.49, 0)"""
    A,B,C=eye; w,h,u=m['w'],m['h'],m['u']; D=(A*A+B*B)**.5; e=atan2(B,A); px,py=m['bx']*w,(1-m['by'])*h
    def proj(x,y,z,tz):
        dx,dy,dz=x-C,y+A,z-tz-B; dep=dy*cos(e)-dz*sin(e); return w/2+dx/dep*D*u,h/2-(dy*sin(e)+dz*cos(e))/dep*D*u
    lo,hi=-1.,4.
    for _ in range(50): # the height it looks at, from where the foot stands
        t=(lo+hi)/2; lo,hi=(t,hi) if proj(0,0,0,t)[1]<py else (lo,t)
    return lambda x,y,z: proj(x,y,z,t)
def region(m,gl,eye):
    """what lies under the drink: 1 there, 0 over the bowl"""
    P=camera(m,eye); pr=sorted(IN[gl],key=lambda p:p[1]); im=Image.new('L',(m['w'],m['h']),0); d=ImageDraw.Draw(im)
    for r,z in pr:
        if r>.004: d.polygon([P(r*cos(a*pi/32),r*sin(a*pi/32),z) for a in range(64)],fill=255)
    zb=pr[0][1]; st=stemmed(gl)
    if st: # the bowl's own wall keeps the drink it bends
        for r,z in OUT[gl]:
            if z>=zb and r>.12: d.polygon([P(r*cos(a*pi/32),r*sin(a*pi/32),z) for a in range(64)],fill=255)
    ins=np.asarray(im.filter(ImageFilter.MaxFilter(3))).astype(float)/255; yb=P(0,0,zb)[1]; Y=np.arange(m['h'])[:,None]*np.ones((1,m['w']))
    g=Image.new('L',(m['w'],m['h']),0); d=ImageDraw.Draw(g) # only the glass: a peel may hang beside its stem
    o=OUT[gl]; zs=np.arange(0,min(zb+.12,max(q[1] for q in o)),.006); k=sorted(o,key=lambda q:q[1])
    for r,z in [q for q in o if q[1]<zb+.12]+list(zip(np.interp(zs,[q[1] for q in k],[q[0] for q in k]),zs)):
        if r>.004: d.polygon([P(r*cos(a*pi/32),r*sin(a*pi/32),z) for a in range(64)],fill=255)
    return (1-ins)*(Y>yb-2)*(np.asarray(g.filter(ImageFilter.MaxFilter(5)))>0),ins,yb,P
def stemmed(gl): zb=min(p[1] for p in IN[gl]); return min([p[0] for p in OUT[gl] if .05<p[1]<zb] or [1])<.1
def soft(a,r): return np.asarray(Image.fromarray((a.clip(0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def clear(im,m,gl,glow=1.,eye=(11,2.74,.05)):
    a=np.asarray(im.convert('RGBA')).astype(float)/255
    if gl not in CLEAR: return im
    R,ins,yb,P=region(m,gl,eye); al=a[...,3]; R=R*(al>.02)
    if R.sum()<50: return im
    c=a[...,:3]; l=c.max(2); u=m['u']; stem=stemmed(gl)
    # the studio behind the glass: what is broad and even
    k=int(u*.075)|1; L=Image.fromarray((np.where(R>0,l,.41)*255).astype('uint8')); med=np.asarray(L.filter(ImageFilter.MedianFilter(min(k,25)))).astype(float)/255; med=soft(med,u*.012)
    d=l-med; hi=np.clip((d-.025)*2.1,0,1)+np.clip((l-.72)*1.2,0,.5)*(1 if stem else .35); lo=np.clip((-d-.02)*1.5,0,.7); broad=med-.41
    hi=np.clip(hi+np.clip(broad,0,1)*.28,0,1); lo=np.clip(lo+np.clip(-broad,0,1)*.62,0,.8)
    # the light a rim gathers: along the silhouette
    s=(al>.5).astype(float); edge=np.clip(1-soft(s,u*.007)*1.0,0,1)*2*s; edge=np.clip(edge,0,1)**1.3; rim=edge*R*.5; e2=np.clip(1-soft(s,u*.02),0,.5)*2*s; lo=np.clip(lo+np.clip(e2-edge,0,1)*.30*R,0,.8)
    # the drink's own colour, let down into the glass under it
    Y=np.arange(a.shape[0])[:,None]*np.ones((1,a.shape[1])); band=(ins>.5)&(al>.9)&(Y>yb-u*.16)&(Y<yb+u*.1); g=np.zeros_like(l); col=np.array([1,.95,.88])
    if band.sum()>40:
        q=c[band]; w=q.max(1)-q.min(1)+.05; w=w*(q.max(1)>.12); col=(q*w[:,None]).sum(0)/max(w.sum(),1e-6); col=np.clip(col/max(col.max(),1e-3)*max(.55,min(.95,col.max()*1.5)),0,1)
        sat=(col.max()-col.min())/max(col.max(),1e-3); glow*=.4+.6*min(1,sat*2.2); below=np.clip((Y-yb)/u,0,9); g=(np.exp(-below/(.07 if stem else .13))*(.5 if stem else .55)+(0 if stem else .10))*glow
        if stem: # and a pool of it in the middle of the foot
            fx,fy=P(0,0,.03); X=np.arange(a.shape[1])[None,:]*np.ones((a.shape[0],1)); g+=.20*np.exp(-(((X-fx)/(.17*u))**2+((Y-fy)/(.052*u))**2))*glow
    film=np.full_like(l,.055)
    out=np.zeros_like(c); oa=np.zeros_like(l)
    for col_,al_ in((np.array([.90,.92,.95]),film),(col,g),(np.array([.03,.022,.02]),lo),(np.array([1,.965,.92]),np.clip(rim,0,1)),(np.clip(c*.35+np.array([1,.975,.94])*.65,0,1),hi)):
        al_=np.clip(al_,0,1)[...,None]; na=al_+oa[...,None]*(1-al_); out=(col_*al_+out*oa[...,None]*(1-al_))/np.maximum(na,1e-4); oa=na[...,0]
    oa=oa*al; X_=(ins>.5); low=np.where(X_.any(0),a.shape[0]-1-X_[::-1].argmax(0),-9999)[None,:]; dn=np.clip((Y-low)/((.075 if stem else .03)*u),0,1); dn=np.where(np.abs(low)>9000,np.clip((Y-yb)/(.05*u),0,1),dn); dn=dn*dn*(3-2*dn)
    f=(soft(R,1.1)*(R>0)*dn)[...,None]; na=al*(1-f[...,0])+oa*f[...,0]; res=(c*(al*(1-f[...,0]))[...,None]+out*(oa*f[...,0])[...,None])/np.maximum(na,1e-4)[...,None]
    return Image.fromarray((np.dstack([res.clip(0,1),na.clip(0,1)])*255).round().astype('uint8'),'RGBA')
if __name__=='__main__': # a sheet to look at: python3 clear.py <room> <drink>…
    import sys
    bg=Image.open(f'pn/{sys.argv[1]}-desk.png').convert('RGBA').resize((1800,1125)); G={x['id']:x['gl'] for x in json.load(open('drinks.json'))}; T=[]
    for i in sys.argv[2:]:
        im=Image.open(f'dr/{i}.png').convert('RGBA'); m=json.load(open(f'dr/{i}.json')); b=im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox(); r=[]
        for x in(im,clear(im,m,G[i])):
            x=x.crop(b); x=x.crop((0,max(0,x.height-420),x.width,x.height)); t=bg.crop((760,620,760+max(x.width+20,400),620+440)); t.alpha_composite(x,((t.width-x.width)//2,430-x.height)); r.append(t.convert('RGB'))
        o=Image.new('RGB',(r[0].width+r[1].width,440)); o.paste(r[0],(0,0)); o.paste(r[1],(r[0].width,0)); T.append(o)
    W=max(t.width for t in T); n=2; o=Image.new('RGB',(W*n,440*((len(T)+n-1)//n)))
    for k,t in enumerate(T): o.paste(t,(k%n*W,k//n*440))
    o.save('tq/clear.png')
