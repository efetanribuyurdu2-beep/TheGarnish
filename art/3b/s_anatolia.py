from props import *
def plaster(col,dark,sc=1,b=.5):
    m=M('plaster'); v=m.co(); n=m.noise(v,.5*sc,8,.6,.4); f=m.noise(v,5*sc,8,.65); m.p(col=m.mix(m.ramp(n,[(.35,0),(.65,1)]),dark,col),rough=.85,nor=m.bump(m.math('ADD',m.math('MULTIPLY',n,1.6),m.math('MULTIPLY',f,.5)),b,.08)); return m.m
def copper():
    m=M('copper'); v=m.co(scale=(1,1,1)); vo=m.vor(v,8.5,'SMOOTH_F1'); n=m.noise(v,2,6)
    m.p(col=m.mix(m.ramp(n,[(.5,0),(.72,.6)]),'#d9743f','#4c2a1c'),metal=1,rough=m.math('ADD',.17,m.math('MULTIPLY',n,.16)),nor=m.bump(vo,.9,.05)); return m.m
def cini():
    # a real 16-fold rosette in cobalt on white slip, under one thick clear glaze
    m=M('cini'); s=m.sep(m.co()); r=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',s[0],s[0]),m.math('MULTIPLY',s[1],s[1]))); a=m.math('ARCTAN2',s[1],s[0])
    def pet(n,r0,r1,wd,ph=0):
        u=m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',m.math('ADD',m.math('MULTIPLY',a,n/(2*pi)),ph)),.5)); t=m.math('DIVIDE',m.math('SUBTRACT',r,r0),r1-r0,clamp=True); w=m.math('MULTIPLY',m.math('SINE',m.math('MULTIPLY',m.math('POWER',t,.7),pi)),wd); return m.ramp(m.math('SUBTRACT',w,u),[(.0,0),(.02,1)])
    def ring(c,w): return m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',r,c)),[(w*.6,1),(w,0)])
    f=m.math('MAXIMUM',pet(16,.62,1.12,.36),pet(16,.1,.5,.4,.5)); inn=m.math('MAXIMUM',pet(16,.7,1.02,.17),pet(16,.2,.42,.18,.5)); f=m.math('SUBTRACT',f,inn,clamp=True)
    f=m.math('MAXIMUM',f,m.math('MAXIMUM',ring(1.2,.022),m.math('MAXIMUM',ring(.56,.02),ring(1.27,.045)))); f=m.math('MAXIMUM',f,pet(32,1.12,1.2,.3))
    n=m.noise(m.co(),3,5); m.p(col=m.mix(f,m.mix(n,'#e9e6da','#d6dbd6'),m.mix(n,'#0c2a7a','#16409f')),rough=.3,coat=1,coatr=.035,nor=m.bump(n,.12,.05)); return m.m
def linen(col,dk):
    m=M('linen'); v=m.co(scale=(1,1,.0)); s=m.sep(v); k=170
    wx=m.math('SINE',m.math('MULTIPLY',m.math('ADD',s[0],m.math('MULTIPLY',m.noise(v,4,3),.01)),k*2)); wy=m.math('SINE',m.math('MULTIPLY',m.math('ADD',s[1],m.math('MULTIPLY',m.noise(v,5,3),.01)),k*2)); w=m.math('MULTIPLY',wx,wy)
    slub=m.noise(m.co(scale=(.6,14,1)),6,4); m.p(col=m.mix(m.ramp(slub,[(.3,0),(.7,1)]),dk,col),rough=.9,sheen=.4,nor=m.bump(m.math('ADD',w,m.math('MULTIPLY',slub,1.5)),.35,.006)); return m.m
def pomegranate(loc,r=.42,rot=(0,0,0)):
    m=M('nar'); v=m.co(); n=m.noise(v,1.6,6,.6); m.p(col=m.ramp(n,[(.3,'#5a0a12'),(.55,'#9d1d1c'),(.8,'#c9632d')]),rough=.33,coat=.4,coatr=.15,nor=m.bump(m.noise(v,9,5),.12,.02))
    ob=lathe('nar',spline([(0,-r*.95),(r*.55,-r*.86),(r,-r*.1),(r*.8,r*.62),(r*.34,r*.92),(r*.2,r*1.06),(r*.24,r*1.3),(r*.31,r*1.45),(r*.27,r*1.44),(r*.17,r*1.2),(0,r*1.1)],8),m.m,96,loc=loc,mod=lambda rr,z,a:rr*(1+.018*sin(6*a)*(1 if z<r*1.05 else 0)+(.16*sin(6*a) if z>r*1.3 else 0))); ob.rotation_euler=rot
def arils(c,n=16,spread=.5,seed=2):
    m=M('aril').p(col='#c20d22',trans=.6,rough=.06,ior=1.38,sss=.4,sssr=(1,.1,.1),ssss=.05).m; rnd=random.Random(seed)
    for k in range(n):
        o=lathe('ar',spline([(0,-.06),(.034,-.03),(.044,.012),(.024,.05),(0,.06)],5),m,20,loc=(c[0]+rnd.gauss(0,spread),c[1]+rnd.gauss(0,spread*.55),c[2]+.04)); o.rotation_euler=(rnd.uniform(1.2,1.9),0,rnd.uniform(0,6))
