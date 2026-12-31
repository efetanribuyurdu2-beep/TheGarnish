# the Cocktail Book of each world, standing on its bar. node covers.cjs first (bk/<w>-foil.png, -art.png). python book.py <width> <samples> [worlds…] → se/book-<w>.png + .json (pack.py crops them, site.py copies them to p/)
import sys, os
from drink import *
from kit import *
import drink as DR
W,H,T,BD=1.5,2.1,.34,.042
SH['book']=dict(o=[(0,0),(.7,H)],i=[(0,.1),(.6,H)],level=.5)
def img(m,path,uv,mask=False):
    t=m.n('ShaderNodeTexImage',extension='EXTEND',interpolation='Cubic'); t.image=bpy.data.images.load(os.path.abspath(path)); 
    if mask: t.image.colorspace_settings.name='Non-Color'
    m.t.links.new(uv,t.inputs[0]); return t.outputs
def uv(m): s=m.sep(m.co()); return m.comb(m.math('DIVIDE',m.math('ADD',s[0],W/2),W),m.math('DIVIDE',m.math('ADD',s[2],H/2),H),0)
def skin(m,kind,v):
    """→ height of the material's own relief (0..1), its strength and depth"""
    if kind=='morocco': c=m.vor(v,34,'SMOOTH_F1'); return m.math('ADD',m.math('MULTIPLY',c,.8),m.math('MULTIPLY',m.noise(v,9,3),.5)),.35,.010
    if kind=='calf': return m.math('ADD',m.math('MULTIPLY',m.vor(v,60,'SMOOTH_F1'),.35),m.math('MULTIPLY',m.noise(v,5,8,.7),.8)),.45,.012
    if kind in('cloth','linen'):
        s=m.sep(v); k=150 if kind=='cloth' else 95; a=m.math('SINE',m.math('MULTIPLY',s[0],k*2)); b=m.math('SINE',m.math('MULTIPLY',s[2],k*2)); return m.math('ADD',m.math('MULTIPLY',m.math('MULTIPLY',a,b),.5),m.math('MULTIPLY',m.noise(m.co((6,6,60)),7,4),.7)),.35 if kind=='cloth' else .5,.006
    if kind=='bark': return m.math('ADD',m.noise(m.co((3,3,22)),2.2,8,.7),m.math('MULTIPLY',m.noise(v,18,4),.4)),.5,.014
    return m.noise(v,30,5,.6),.25,.006 # paper
def cover(w,front=True):
    """leather, cloth or bark, with the printed art and the metal leaf pressed into it"""
    B=BK[w]; m=M('cv'); v=m.co(); h,st,ds=skin(m,B['skin'],v); n=m.noise(v,2.3,6,.6)
    col=m.mix(m.ramp(n,[(.32,0),(.72,1)]),B['a'],B['b'])
    if B['skin']=='linen': col=m.mix(m.ramp(m.noise(m.co((5,5,80)),6,3),[(.4,0),(.65,.35)]),col,B['b'])
    if B['skin']=='bark': # the dark lines a birch breathes through
        l=m.ramp(m.noise(m.co((2.2,2.2,26),loc=(3,1,2)),2.6,2,.4),[(.655,0),(.69,1)]); col=m.mix(l,col,'#4a3426')
    ro=m.math('ADD',B['r'],m.math('MULTIPLY',n,.18)); me=0.0
    if front:
        q=uv(m)
        if os.path.exists(f'bk/{w}-art.png'):
            o=img(m,f'bk/{w}-art.png',q); wear=m.ramp(m.noise(v,26,5,.65),[(.30,.72),(.52,1)]) if B.get('worn') else 1.0; col=m.mix(m.math('MULTIPLY',o[1],wear),col,o[0]); ro=lerp(m,o[1],ro,B.get('ar',.62))
        if os.path.exists(f'bk/{w}-foil.png'):
            f=img(m,f'bk/{w}-foil.png',q,True)[0]; wear=m.ramp(m.noise(v,21,6,.7),[(.31,B.get('rub',.5)),(.45,1)]); f=m.math('MULTIPLY',f,wear)
            leaf=m.mix(m.ramp(m.noise(v,3.1,3),[(.35,0),(.7,1)]),B['leaf'],B['leaf2']); col=m.mix(f,col,leaf); me=f; ro=lerp(m,f,ro,.26); h=m.math('SUBTRACT',h,m.math('MULTIPLY',f,1.6))
    # rubbed where hands hold it
    m.p(col=col,rough=ro,metal=me,nor=m.bump(h,st,ds),coat=B.get('coat',0),coatr=.25,sheen=B.get('sheen',0),spec=B.get('sp',.4)); return m.m
