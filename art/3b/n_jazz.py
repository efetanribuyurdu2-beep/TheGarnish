from room import *
F=(1.2,1.1)
def velvet(c='#5a0718',lo='#22020a',hi='#e0485c'):
    """silk velvet: dark where it faces you, alight where it turns away"""
    m=M('velvet'); n=m.noise(m.co(scale=(1,1,.2)),2,7,.65); lw=m.n('ShaderNodeLayerWeight',i={'Blend':.3}).outputs['Facing']; nap=m.noise(m.co(scale=(1,1,.35)),26,5,.7)
    m.p(col=m.mix(m.math('MULTIPLY',m.math('POWER',lw,2.4),m.math('ADD',.35,m.math('MULTIPLY',nap,.35))),m.mix(n,c,lo),hi),rough=.9,sheen=1,sheenr=.3,sheent='#ff7a86',nor=m.bump(nap,.12,.01)); return m.m
def folds(x0,x1,y,z0,z1,mat,deep=.62,wl=1.35,seed=0,gather=None,n=1100,nz=70):
    """heavy cloth on a rail: folds that wander, pinch at the top and open towards the floor"""
    r=random.Random(seed); P=[r.uniform(0,6) for _ in range(6)]
    def f(u,v):
        x=x0+(x1-x0)*u; z=z0+(z1-z0)*v
        if gather: g=gather(v); x=x0+(x-x0)*g
        q=(x0+(x1-x0)*u)/wl*2*pi; ph=q+1.1*sin(q*.21+P[0])+.5*sin(q*.47+P[1])+.10*sin(z*.35+P[2]); a=deep*(.72+.28*sin(q*.33+P[3]))*(1-.35*v)
        s=sin(ph); s=(abs(s)**.7)*(1 if s>0 else -1)
        return (x+.24*deep*sin(2*ph)+.05*sin(z*.6+ph),y+a*s*.62+.10*sin(ph*3.1+z*.22+P[4])*deep+.05*noise.noise(Vector((x*1.5,z*.5,seed))),z)
    return uvmesh('cur',f,n,nz,mat)
def gramophone(x,y,s,rot,b):
    old=set(bpy.data.objects); wd=ph.tex('rosewood_veneer1',2.4,'1k',tint='#c07a48',gain=1.7,rough=.5,coat=.8,coatr=.06); 
    box('gb',(2.0,2.0,.16),(0,0,.08),wd,.05); box('gb',(1.8,1.8,.62),(0,0,.46),wd,.05); box('gb',(2.0,2.0,.12),(0,0,.82),wd,.05); 
    for a in(-1,1): box('gl',(1.2,.02,.28),(0,a*.905,.46),b,.01)
    vy=M('vinyl'); q=vy.sep(vy.co()); r=vy.math('SQRT',vy.math('ADD',vy.math('MULTIPLY',q[0],q[0]),vy.math('MULTIPLY',q[1],q[1]))); vy.p(col=vy.ramp(r,[(.27,'#8a1420'),(.28,'#060506')],'CONSTANT'),rough=.22,coat=.4,coatr=.08,aniso=.8,nor=vy.bump(vy.math('SINE',vy.math('MULTIPLY',r,420)),.25,.003))
    lathe('plat',[(0,.88),(.86,.88),(.86,.93),(0,.93)],b,96); o=lathe('rec',[(0,.945),(.82,.945),(.82,.955),(0,.955)],vy.m,160)
    # the arm and the horn
    P=[(.05,.35,1.02),(.25,.62,1.1),(.3,.95,1.3),(.15,1.05,1.8),(-.1,.9,2.25)]; tube('arm',P,.085,b,taper=lambda t:.55+.9*t); lathe('sb',[(0,.96),(.16,.96),(.16,1.06),(0,1.08)],b,40,loc=(0,.32,0))
    hm=M('horn'); lw=hm.n('ShaderNodeLayerWeight',i={'Blend':.4}).outputs['Facing']; n=hm.noise(hm.co(),2.5,7); hm.p(col=hm.mix(n,'#e0ac56','#b57a2c'),metal=1,rough=hm.math('ADD',.13,hm.math('MULTIPLY',n,.14)),coat=.3,coatr=.05)
    prof=spline([(.12,0),(.17,.35),(.28,.75),(.5,1.15),(.86,1.45),(1.30,1.60),(1.46,1.62)],10); full=prof+[(max(0,r-.018),z+.012) for r,z in reversed(prof)]
    ho=lathe('horn',full,hm.m,198,mod=lambda r,z,a:r*(1+.075*min(1,max(0,(r-.3)/.9))*(abs(cos(a*4.5))**.55-.55))); ho.matrix_world=Matrix.Translation((-.12,.92,2.2))@Euler((radians(62),0,radians(-14))).to_matrix().to_4x4()@Matrix.Scale(1.02,4)
    tube('crk',[(1.0,.2,.45),(1.35,.2,.45),(1.35,.2,.2),(1.55,.2,.2)],.035,b); lathe('kn',[(0,-.1),(.07,-.1),(.08,.08),(0,.1)],wd,24,loc=(1.6,.2,.2)).rotation_euler=(0,pi/2,0)
    for q in bpy.data.objects:
        if q not in old: q.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4)@q.matrix_world
