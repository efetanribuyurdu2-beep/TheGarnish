from room import *
from s_anatolia import cini
F=(1.0,.95)
def bamboo(p,q,r,mat,k=1.35,seed=0):
    """a pole of bamboo between two points, with its rings"""
    p,q=Vector(p),Vector(q); L=(q-p).length; n=max(2,int(L/k)); prof=[]
    for i in range(n+1):
        z=L*i/n
        if i: prof+=[(r*.985,z-.10),(r*1.10,z-.03),(r*.92,z)]
        if i<n: prof+=[(r*1.06,z+.03),(r*.97,z+.12),(r*.955,z+L/n*.5)]
    o=lathe('bam',prof,mat,40); o.matrix_world=Matrix.Translation(p)@(q-p).to_track_quat('Z','Y').to_matrix().to_4x4(); return o
def bmat(c0='#7a4e20',c1='#d29a4c'):
    m=M('bam'); v=m.co(scale=(5,5,.35)); n=m.noise(v,2,7,.7); m.p(col=m.mix(n,c0,c1),rough=.38,coat=.3,coatr=.2,nor=m.bump(m.noise(m.co(scale=(22,22,.5)),1,4),.25,.01)); return m.m
def tikigod(p,s,mat,rot=0):
    """carved from one trunk: heavy brows, round eyes, a mouth full of teeth, a crown of cuts"""
    def f(u,v):
        a=(u-.5)*2*pi; z=v*4.6; r=.72+.10*sin(z*1.4+.6)
        def b(x,w): return exp(-(x/w)**2)
        fr=exp(-(a/1.25)**6)
        brow=.20*b(z-3.05-.22*abs(a),.16)*exp(-(a/1.05)**4); nose=.30*exp(-(a/(.16+.13*max(0,2.95-z)))**4)*(1 if 1.95<z<3.0 else b(z-(1.95 if z<2 else 3.0),.10)); 
        ey=sum(.15*b(math.hypot((abs(a)-.56)*.85,z-2.58)-.24,.05)+.10*b(math.hypot((abs(a)-.56)*.85,z-2.58),.10)-.12*b(math.hypot((abs(a)-.56)*.85,z-2.58)-.12,.07) for _ in (0,))
        mo=math.hypot(a/1.0,(z-1.25)/.48); lip=.17*b(mo-1.0,.13); inn=-.20 if mo<.88 else 0; th=.17*(1 if (abs(math.fmod(abs(a)+.0,.30)-.15)<.115 and .10<abs(z-1.25)<.36) else 0) if mo<.86 else 0
        cr=.10*(1 if math.fmod(abs(a)*3.2,1)<.55 else 0) if z>3.62 and z<4.4 else 0; bd=.09*(1 if math.fmod(abs(a)*2.6+z*1.3,1)<.5 else 0) if z<.55 else 0
        r+=fr*(brow+nose+ey+lip+inn+th)+cr+bd; r*=1-.0*z
        return (r*sin(a),-r*cos(a),z)
    o=uvmesh('god',f,520,520,mat); o.matrix_world=Matrix.Translation(p)@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4); t=lathe('godtop',[(0,4.6),(.80,4.6),(.78,4.5)],mat,60); t.matrix_world=o.matrix_world; return o
def torch(p,h,s=1.,pw=300):
    b=bmat('#5a3a1a','#a87a3c'); p=Vector(p); bamboo(p,p+Vector((0,0,h)),.10*s,b,1.1); lathe('cup',spline([(.10,h-.1),(.22,h+.05),(.30,h+.5),(.26,h+.52),(.1,h+.2)],5),ph.tex('hessian_230',.6,'1k',tint='#8a6a3c'),40,loc=tuple(p)); 
    for q,(dx,dz) in enumerate(((0,0),(.07,-.06),(-.08,-.08))): flame((p.x+dx*s,p.y+dx,p.z+h+.42+dz),(1.05-.25*q)*s,pw if q==0 else 1,8)