def lerp(m,f,a,b): return m.math('ADD',m.math('MULTIPLY',a,m.math('SUBTRACT',1.0,f)),m.math('MULTIPLY',f,b))
def pages(w):
    B=BK[w]; m=M('pg'); s=m.sep(m.co()); n=m.noise(m.comb(m.math('MULTIPLY',s[1],150),m.math('MULTIPLY',s[0],1.2),m.math('MULTIPLY',s[2],1.2)),1,3,.6); g=B.get('edge')
    if g: m.p(col=m.mix(m.ramp(n,[(.35,0),(.7,1)]),g,B.get('edge2',g)),metal=.92,rough=.3,nor=m.bump(n,.5,.006))
    else: m.p(col=m.ramp(n,[(.3,'#a98f68'),(.55,'#dccba6'),(.75,'#efe3c6')]),rough=.85,nor=m.bump(n,.7,.008))
    return m.m
BK=dict(
 maison=dict(skin='morocco',a='#0b0a0b',b='#171315',r=.34,leaf='#e8bd6a',leaf2='#c98f3a',edge='#e0b25c',edge2='#b98534',ribbon='#8a0f1e',coat=.12,bands=5,rub=.8,win=1.7,sp=.28),
 anatolia=dict(skin='calf',a='#6d1018',b='#8d1c20',r=.42,leaf='#e6b761',leaf2='#c4893a',ribbon='#1f5f6b',coat=.15,bands=0),
 cosmos=dict(skin='cloth',a='#0c0d2b',b='#1a1746',r=.5,leaf='#dfe0ff',leaf2='#b9a2ff',edge='#c9cdf2',edge2='#9a8fe0',ribbon='#8d6cff',sheen=.4,bands=0),
 jazz=dict(skin='cloth',a='#120d0c',b='#241816',r=.62,leaf='#e2ab55',leaf2='#b87a30',ribbon='#8f1019',bands=0,corners='#d2a052',spine='#5a1519',ar=.7,worn=True),
 sakura=dict(skin='paper',a='#24365c',b='#2b3f69',r=.7,ribbon=None,bands=0,stitch='#f1e8d6',ar=.72),
 alchemist=dict(skin='calf',a='#2e0a0d',b='#55161a',r=.36,leaf='#d8a651',leaf2='#8f6127',ribbon=None,coat=.2,bands=4,corners='#b88a45',clasp=True,rub=.35),
 tiki=dict(skin='paper',a='#b98a55',b='#c99a63',r=.8,ribbon=None,bands=0,lash='#8f6a3c',ar=.85,worn=True),
 boreal=dict(skin='bark',a='#e4d5bb',b='#cfb795',r=.62,ribbon=None,bands=0,thong='#5b3420',ar=.72,worn=True,spine='#7a4a2a',sskin='calf'),
 riviera=dict(skin='linen',a='#ede5d2',b='#d8ccb2',r=.78,ribbon='#1d4a86',bands=0,spine='#1d4a86',sskin='cloth',ar=.8,worn=True))
def cloth_(col,kind,name='sp',r=.6):
    m=M(name); v=m.co(); h,st,ds=skin(m,kind,v); m.p(col=m.mix(m.ramp(m.noise(v,3,5),[(.35,0),(.7,.5)]),col,'#120a08'),rough=r,nor=m.bump(h,st,ds)); return m.m
