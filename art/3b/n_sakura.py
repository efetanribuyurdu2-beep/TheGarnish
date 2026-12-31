from room import *
F=(1.0,.95)
def bloom(c0='#d8638a',c1='#f6bccb',c2='#fff0f2',k=.5):
    m=M('bloom'); s=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); m.p(col=m.ramp(s[1],[(0,c0),(.3,c1),(.9,c2)]),rough=.6); tr=m.n('ShaderNodeBsdfTranslucent',i={0:'#fbccd6'}); x=m.n('ShaderNodeMixShader',i={0:k,1:m.b.outputs[0],2:tr.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface']); return m.m
def glaze(c0,c1,kin=True):
    """celadon with an old break mended in gold"""
    m=M('cel'); n=m.noise(m.co(),2.2,7); cr=m.vor(m.co(scale=(16,16,16)),1,'DISTANCE_TO_EDGE'); f=m.ramp(cr,[(.0,1),(.025,0)]); g=m.ramp(m.vor(m.co(loc=(.3,.2,.1),scale=(1.25,1.25,.9)),1,'DISTANCE_TO_EDGE'),[(.010,1),(.018,0)]) if kin else 0
    m.p(col=m.mix(g,m.mix(m.math('MULTIPLY',f,.35),m.mix(n,c0,c1),'#5a7a70'),'#e2b45a') if kin else m.mix(n,c0,c1),metal=g,rough=.16,coat=.8,coatr=.04,sss=.05); return m.m
def lantern(p,s,mat,lit):
    old=set(bpy.data.objects); hexa=lambda r,z,a:r/ max(.866,cos((a+pi/6)%(pi/3)-pi/6))*.93
    lathe('il',spline([(0,0),(.95,0,1),(.95,.16,1),(.62,.36),(.34,.42)],5),mat,60,mod=hexa); lathe('il',spline([(.24,.4),(.22,1.4),(.29,1.45),(.29,1.6),(.22,1.65),(.24,2.6)],5),mat,48); lathe('il',spline([(.24,2.55),(.7,2.8),(.74,2.98,1),(0,2.98)],5),mat,60,mod=hexa)
    for a in range(6): t=a*pi/3+pi/6; box('il',(.13,.13,.7),(.5*cos(t),.5*sin(t),3.32),mat,.02,(0,0,t))
    lathe('glow',[(0,3.0),(.36,3.0),(.36,3.62),(0,3.62)],emit('ig','#ffcf94',lit),24); lathe('il',spline([(0,3.62),(.72,3.64,1),(1.18,3.72,1),(1.2,3.8),(.7,4.06),(.3,4.4),(.2,4.46)],6),mat,60,mod=hexa); lathe('il',spline([(.18,4.4),(.28,4.52),(.2,4.62),(.26,4.8),(.12,5.0),(0,5.14)],6),mat,40)
    for q in bpy.data.objects:
        if q not in old: q.matrix_world=Matrix.Translation(p)@Matrix.Rotation(.35,4,'Z')@Matrix.Scale(s,4)@q.matrix_world
def build(ph_):
    world('#b9aeb4',.5); hi=ph.tex('hinoki_planks',9,'2k',tint='#e2b98c',gain=1.0,rough=.7,coat=.35,coatr=.14,rot=(0,0,pi/2)); box('counter',(40,8.6,.5),(0,.6,-.25),hi,.05)
    dk=ph.tex('japanese_wooden_wall',4,'1k',tint='#3a2620',gain=.6,rough=.7) ; Y=10; zs=at(.5,pick(.585,.575),Y).z; zt=at(.5,0,Y).z+1.5
    a,b=(at(.20,.4,Y).x,at(.90,.4,Y).x) if ph_ else (at(.50,.4,Y).x,at(1.06,.4,Y).x)
    # the garden first: raked gravel, moss, three stones, a lantern, the tree in flower
    G0=zs-.55
    gr=M('gravel'); c=gr.co(coord='Object') if 0 else gr.co(); s=gr.sep(c); stones=[(at(pick(.36,.66),.5,24).x,24,1.7),(at(pick(.70,.80),.5,31).x,31,1.3)]
    d=None
    for x,y,r in stones: q=gr.math('SQRT',gr.math('ADD',gr.math('POWER',gr.math('SUBTRACT',s[0],x),2),gr.math('POWER',gr.math('MULTIPLY',gr.math('SUBTRACT',s[1],y),1.0),2))); d=q if d is None else gr.math('MINIMUM',d,q)
    ring=gr.ramp(d,[(3.6/10,1),(3.7/10,0)]) if 0 else gr.math('LESS_THAN',d,4.4); w=gr.math('ADD',gr.math('MULTIPLY',ring,gr.math('SINE',gr.math('MULTIPLY',d,9))),gr.math('MULTIPLY',gr.math('SUBTRACT',1,ring),gr.math('SINE',gr.math('MULTIPLY',s[1],9)))); n=gr.noise(c,9,6,.8)
    gr.p(col=gr.mix(n,'#b8ada0','#f1ebe2'),rough=1,spec=.1,nor=gr.bump(gr.math('ADD',gr.math('MULTIPLY',w,.5),gr.math('MULTIPLY',n,.35)),1,.16)); plane('gravel',120,30,(0,27,G0),gr.m)
    ms=M('moss'); n=ms.noise(ms.co(),.8,9,.75); ms.p(col=ms.ramp(n,[(.3,'#2a3d1e'),(.55,'#566f34'),(.75,'#8a9a55')]),rough=1,spec=0,nor=ms.bump(ms.noise(ms.co(),14,5,.8),1,.12)); plane('mossb',160,26,(0,49,G0),ms.m,(0,0,0),120,30,lambda x,y:.6+1.9*max(0,noise.noise(Vector((x*.08,y*.09,2))))+.35*noise.noise(Vector((x*.5,y*.5,1))))
    sm=M('stone'); v=sm.co(); n=sm.noise(v,1.4,10,.72); sm.p(col=sm.mix(sm.ramp(n,[(.4,0),(.65,1)]),sm.mix(sm.noise(v,8,6),'#57544f','#8d877d'),'#6f8440'),rough=.95,nor=sm.bump(sm.noise(v,5,10,.75),.8,.08)); sm=sm.m
    for k,(x,y,r) in enumerate(stones+[(stones[0][0]+2.0,25.2,.8)]):
        o=lathe('rock',spline([(0,-.3),(1.0,-.3),(1.08,.15),(.85,.75),(.4,1.05),(0,1.08)],8),sm,72,loc=(x,y,G0)); o.scale=(r,r*.8,r*(1.15 if k==0 else .8))
        for vv in o.data.vertices: q=Vector(vv.co); vv.co=q*(1+.30*noise.noise(q*1.4+Vector((k*7,0,0)))+.07*noise.noise(q*5))
        lathe('mr',[(0,.02),(r*1.5,.02),(r*1.55,0)],ms.m,64,loc=(x,y,G0),mod=lambda q,z,a:q*(1+.12*sin(a*3+k)))
    lp=at(pick(.72,.865),.5,34); lantern((lp.x,34,G0),pick(1.12,1.12),sm,9); point((lp.x,33.2,G0+3.6),260,'#ffb870',.4)
    bk=ph.tex('palm_tree_bark',1.5,'1k',tint='#5a4238',gain=.7,rough=1); tx=at(pick(.40,.80),.5,40).x; bl=bloom(); T=tree((tx,40,G0),pick(5.6,5.4),bk,seed=7,lean=(.12,-.1),levels=5,r=.62,spread=.72,flat=.35,n0=5); C=cloudof(T,16,.55); scatter('blossom',C,bl,.36,'flower',3)
    T2=tree((tx+pick(9,13),47,G0),5.5,bk,seed=12,lean=(-.15,0),levels=5,r=.6,spread=.7,flat=.4,n0=5); scatter('blossom',cloudof(T2,10,.6),bl,.42,'flower',4)
    rnd=random.Random(6); scatter('fall',[Vector((tx+rnd.gauss(0,6),rnd.uniform(16,42),G0+.03)) for q in range(900)],bl,.22,'petal',5); scatter('air',[Vector((tx+rnd.uniform(-9,9),rnd.uniform(14,36),G0+rnd.uniform(.5,9))) for q in range(70)],bl,.2,'petal',9)
    fg=leafmat('far','#2c4a26','#6a8a4a','#a8bf6a',.7,3,.3); hd=[Vector((x,70+rnd.uniform(-3,3),G0+rnd.uniform(0,1)**.7*(6.5+2.5*sin(x*.21)+1.2*sin(x*.7)))) for x in [rnd.uniform(-34,34) for _ in range(15000)]]; scatter('hedge',hd,fg,1.0,'leaf',8); 
    sk=M('sky'); q=sk.sep(sk.co()); sk.p(col='#000000',em=sk.ramp(sk.math('DIVIDE',q[1],70),[(0,'#ffe6da'),(.3,'#fbd3d3'),(.8,'#bcc9e2')]),ems=1.25); plane('sky',400,160,(0,95,G0),sk.m,(pi/2,0,0)); plane('dark',160,3,(0,71,G0+1),plain('dk','#2c3c24',1),(pi/2,0,0))
    # the shoji: paper with its fibres, thin cedar lattice, one panel drawn aside
    ws=M('washi'); fib=ws.noise(ws.co(scale=(1,1,.25)),7,9,.78); d=ws.ramp(fib,[(.4,'#e6d8c8'),(.7,'#fffaf0')]); ws.p(col='#ece2d4',rough=.95); tr=ws.n('ShaderNodeBsdfTranslucent',i={0:d}); x=ws.n('ShaderNodeMixShader',i={0:.8,1:ws.b.outputs[0],2:tr.outputs[0]}); ws.t.links.new(x.outputs[0],ws.out.inputs['Surface'])
    def panel(x0,x1,y): 
        w=x1-x0; h=zt-zs; box('washi',(w,.01,h),((x0+x1)/2,y,zs+h/2),ws.m); 
        for x in(x0+.11,x1-.11): box('st',(.22,.16,h),(x,y-.05,zs+h/2),dk,.012)
        box('st',(w,.16,.26),((x0+x1)/2,y-.05,zs+.13),dk,.012); nx=max(2,round(w/1.35))
        for k in range(1,nx): box('ko',(.055,.07,h),(x0+w*k/nx,y-.05,zs+h/2),dk,.006)
        k=1
        while zs+k*1.05<zt: box('ko',(w,.06,.05),((x0+x1)/2,y-.045,zs+k*1.05),dk,.006); k+=1
    pw=pick(4.2,5.2); x=a
    while x>at(-.1,.4,Y).x-pw: panel(x-pw,x,Y); x-=pw-.2
    panel(b,b+pw,Y+.25); panel(b+pw-.2,b+2*pw,Y); box('sill',(80,.9,.3),(0,Y,zs-.15),dk,.03); box('eng',(80,4.5,.2),(0,Y+3,zs-.35),hi,.03)
    # on the counter: a branch in a mended vase, sake and two cups
    vx,vy,vk=(1.72,3.4,.92) if ph_ else (3.35,3.9,1.0); ce=glaze('#8fb3a2','#b9d2c0'); vs=lathe('vase',spline([(0,.0),(.42,0,1),(.5,.1),(.72,.7),(.66,1.25),(.3,1.75),(.2,2.05),(.27,2.3),(.23,2.3),(.15,2.05),(.24,1.75),(.5,1.2)],8),ce,120,loc=(vx,vy,0)); vs.scale=(vk,)*3
    P=[Vector(p)*vk+Vector((vx,vy,0)) for p in ((0,0,1.6),(-.1,0,2.35),(-.55,.05,3.0),(-1.25,.0,3.45),(-1.7,-.05,4.05),(-2.5,-.1,4.35))]; tube('br',[tuple(p) for p in P],.06*vk,bk,res=8,taper=lambda t:1.2-t*.85); subs=[[P[2],P[2]+Vector((.25,-.1,.75))*vk,P[2]+Vector((.1,-.15,1.5))*vk],[P[3],P[3]+Vector((-.6,-.15,-.05))*vk,P[3]+Vector((-1.15,-.2,-.35))*vk],[P[4],P[4]+Vector((.2,-.1,.6))*vk,P[4]+Vector((.0,-.1,1.1))*vk]]
    for q in subs: tube('tw',[tuple(p) for p in q],.028*vk,bk,res=6,taper=lambda t:1.1-.7*t)
    pm=petalmat(); st=plain('sm','#e9a5b4',.5); am=plain('am','#e0b04a',.5); k=0; rnd=random.Random(11)
    for path,ts in [(P,(.45,.55,.66,.78,.9,1)),(subs[0],(.35,.65,1)),(subs[1],(.4,.7,1)),(subs[2],(.5,1))]:
        for t in ts:
            f=t*(len(path)-1); i=min(len(path)-2,int(f)); p=path[i].lerp(path[i+1],f-i)
            for c in range(rnd.choice([2,3])): e=Vector((rnd.gauss(0,1),-abs(rnd.gauss(.8,.5)),rnd.gauss(.1,.8))).normalized(); q=p+e*rnd.uniform(.12,.24)*vk; blossom(q,e.to_track_quat('Z','Y').to_euler(),pm,st,am,rnd.uniform(.19,.24)*vk,rnd.choice([.2,.3,.5,.9]),k); k+=1
    for x,y in ([(-.9,-.9),(1.0,-1.2),(1.35,1.9)] if ph_ else [(-1.6,-.6),(1.35,-1.0),(-3.4,.6),(2.6,1.8),(3.3,1.2)]): uvmesh('fallen',petal_mesh(.21),8,12,pm,(x,y,.02),(.1,.05,rnd.uniform(0,6)))
    tk=lathe('tok',spline([(0,0),(.34,0,1),(.4,.08),(.47,.5),(.36,.95),(.16,1.15),(.15,1.3),(.24,1.42),(.2,1.42),(.11,1.28)],8),glaze('#d8d2c2','#f0ebdd'),96,loc=((-1.75,3.6,0) if ph_ else (-4.0,3.9,0)))
    for x,y in (((-1.25,3.2),) if ph_ else ((-3.25,3.5),(-2.8,3.95))): lathe('oc',spline([(0,.05),(.12,.05),(.13,0),(.15,.05),(.26,.2),(.3,.36),(.28,.36),(.23,.2),(0,.12)],6),glaze('#d8d2c2','#f0ebdd'),72,loc=(x,y,0))
    # the morning comes from the garden
    l=bpy.data.lights.new('sun','SUN'); l.energy=3.6; l.color=lin('#fff0dc')[:3]; l.angle=.02; so=link(bpy.data.objects.new('sun',l)); so.rotation_euler=(-Vector((-.45,.42,.78))).to_track_quat('-Z','Y').to_euler()
    area((at(.2,.3,Y).x,Y+4,zs+6),(at(.2,.3,Y).x,Y,zs+4),9,1500,'#fff0e2',9); area((0,-5,6),(0,2,1),4,150,'#fff3ea')
    return dict(exposure=.2)
