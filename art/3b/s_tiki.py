from props import *
def build(view):
    ph=view=='phone'; world('#2a2438',.35)
    box('bar',(40,8,.6),(0,-1.1,-.32),wood('teak','#2c170b','#7a4b27',.8,.55,'x',.15,.3,1.6),.09)
    # lagoon at last light
    sk=M('sky'); s=sk.sep(sk.co()); n=sk.noise(sk.co(scale=(.35,2.4,1)),.09,8,.6,.5); g=sk.math('ADD',sk.math('DIVIDE',s[1],90),sk.math('MULTIPLY',sk.math('SUBTRACT',n,.5),.16)); sk.p(col='#000000',em=sk.ramp(g,[(-.0,'#ff9a4e'),(.05,'#f0704a'),(.14,'#b4506a'),(.27,'#4a3a6e'),(.5,'#141c40')]),ems=1.1); plane('sky',400,200,(0,190,0),sk.m,(pi/2,0,0))
    sun=emit('sun','#ffb469',6); sx=-7 if ph else -9; lathe('sun',[(0,-.1),(3.4,-.1),(3.4,.1),(0,.1)],sun,64,loc=(sx,188,5.2)).rotation_euler=(pi/2,0,0)
    wt=M('water'); v=wt.co(scale=(1,.35,1)); wt.p(col='#0b2a2e',rough=.06,ior=1.33,nor=wt.bump(wt.math('ADD',wt.noise(v,1.1,5,.6),wt.math('MULTIPLY',wt.noise(v,4.5,3),.3)),.55,.35)); plane('sea',500,190,(0,99,-3.2),wt.m)
    land=plain('land','#0d1216',1)
    def hill(x0,w,h,y,seed): 
        n=80; V=[];F=[]
        for i in range(n+1):
            t=i/n; z=h*sin(pi*t)**.7*(1+.35*noise.noise(Vector((t*5,seed,0)))+.08*noise.noise(Vector((t*30,seed,1)))); V+=[(x0+w*t,y,-3.4),(x0+w*t,y,-3.2+z)]
        obj('hill',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],land)
    hill(2,60,11,170,2.2); hill(-70,46,6,175,5)
    pf=leafmat('palm','#0b1c10','#1c3b1c','#5b7a22',.45,3,.2)
    def palm(x,y,h,L,seed):
        r=random.Random(seed); P=[(x+.35*h*(t/6)**2*.35,y,-3.2+h*t/6) for t in range(7)]; tube('tr',P,.22,land,taper=lambda t:1.25-.5*t)
        for a in range(9): t=a*2*pi/9+r.random()*.4; frond(P[-1],(cos(t),sin(t),.75),L*r.uniform(.85,1.1),pf,n=20,lw=.22,droop=1.6,ll=.34,seed=seed*10+a)
    palm(3.4 if ph else 7.5,24,10.6,4.6,3); palm(5.0 if ph else 10.4,30,9.4,4.2,4)
    # leaves of the hut, close to us, moving out of frame
    bl=leafmat('big','#0f2a14','#2c5a22','#86a83a',.3,11,.3)
    if ph: L=[((-2.9,1.6,5.6),(.4,-1.9,-1.15),2.6,1.25),((-2.75,1.2,4.6),(.2,-2.3,-.75),2.2,1.05),((2.9,1.0,5.7),(.5,1.9,1.0),2.2,1.05)]
    else: L=[((4.7,1.4,4.6),(.4,1.9,1.05),2.8,1.35),((4.8,1.0,3.3),(.2,2.3,.8),2.3,1.1),((-7.2,1.4,5.0),(.4,-1.9,-1.1),3.0,1.4)]
    for loc,rot,l,wd in L: leaf(l,wd,bl,loc,rot,bend=.7,fold=.22,wave=.03)
    # woven coaster and Mai Tai: crushed ice above the rim line, mint, spent lime shell
    wv=M('weave'); s=wv.sep(wv.co()); r=wv.math('SQRT',wv.math('ADD',wv.math('MULTIPLY',s[0],s[0]),wv.math('MULTIPLY',s[1],s[1]))); a=wv.math('ARCTAN2',s[1],s[0]); h=wv.math('MULTIPLY',wv.math('SINE',wv.math('MULTIPLY',r,120)),wv.math('SINE',wv.math('ADD',wv.math('MULTIPLY',a,44),wv.math('MULTIPLY',wv.math('FLOOR',wv.math('MULTIPLY',r,19.1)),pi)))); wv.p(col=wv.mix(wv.ramp(h,[(.2,0),(.8,1)]),'#7a5a30','#c9a468'),rough=.8,nor=wv.bump(h,.7,.03)); lathe('mat',spline([(0,.045),(.66,.045),(.7,.02),(.68,0)],5),wv.m,128)
    s=1.22; o=dict(o=[(r*s,z*s*1.05) for r,z in G.rocks['o']],i=[(r*s,z*s*1.05) for r,z in G.rocks['i']],level=.92); Z=.045
    vessel(o,glass('rg'),liquid('mai','#dd7a18',2.0,.2,'#f3b567'),(0,0,Z)); im=ice_mat(.5,'crush'); rnd=random.Random(7); I=spline(o['i'],8)
    for q in range(190):
        z=rnd.uniform(.27,1.28); top=max(0,z-1.0); rr=(inner_r(I,min(z,1.1))-.075)*(1-top*1.5)*sqrt(rnd.random()); a=rnd.uniform(0,2*pi); shard(rnd.uniform(.055,.105),(rr*cos(a),rr*sin(a),Z+z),im,q)
    merge('sh',.013,im); card((0,.7,.6),.95,.85,.6,'#ffd59a')
    mt=leafmat('mint','#2a6b25','#67ad42','#bfe07a',.5,8,.25)
    def sprig(base,dirv,sc,seed):
        r=random.Random(seed); d=Vector(dirv).normalized(); tube('ms',[base,Vector(base)+d*.25*sc,Vector(base)+d*.5*sc],.014,plain('msg','#5b7a34'))
        for k in range(5):
            p=Vector(base)+d*(.10+.075*k)*sc
            for s2 in(0,1):
                a=k*pi/2+s2*pi+r.uniform(-.25,.25); e=.95-.17*k; v=(Vector((cos(a),sin(a),0))*e+d*(.35+.22*k)).normalized(); xa=v.cross(Vector((0,0,1))).normalized(); za=xa.cross(v); l=(.50-.06*k)*sc; o=leaf(l,l*.74,mt,bend=.7,fold=.35,serr=.5,wave=.09,peak=.4); o.matrix_world=Matrix.Translation(p)@Matrix((xa,v,za)).transposed().to_4x4()
    sprig((.2,.06,Z+1.14),(.25,-.1,1),1.1,3); sprig((.05,.14,Z+1.14),(-.12,.1,1),1.0,5); sprig((.3,.16,Z+1.12),(.6,.1,1),.85,6)
    lm=M('lz'); v=lm.co(); lm.p(col=lm.mix(lm.noise(v,3,5),'#3f7414','#8bb32c'),rough=.38,coat=.3,nor=lm.bump(lm.ramp(lm.vor(v,24),[(0,0),(.4,1)]),.3,.01)); sh=lathe('lsh',spline([(0,-.2),(.14,-.165),(.21,-.05),(.215,.02)],8)+[(.19,.025)]+spline([(.188,.02),(.17,-.05),(.11,-.13),(0,-.155)],8),lm.m,64,loc=(-.19,-.16,Z+1.27)); sh.rotation_euler=(.65,-.35,0)
    # torch
    tx,ty=(-1.28,3.6) if ph else (2.7,4.4); tube('tp',[(tx,ty,-3),(tx,ty,2.5)],.07,wood('bam','#5a3d1b','#a98044',1,.5,'z')); lathe('tb',spline([(0,2.3),(.1,2.32),(.26,2.62),(.29,2.9),(.24,2.95),(0,2.93)],6),wv.m,64,loc=(tx,ty,0)); flame((tx,ty,2.92),.8,260,9)
    area((-4.5,4.5,2.6),(0,0,.8),1.4,300,'#ff9f5a',1.6); area((3.2,1.5,2.6),(0,0,.8),.5,60,'#a9b4ff',2.6); area((1.5,-4,5),(0,0,1.1),2,60,'#ffd9ae'); area((0,-1.5,8),(0,1.5,4),3,90,'#8fa6d8')
    if ph: camera((0,-7.8,1.5),(0,0,.88),58,.5,focus=(0,-.4,1.0))
    else: camera((-1.4,-8.0,2.1),(-1.0,.1,1.22),52,.46,focus=(0,-.4,1.0))
    return dict(exposure=.1)