def hibiscus(T_,r=.55,seed=0,col=('#5a0418','#c8123c','#f2485a','#ff9a86')):
    """a hibiscus in full bloom, facing +z of T_: five broad petals laid over one another like a fan, thin, veined and
    ruffled at the edge, a dark throat, and the long column with its pollen and five red pads"""
    rnd=random.Random(seed); m=M('hibi'); q=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); n=m.noise(m.co(),7,5,.6)
    u=m.math('ADD',q[0],m.math('MULTIPLY',m.math('SUBTRACT',n,.5),.05))
    def veins(k,w): return m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',m.math('MULTIPLY',u,k)),.5)),[(0,1),(w,0)])
    fade=m.ramp(q[1],[(.15,1),(.95,.12)]); ve=m.math('MULTIPLY',m.math('ADD',veins(9,.10),m.math('MULTIPLY',veins(27,.16),.4),clamp=True),fade)
    v=m.math('SUBTRACT',m.math('ADD',q[1],m.math('MULTIPLY',m.math('SUBTRACT',n,.5),.10)),m.math('MULTIPLY',ve,.14)); base=m.ramp(v,[(.10,col[0]),(.30,col[1]),(.62,col[2]),(1,col[3])])
    m.p(col=m.mix(m.math('MULTIPLY',ve,.35),base,col[1]),rough=.55,nor=m.bump(m.math('ADD',m.math('MULTIPLY',ve,-1),m.math('MULTIPLY',m.noise(m.co(),40,4),.35)),.5,.010),coat=.08)
    tr=m.n('ShaderNodeBsdfTranslucent',i={0:base}); mx=m.n('ShaderNodeMixShader',i={0:.42,1:m.b.outputs[0],2:tr.outputs[0]}); m.t.links.new(mx.outputs[0],m.out.inputs['Surface'])
    W=[(0,.13),(.12,.17),(.28,.42),(.45,.72),(.62,.93),(.78,1),(.9,.93),(1,.70)]
    def wd(t):
        for (a,x),(b,y) in zip(W,W[1:]):
            if t<=b: k=(t-a)/(b-a); k=k*k*(3-2*k); return x+(y-x)*k
        return W[-1][1]
    for k in range(5):
        a,b,c=rnd.uniform(0,6),rnd.uniform(0,6),rnd.uniform(.92,1.06)
        def fn(u,v):
            x=u*2-1; e=max(abs(x)**3*min(1,v*1.4),v**4); y=r*c*v*(1-.20*abs(x)**2.3*v)+r*.018*v**5*sin(21*x+a); w=r*.66*wd(v)*x
            z=r*(.44*v**.9-.40*v**2.6)+r*.10*x*x*v*(1-v)+r*.085*x*v+r*e*(.050*sin(7.5*x+a+3*v)+.026*sin(15*x+b))
            return (w,y,z)
        o=uvmesh('hp',fn,56,48,m.m); o.matrix_world=T_@Matrix.Rotation(k*2*pi/5+.3,4,'Z')@Matrix.Rotation(rnd.uniform(-.06,.06),4,'X')
    pi_=plain('hpi','#e8506a',.45); po=plain('hpo','#ffc62e',.7); pad=plain('hpd','#c4102e',.4)
    P=[(.09*r*t*t,.24*r*t*t,1.12*r*t) for t in (i/24 for i in range(25))]; q=tube('col',P,.034*r,pi_,res=8); q.matrix_world=T_
    for i in range(64):
        t=.45+.47*i/63; j=int(t*(len(P)-1)); A,B=Vector(P[j]),Vector(P[min(j+1,len(P)-1)]); f=t*(len(P)-1)-j; c0=A.lerp(B,f); g=i*2.39996; d=Vector((cos(g),sin(g)*.95,.45)); L=r*rnd.uniform(.07,.115)
        q=tube('fil',[tuple(c0),tuple(c0+d*L)],.0055*r,pi_,res=4); q.matrix_world=T_; bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=6,radius=r*rnd.uniform(.019,.027)); o=bpy.context.object; o.data.materials.append(po); o.matrix_world=T_@Matrix.Translation(c0+d*L)
    E=Vector(P[-1])
    for i in range(5):
        g=i*2*pi/5; d=Vector((cos(g)*.8,sin(g)*.6+.25,.8)); q=tube('sty',[tuple(E),tuple(E+d*r*.10)],.010*r,pi_,res=6); q.matrix_world=T_; bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=r*.036); o=bpy.context.object; o.data.materials.append(pad); o.matrix_world=T_@Matrix.Translation(E+d*r*.115)