def build(view):
    ph=view=='phone'; world('#16233f',.35)
    box('table',(40,8,.5),(0,1.2,-.27),wood('walnut','#2a150b','#6b4023',.7,.5,'x',.1,.3),.05)
    cloth('runner',2.15 if ph else 2.6,9,(0,.9,.004),linen('#d8ccb4','#b3a488'),lambda x,y:.012+.012*noise.noise(Vector((x*1.4,y*1.1,2)))+.03*max(0,noise.noise(Vector((x*.7,y*.8,5)))),200,260)
    # lime wall with an arched window to the blue hour
    pl=plaster('#c9c2b2','#9aa0a6',.8,.5); Y=8.5; ax,aw,az=(1.7 if ph else 1.9),1.55,4.0
    V=[];F=[];N=48; arc=[(ax+aw*cos(pi-pi*i/N),az+aw*sin(pi-pi*i/N)) for i in range(N+1)]; inner=[(ax-aw,1.7)]+arc+[(ax+aw,1.7)]
    def outer(p):
        dx,dz=p[0]-ax,p[1]-az
        return None
    k=len(inner)
    def ring(sc,y): return [(ax+(x-ax)*sc,y,az+(z-az)*sc) for x,z in inner]
    A=ring(1,Y);B=ring(14,Y);C=ring(1,Y+1.1); V=A+B+C
    for i in range(k-1): F+= [(i,i+1,k+i+1,k+i),(i,2*k+i,2*k+i+1,i+1)]
    F+=[(0,k,2*k-1,k-1),(0,k-1,3*k-1,2*k)]
    obj('wall',V,F,pl,smooth=False)
    sky=M('sky'); s=sky.sep(sky.co()); sky.p(col='#000000',em=sky.ramp(sky.math('ADD',sky.math('DIVIDE',s[1],14),.42),[(.05,'#e39a63'),(.2,'#a9788a'),(.36,'#3d5694'),(.75,'#10245c')]),ems=1.3); plane('sky',40,14,(0,Y+14,0),sky.m,(pi/2,0,0)); bpy.data.objects['sky'].location=(4,Y+14,5)
    # shelf niche ceramics, far
    # copper ewer behind left
    cx,cy=(-1.75,2.6) if ph else (-1.75,3.0); cu=copper()
    lathe('ewer',spline([(0,0),(.5,0,1),(.52,.06),(.4,.16),(.62,.5),(.78,.95),(.66,1.45),(.34,1.9),(.26,2.3),(.33,2.62),(.42,2.72,1),(.4,2.72),(.28,2.6),(.2,2.3),(.2,2.0)],8),cu,96,loc=(cx,cy,0))
    tube('hn',[(cx-.33,cy,2.5),(cx-.75,cy,2.75),(cx-1.2,cy,2.2),(cx-1.1,cy,1.4),(cx-.72,cy,1.15)],.06,cu); tube('spout',[(cx+.55,cy,1.1),(cx+.95,cy,1.35),(cx+1.05,cy,1.9),(cx+1.35,cy,2.35)],.1,cu,taper=lambda t:1.35-.75*t)
    # one glazed dish, tilted towards us on a stand of nothing: it leans on the wall side
    dish=spline([(0,.03),(.6,.03),(.98,.1),(1.32,.22),(1.34,.235),(1.3,.245),(.95,.14),(.55,.075),(0,.07)],8)
    px,py=(1.3,2.5) if ph else (1.75,3.3)
    ds=lathe('dish',dish,cini(),160,loc=(px,py,1.32)); ds.rotation_euler=(1.33,0,-.12); box('ds',(.9,.5,.1),(px,py+.1,.03),wood('st','#1a0c06','#3a2010'),.02); pomegranate((px+.1,py-1.15,.40) if ph else (px-.15,py-1.9,.40),.42,(.2,.28,0)); arils((px-1.0,py-2.2,.02),6,.13,5)
    # tonight: Kına Gecesi in a small waisted glass, foam and sumac, on a hammered copper saucer
    lathe('saucer',spline([(0,.03),(.3,.03),(.52,.07),(.6,.105),(.605,.115),(.59,.118),(.5,.09),(.29,.055),(0,.055)],8),cu,128,loc=(0,0,0))
    sc=1.35; o=dict(o=[(r*sc,z*sc) for r,z in G.istikan['o']],i=[(r*sc,z*sc) for r,z in G.istikan['i']],level=1.06)
    vessel(o,glass('thin'),liquid('kina','#d8061f',4.6,.1,'#ff3a52'),(0,0,.06))
    fo=M('foam'); v=fo.co(); fo.p(col=fo.mix(fo.ramp(fo.noise(v,16,6,.7),[(.56,0),(.64,1)]),'#f3d9d3','#7a1420'),rough=.7,sss=.6,sssr=(1,.6,.5),ssss=.06,nor=fo.bump(fo.vor(v,60),.3,.006))
    rr=.34; pour(spline(o['i'],8),1.19,fo.m,(0,0,.06),men=.012,bottom=1.085,name='foam')
    arils((.75,-.35,0),5,.12,9); card((0,.5,.72),.62,.95,.75,'#ff9d80')
    # light: evening window from the right, an oil lamp from the left
    area((5.5,3.0,4.2),(0,0,.8),1.4,300,'#ffa765',1.4); area((ax,Y+.8,4),(0,0,1),2.4,260,'#7fa4ff',3); spot((1.2,4.6,3),(0,0,.8),420,'#ffd0a0',18,.5,.3)
    area((-3.5,-2,3),(0,0,.8),1.2,70,'#ffb27c'); area((0,-5,7),(0,1,0),4,55,'#cfd6ff')
    if ph: camera((0,-8.2,2.3),(0,0,.94),60,.34,focus=(0,-.2,1.0))
    else: camera((-1.5,-8.4,2.7),(-1.05,.2,1.05),58,.32,focus=(0,-.1,1.0))
    return dict(exposure=0)