def lampj(x,y,s,b,pw=60,z=0):
    old=set(bpy.data.objects); lathe('ls',spline([(0,0),(.52,0,1),(.54,.06),(.3,.14),(.09,.3),(.06,.6),(.1,.78),(.06,.95),(.05,1.75),(0,1.76)],8),b,64)
    sh=M('shade'); sh.p(col='#7a1a14',rough=.8); tr=sh.n('ShaderNodeBsdfTranslucent',i={0:'#ff5a1c'}); mx=sh.n('ShaderNodeMixShader',i={0:.45,1:sh.b.outputs[0],2:tr.outputs[0]}); sh.t.links.new(mx.outputs[0],sh.out.inputs['Surface'])
    lathe('shade',spline([(.98,1.62),(.84,1.95),(.66,2.3),(.46,2.62)],10),sh.m,300,mod=lambda r,z,a:r*(1+.022*abs(sin(a*30)))); lathe('trim',[(.98,1.6),(1.0,1.62),(.99,1.67),(.97,1.66)],b,120)
    for q in range(60): a=q*2*pi/60; lathe('fr',[(0,1.44),(.012,1.45),(.016,1.62),(0,1.63)],b,6,loc=(.975*cos(a),.975*sin(a),0))
    for q in bpy.data.objects:
        if q not in old: q.matrix_world=Matrix.Translation((x,y,z))@Matrix.Scale(s,4)@q.matrix_world
    point((x,y,z+2.05*s),pw*s*s*.42,'#ff9a50',.14*s); area((x,y,z+1.66*s),(x,y,z),1.2*s,pw*s*s*.5,'#ffb878').visible_glossy=False