def build(d,part='all',col=None):
    w=d['w']; B=BK[w]; env(.7); O=[]; f=cover(w); back=cover(w,False); sm=cloth_(B['spine'],B.get('sskin','cloth')) if 'spine' in B else back; jap='stitch' in B
    fr=box('front',(W,BD,H),(0,-(T-BD)/2,H/2),f,.012); O.append(fr); O.append(box('backb',(W,BD,H),(0,(T-BD)/2,H/2),back,.012))
    o=.05 if not jap else .004; O.append(box('pages',(W-2*o,T-2*BD+.004,H-2*o),(0,0,H/2),pages(w),.004))
    # the spine: a round back, raised bands over the cords
    bz=[H*(k+1)/(B['bands']+1) for k in range(B['bands'])]; bul=.075 if not jap else .0
    if not jap and 'lash' not in B:
        def fn(u,v):
            z=v*H; r=bul+sum(.026*exp(-((z-b)/.026)**2) for b in bz)-.012*exp(-(min(z,H-z)/.03)**2); a=(u-.5)*pi; return (-W/2+.012-r*cos(a)**.8 if abs(cos(a))>1e-6 else -W/2+.012, (T/2)*sin(a)*(1+.0), z)
        o_=uvmesh('spine',fn,28,150,sm); O.append(o_); k=o_.modifiers.new('t','SOLIDIFY'); k.thickness=.03; k.offset=1
        if 'spine' in B or B['skin'] in('morocco','calf'): O.append(box('hinge',(.16 if 'spine' in B else .05,BD+.010,H+.004),(-W/2+(.07 if 'spine' in B else .02),-(T-BD)/2,H/2),sm,.008))
        else: O.append(box('groove',(.02,.01,H),(-W/2+.10,-T/2,H/2),plain('gr','#05050a',.7),.004))
        if B['bands'] and 'leaf' in B:
            g=brass('gb',B['leaf'],.24,False,.2)
            for b in bz:
                for dz in(-.05,.05): O.append(tube('gl',[(-W/2+.012-(bul+.010)*cos(a)**.8,(T/2+.002)*sin(a),b+dz) for a in [(-.48+.96*k/20)*pi for k in range(21)]],.0035,g,4))
    if jap: # four holes and one thread, round the back and over the head
        th=plain('th',B['stitch'],.6); s=W/2; x=s-.13; y=-T/2-.004
        for z in(.10,.72,1.38,2.0):
            O.append(tube('st',[(x,y,z),(s*.99,y,z),(s+.008,y+.02,z),(s+.008,T/2,z)],.0085,th))
        O.append(tube('st',[(x,y,.02),(x,y,.7),(x,y,1.4),(x,y,H-.02)],.0085,th)); 
        for z,e in((H+.006,1),(-.0,-1)): O.append(tube('st',[(x,y,z-.1*e),(x,y,z),(x,y+.03,z),(x,T/2,z)],.0085,th))
    if 'lash' in B: # a bamboo pole tied to the boards
        bm=wood('bam','#8a6a34','#d8b873',1.4,.38,'z',.35); X=-W/2-.02
        prof=[(.0,-.06),(.085,-.06)]+[p for k in range(5) for p in((.082,-.03+k*.45),(.076,.10+k*.45),(.076,.34+k*.45),(.088,.40+k*.45),(.078,.415+k*.45))]+[(.085,H+.10),(.0,H+.10)]
        O.append(lathe('pole',prof,bm,48,loc=(X,-T/2-.05,0))); rp=M('rope'); s=rp.sep(rp.co()); rp.p(col=rp.ramp(rp.noise(rp.co((9,9,9)),6,4),[(.35,'#6d4e2a'),(.65,'#c19a62')]),rough=.9,nor=rp.bump(rp.noise(rp.co((60,60,60)),1,3),.6,.01)); rp=rp.m
        for z in(.34,H/2,H-.34):
            for k in range(4):
                zz=z+(k-1.5)*.034; O.append(tube('rp',[(X+.24*cos(a)*(1 if cos(a)>0 else .44),-T/2-.05+(.115 if sin(a)<0 else .16)*sin(a)+.0,zz+.006*sin(2*a)) for a in [2*pi*q/24 for q in range(25)]],.016,rp,6))
            O.append(tube('kn',[(X+.02,-T/2-.17,z+.07),(X+.05,-T/2-.18,z-.02),(X+.02,-T/2-.18,z-.17),(X+.05,-T/2-.15,z-.27)],.014,rp,6)); O.append(tube('kn',[(X-.02,-T/2-.17,z+.05),(X-.04,-T/2-.18,z-.05),(X-.03,-T/2-.17,z-.20)],.014,rp,6))
    if 'thong' in B:
        tg=plain('tg',B['thong'],.55,sheen=.1); y=-T/2-.004
        for k in range(6): z=.18+k*(H-.36)/5; O.append(tube('tg',[(-W/2+.24,y+.01,z),(-W/2+.22,y-.012,z),(-W/2+.06,y-.014,z+.04),(-W/2-.05,y+.05,z+.05),(-W/2-.09,0,z+.05)],.017,tg)); O.append(ball((-W/2+.235,y-.002,z),.020,plain('hole','#1c0f09',.9),3))
    if 'corners' in B:
        br=brass('cn',B['corners'],.24,True,.7); L=.27
        for sx,sz in((1,1),(1,-1),(-1,1),(-1,-1)):
            if sx<0 and w=='alchemist': continue
            x0,z0=(W/2+.007)*sx,(H/2+.007)*sz; V=[]; P=[(0,0),(L,0),(L*.62,.05),(L*.42,L*.42),(.05,L*.62),(0,L)]
            for y in(-T/2-.010,-T/2+.0): V+=[(x0-p*sx,y,H/2+z0-q*sz) for p,q in P]
            n=len(P); F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(k,(k+1)%n,(k+1)%n+n,k+n) for k in range(n)]; c=fixn(obj('cr',V,F,br,False)); mb=c.modifiers.new('b','BEVEL'); mb.width=.005; mb.segments=2; O.append(c)
            O.append(box('cs',(.012,BD+.012,L),((W/2+.004)*sx,-(T-BD)/2,H/2+z0-L/2*sz),br,.003)); O.append(box('ct',(L,BD+.012,.012),(x0-L/2*sx,-(T-BD)/2,H/2+(H/2+.004)*sz),br,.003))
            O.append(ball((x0-.085*sx,-T/2-.012,H/2+z0-.085*sz),.020,br,4))
    if B.get('clasp'):
        br=brass('cl',B['corners'],.24,True,.7); lt=back
        for z in(H*.30,H*.70):
            O.append(box('strap',(.30,.020,.13),(W/2-.10,-T/2-.010,z),lt,.008)); O.append(box('st2',(.022,T+.03,.13),(W/2+.045,0,z),lt,.008))
            O.append(box('pl',(.13,.030,.17),(W/2-.22,-T/2-.016,z),br,.010)); O.append(ball((W/2-.22,-T/2-.034,z),.030,br,4)); O.append(ball((W/2-.10,-T/2-.020,z),.014,br,3))
    if B.get('ribbon'):
        m=M('rb'); s=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); m.p(col=B['ribbon'],rough=.55,sheen=.15,nor=m.bump(m.math('SINE',m.math('MULTIPLY',s[1],900)),.15,.002))
        P=spline_([(.46,.02,.10),(.46,-.10,.03),(.47,-.22,.012),(.50,-.36,.02),(.55,-.50,.045),(.63,-.60,.012)],8)
        def fr_(u,v): k=v*(len(P)-1); i=min(len(P)-2,int(k)); a=Vector(P[i]).lerp(Vector(P[i+1]),k-i); dd=(Vector(P[i+1])-Vector(P[i])).normalized(); sd=Vector((-dd.y,dd.x,0)); sd=sd.normalized() if sd.length>1e-4 else Vector((1,0,0)); q=a+sd*(u-.5)*.085; return (q.x,q.y-.10*max(0,v-.93)/.07*(1-abs(2*u-1))*-1,q.z)
        r=uvmesh('ribbon',fr_,8,60,m.m); k=r.modifiers.new('t','SOLIDIFY'); k.thickness=.004; O.append(r)
    par=link(bpy.data.objects.new('book',None))
    for o in O: o.parent=par
    a=-.40 if jap else .40; par.rotation_euler=(0,0,a); par.location=(.05,.0,0)
    fr.data.update(); light(dict(w='all',gl='book'),H,.5,None)
    sd=1 if a>0 else -1 # what the leaf and the leather show: a soft window low in front of them, uneven, so the gold is not one flat yellow
    m=M('win'); s=m.sep(m.co()); g=m.ramp(m.noise(m.co((.9,.9,.9),loc=(2,1,0)),1.2,3,.55),[(.30,.10),(.52,1),(.70,.38)]); e=m.n('ShaderNodeEmission',i={0:'#ffeacb',1:m.math('MULTIPLY',g,B.get('win',2.6))}); m.t.links.new(e.outputs[0],m.out.inputs['Surface'])
    st=plane('card',4.6,4.2,(2.9*sd,-2.7,.15),m.m,(pi/2,0,.82*sd)); st.visible_camera=st.visible_diffuse=st.visible_shadow=st.visible_transmission=False
    area((1.5*sd,-4.4,3.0),(0,0,1.0),1.4,B.get('fill',95),'#fff0dd',1.8)
def spline_(P,n):
    out=[]; m=len(P)
    for i in range(m-1):
        p0=Vector(P[max(0,i-1)]);p1=Vector(P[i]);p2=Vector(P[i+1]);p3=Vector(P[min(m-1,i+2)])
        for k in range(n): t=k/n; out.append(tuple(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)))
    out.append(P[-1]); return out
DR.build=build
if __name__=='__main__':
    os.makedirs('se',exist_ok=True); w=int(sys.argv[1]); sm=int(sys.argv[2])
    for i in sys.argv[3:] or list(BK): shoot(dict(id=i,w=i,gl='book',ice='none',g='none',m='build'),f'se/book-{i}.png',w,sm)