def build(ph_):
    world('#2a2a44',.5); bb=bmat(); rnd=random.Random(4)
    box('bar',(40,8.8,.6),(0,.4,-.3),ph.tex('old_planks_02',7,'2k',tint='#a8703c',gain=.75,rough=.6,coat=.55,coatr=.10,rot=(0,0,pi/2)),.09)
    with outside(pick(.46,.40)):
        sk=M('sky'); s=sk.sep(sk.co()); n=sk.noise(sk.co(scale=(.22,2.6,1)),.032,9,.62,.6); g=sk.math('ADD',sk.math('DIVIDE',s[1],250),sk.math('MULTIPLY',sk.math('SUBTRACT',n,.5),.24)); sk.p(col='#000000',em=sk.ramp(g,[(0,'#ff9a3c'),(.05,'#ff6f3c'),(.13,'#e2406a'),(.27,'#7a3a94'),(.55,'#2c3a86')]),ems=1.25); plane('sky',1600,600,(0,520,0),sk.m,(pi/2,0,0))
        sx=pick(-22,-28); lathe('sun',[(0,-.1),(13,-.1),(13,.1),(0,.1)],emit('sun','#ffd070',9),96,loc=(sx,500,8)).rotation_euler=(pi/2,0,0)
        wt=M('water'); v=wt.co(scale=(1,.28,1)); wt.p(col='#0a3038',rough=.08,ior=1.33,nor=wt.bump(wt.math('ADD',wt.noise(v,.35,6,.62),wt.math('MULTIPLY',wt.noise(v,1.8,3),.3)),.6,.7)); plane('sea',1600,500,(0,262,-9),wt.m)
        ld=M('land').p(col='#1b1224',rough=1,em='#6a2c4a',ems=.10).m
        for x0,w,h,y,sd in ((pick(8,40),150,34,420,2.2),(pick(-150,-190),110,17,440,5.0)):
            V_=[];n=160
            for i in range(n+1): t=i/n; z=h*sin(pi*t)**.8*(1+.35*noise.noise(Vector((t*5,sd,0)))+.10*noise.noise(Vector((t*24,sd,1)))); V_+=[(x0+w*t,y,-9),(x0+w*t,y,-9+z)]
            obj('isle',V_,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],ld)
        pf=leafmat('palm','#120f14','#2a2a1c','#7a5a22',.5,3,.2)
        def palm(x,y,h,L,seed,bend):
            r=random.Random(seed); P=[(x+bend*(t/8)**2,y,-9+h*t/8) for t in range(9)]; tube('trunk',P,.42,plain('tk','#1a1014',1),taper=lambda t:1.2-.5*t)
            for a in range(13): t=a*2*pi/13+r.random()*.4; frond(P[-1],(cos(t),sin(t),.75),L*r.uniform(.85,1.1),pf,n=26,lw=.4,droop=1.7,ll=.32,seed=seed*10+a)
        palm(pick(11,31),70,22,9.5,3,pick(-5,-7)); palm(pick(17,39),78,18,8.5,4,-3); palm(pick(-15,-38),84,16,8,6,5)
    # the hut: thatch over our heads, bamboo at the corners, floats in their nets
    Y=8.5; zt=at(.5,pick(.105,.13),Y).z; zb=at(.5,pick(.56,.56),Y).z; xl,xr=at(0,.4,Y).x,at(1,.4,Y).x
    st=M('straw'); q=st.sep(st.n('ShaderNodeTexCoord').outputs['UV']); st.p(col=st.mix(st.noise(st.co(),3,4),'#6a4420','#d0964a'),rough=.8); V_=[];Fc=[]
    for lay in range(3):
        for i in range(1500):
            x=rnd.uniform(xl-1,xr+1); L=rnd.uniform(1.3,2.5); y=Y-.2-lay*.5+rnd.uniform(-.2,.2); z=zt+1.6+lay*.35+rnd.uniform(-.12,.12); dx=rnd.gauss(0,.14); w=.022; bq=len(V_); V_+=[(x-w,y,z),(x+w,y,z),(x+dx*L+w*.4,y-.25*L*.3,z-L),(x+dx*L-w*.4,y-.25*L*.3,z-L)]; Fc.append((bq,bq+1,bq+2,bq+3))
    obj('thatch',V_,Fc,st.m,smooth=False); bamboo((xl-2,Y-.7,zt+1.5),(xr+2,Y-.7,zt+1.4),.24,bb,1.7)
    px=[at(k,.4,Y).x for k in pick((.045,1.02),(.455,.985))]
    for x in px: bamboo((x,Y,zb-2),(x,Y,zt+3),.25,bb,1.5); bamboo((x+.42,Y+.1,zb-2),(x+.40,Y+.1,zt+3),.17,bb,1.3)
    rope=ph.tex('hessian_230',.5,'1k',tint='#c8a068')
    for x in px:
        for k in range(5): tube('rp',[(x+.2+.52*cos(t*.52),Y+.05+.42*sin(t*.52),zt+.55+k*.11) for t in range(13)],.055,rope,cyclic=True)
    bamboo((xl-2,Y,zb+.25),(xr+2,Y,zb+.25),.20,bb,1.6)
    fl=[(.20,.215,.62,'#0f9a6a'),(.52,.15,.50,'#e0700c'),(.80,.235,.60,'#0f5fc0')] if ph_ else [(.545,.19,.52,'#0f9a6a'),(.70,.235,.44,'#e0700c'),(.90,.18,.56,'#0f5fc0'),(.10,.20,.52,'#e0700c'),(.30,.15,.42,'#0f9a6a')]
    for u,v,r,c in fl:
        p=at(u,v,Y-1.6); gm=M('float'); lw=gm.n('ShaderNodeLayerWeight',i={'Blend':.35}).outputs['Facing']; gm.p(col=c,rough=.08,coat=1,coatr=.03,em=c,ems=gm.math('SUBTRACT',1.05,gm.math('MULTIPLY',lw,.8))); lathe('fb',spline([(0,-r),(r*.7,-r*.7),(r,0),(r*.7,r*.7),(0,r)],10),gm.m,72,loc=tuple(p)); point(tuple(p),60*r,c,r).visible_glossy=False
        for a in range(8): t=a*pi/4; tube('net',[(p.x+1.03*r*sin(e)*cos(t+.35*sin(e*2)),p.y+1.03*r*sin(e)*sin(t+.35*sin(e*2)),p.z-1.03*r*cos(e)) for e in [pi*i/14 for i in range(15)]],.022,rope,res=3)
        for e in (1.0,1.57,2.14): tube('net',[(p.x+1.035*r*sin(e)*cos(t*.3),p.y+1.035*r*sin(e)*sin(t*.3),p.z-1.035*r*cos(e)) for t in range(21)],.022,rope,res=3,cyclic=True)
        tube('hang',[(p.x,p.y,p.z+r),(p.x,p.y,p.z+8)],.028,rope,res=3)
    # on the bar: the carved one, the ukulele, a shell, orchids, a torch
    gw=ph.tex('dark_wooden_planks',2.2,'1k',tint='#a8683a',gain=.8,rough=.6,coat=.35,coatr=.2)
    if ph_: tikigod((1.62,3.9,0),.56,gw,-.35); torch((-2.1,4.3,-1.6),4.0,1.0,260); stand('lambis_shell',-1.35,3.3,w=.9,rot=.6)
    else: tikigod((3.30,4.0,0),.74,gw,-.42); torch((-4.75,4.4,-1.6),4.3,1.1,420); stand('lambis_shell',2.35,3.5,w=.95,rot=.5); stand('Ukulele_01',-3.55,4.3,h=2.9,rot=.35,tilt=(-.18,.10)) 
    bl=leafmat('big','#0f3a18','#2f7a2c','#9ac84a',.3,11,.35)
    L=[((-2.7,1.8,5.1),(.4,-1.9,-1.15),2.6,1.25),((2.75,1.6,5.0),(.5,1.9,1.0),2.4,1.1)] if ph_ else [((5.6,2.4,4.6),(.4,1.9,1.05),2.9,1.35),((5.5,2.0,3.2),(.2,2.3,.8),2.4,1.1),((-6.6,2.2,4.9),(.4,-1.9,-1.1),3.0,1.4),((-6.7,2.4,3.5),(.2,-2.2,-.8),2.4,1.1)]
    for loc,rot,l,wd in L: leaf(l,wd,bl,loc,rot,bend=.7,fold=.22,wave=.03)
    for x,y in (((-.98,2.6),) if ph_ else ((-2.35,3.2),(1.75,2.9))):
        hibiscus(Matrix.Translation((x,y,.37))@Euler((1.02,0,.25 if x<0 else -.3)).to_matrix().to_4x4(),.48,seed=int(abs(x)*10))
        leaf(.7,.36,bl,(x+.2,y+.15,.05),(-.05,.2,-1.0),bend=.4); leaf(.65,.34,bl,(x-.25,y+.1,.05),(-.05,-.2,1.2),bend=.4)
    area((at(.3,.4,20).x,24,5),(0,0,.3),6,1500,'#ff8a4a',4).visible_glossy=False; area((pick(.4,1.6),.6,3.6),(pick(1.6,3.3),3.9,1.6),1.2,190,'#ffbe80'); area((3.4,1.0,4.6),(1.5,3.5,1.0),1.2,110,'#ffb870'); area((-3.5,.5,4.2),(-1.5,3,.8),1.2,90,'#ffa860'); area((0,-4.5,6),(0,1,0),3,44,'#ffd8b0')
    return dict(exposure=.15)