def build(ph_):
    world('#0a0304',.16); b=brass('lb','#c4924a',.2,False,.3)
    tp=ph.tex('rosewood_veneer1',7,'2k',tint='#9a5a34',gain=.62,rough=.45,coat=1,coatr=.05,rot=(0,0,pi/2)); box('table',(40,8.2,.5),(0,1.0,-.25),tp,.12); tube('edge',[(-20,-3.05,-.02),(20,-3.05,-.02)],.05,b)
    Y=22; ve=velvet(); zf=at(.5,pick(.535,.475),Y).z; zt=at(.5,0,Y).z+3; xl,xr=at(-.1,.5,Y).x,at(1.1,.5,Y).x
    folds(xl-3,xr+3,Y,zf-.2,zt,ve,1.15,2.1,3)
    st=ph.tex('dark_wooden_planks',5,'2k',tint='#8a5c3c',gain=.7,rough=.5,coat=.6,coatr=.12); box('stage',(90,9,1.4),(0,Y-3.6,zf-.72),st,.05); box('sedge',(90,.12,.16),(0,Y-8.15,zf-.06),b,.03)
    # footlights: shells of brass at the stage's lip, each throwing its own fan up the cloth
    w=pick(1.75,2.6); cx=at(pick(.5,.62),.5,Y).x
    for k in range(-pick(3,6),pick(4,7)):
        x=cx+k*w*1.0; zz=zf+.02; c=lathe('shell',spline([(0,0),(.3,.05),(.42,.2),(.46,.42)],6),b,40,loc=(x,Y-7.7,zz)); c.rotation_euler=(.6,0,0); bulbs([(x,Y-7.45,zz+.28)],'#ffc684',26,.10); spot((x,Y-3.0,zf+.1),(x+.8,Y+.3,zf+5.5),900,'#ff7a44',58,1,.15)
    # in the one beam of the evening: the microphone
    mx_=at(pick(.40,.60),.5,Y-5).x; my=Y-5; ch=M('chrome').p(col='#efe6d6',metal=1,rough=.30).m; k=pick(1.15,1.5); mz=at(pick(.40,.60),pick(.20,.26),my).z
    tube('st',[(mx_,my,zf),(mx_,my,mz-.62*k)],.05,ch); lathe('stb',spline([(0,.0),(.9,0,1),(.9,.07),(.3,.18),(.07,.4)],6),ch,60,loc=(mx_,my,zf))
    n=150; pr=[(0,-.66)]+[((.40*(1-abs(t)**5)**.32)*(1-.10*(sin(t*30)>.15)),.66*t) for t in [-.985+1.97*q/n for q in range(n+1)]]+[(0,.66)]; mi=lathe('mic',pr,ch,90,loc=(mx_,my,mz)); mi.scale=(k,k*.8,k)
    for a in range(-2,3): tube('rib',[(mx_+k*.42*sin(a*.42)*(1-abs(t)**5)**.32,my-k*.345*cos(a*.42)*(1-abs(t)**5)**.32,mz+.66*k*t) for t in [-.97+1.94*q/16 for q in range(17)]],.030*k,ch)
    tube('band',[(mx_+k*.45*cos(t*.2),my+k*.37*sin(t*.2),mz) for t in range(32)],.045*k,b,cyclic=True); tube('yoke',[(mx_-.5*k,my,mz+.05),(mx_-.56*k,my,mz-.35*k),(mx_-.3*k,my,mz-.75*k),(mx_,my,mz-.82*k),(mx_+.3*k,my,mz-.75*k),(mx_+.56*k,my,mz-.35*k),(mx_+.5*k,my,mz+.05)],.04*k,ch)
    spot((mx_+5,my-9,mz+15),(mx_,my+2.0,mz-.4),26000,'#ffdcb0',15,.4,.3)
    area((mx_-3,my-6,mz+2),(mx_,my,mz),2.4,300,'#ffe2c0')
    # the house: little tables with cherry lamps, out in the dark between us and the stage
    for u_,y_,s_ in (((.90,13,1.05),(.10,14.5,1.0),(.70,17,.9)) if ph_ else ((.055,12.5,1.0),(.255,16.5,.95),(.80,14.2,.95),(.44,18,.85))):
        p=at(u_,pick(.56,.525),y_); lathe('cloth',spline([(0,0),(1.5,0),(1.58,-.05),(1.64,-.6),(1.72,-1.8)],6),plain('lin','#d8c8b0',.9),120,loc=(p.x,p.y,p.z),mod=lambda r,z,a:r*(1+(.05*sin(a*11) if z<-.1 else 0))); lampj(p.x,p.y,s_,b,70,p.z)
    # on our table: the gramophone, playing
    gx,gy,gs,gr=(1.66,4.0,.56,-.35) if ph_ else (3.05,4.3,.66,-.30); gramophone(gx,gy,gs,gr,b)
    lx,ly=(-2.0,4.3) if ph_ else (-5.05,4.4); lampj(lx,ly,.84 if ph_ else 1.0,b,110)
    hz=M('haze'); hz.vol(hz.n('ShaderNodeVolumeScatter',i={'Color':'#ffffff','Density':.006,'Anisotropy':.5})); hz.t.links.remove(hz.out.inputs['Surface'].links[0]); box('hz',(60,13,30),(0,Y-8.4,8),hz.m)
    area((xl-2,Y-4.5,zf+6),(cx,Y,zf+5),2.5,5200,'#ff5a4a',9); area((xr+3,Y-3,zf+9),(cx,Y,zf+5),2,1500,'#ff8a5a',7); area((pick(.6,1.6),.5,2.6),(gx,gy,.5),1.0,380,'#ffc890').visible_glossy=False; area((-3.2,2.5,3.6),(0,0,.5),.8,70,'#ffb27a',2.4); area((1.5,-1.5,6.5),(3.2,5.5,2.2),2.4,420,'#ffd2a0'); spot((.6,5,4.5),(0,0,.2),200,'#ff9a6a',26,.7,.3); area((0,-4,6),(0,1,0),2.5,26,'#ffcf9a')
    return dict(exposure=.12)
