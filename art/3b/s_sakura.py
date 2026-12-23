from props import *
def build(view):
    ph=view=='phone'; world('#1a1216',.4)
    hi=wood('hinoki','#8c5f3c','#d9b184',.55,.45,'x',.12,.3,.6); box('counter',(40,8,.5),(0,.9,-.27),hi,.05)
    # shoji: washi behind a thin sumi lattice, evenly lit from the garden, with one shadow of a branch
    Y=8; ws=M('washi'); v=ws.co(); fib=ws.noise(ws.co(scale=(1,1,.25)),9,9,.75); tr=ws.n('ShaderNodeBsdfTranslucent',i={0:'#fbeee2'}); ws.p(col='#e9dccb',rough=.95,nor=ws.bump(fib,.3,.01)); d=ws.ramp(fib,[(.4,'#d9c6b4'),(.7,'#fff6ea')]); ws.set(tr,0,d); mx=ws.n('ShaderNodeMixShader',i={0:.75,1:ws.b.outputs[0],2:tr.outputs[0]}); ws.t.links.new(mx.outputs[0],ws.out.inputs['Surface'])
    plane('washi',34,16,(0,Y,5),ws.m,(pi/2,0,0)); lk=plain('lat','#1c1211',.45)
    x0=(-1.15 if ph else 3.9)
    for k in range(-9,10):
        x=x0+k*1.9; wd=.09 if k%2 else .2
        box('v',(wd,.12,18),(x,Y-.08,5),lk,.01)
    for k in range(-1,8): box('h',(34,.1,.07),(0,Y-.07,.2+k*1.9),lk,.01)
    box('sill',(34,.4,.34),(0,Y-.2,-.1),lk,.03)
    area((6,Y+6,9),(0,Y,4),4,2900,'#ffe0d0'); area((-6,Y+5,3),(0,Y,3),5,700,'#f7a9b8')
    # black lacquer tray, off centre
    lq=M('urushi').p(col='#12070a',rough=.08,coat=1,coatr=.02).m; box('tray',(2.5 if ph else 3.0,1.75,.09),(.22,.05,.045),lq,.04,(0,0,.06)); T=.09
    # Japanese highball: tall thin glass, one long clear spear, very fine bubbles
    I=spline(G.highball['i'],8); hb=vessel('highball',glass('usu',ior=1.5),liquid('hb','#eda52f',1.3),(0,0,T))
    im=ice_mat(0); cube_ice((.36,.36,1.18),(.02,0,T+.80),(.02,.03,.5),im,.035,.012)
    bm=glass('bub',ior=.75); rnd=random.Random(2)
    for q in range(170):
        a=rnd.uniform(0,2*pi); r=rnd.uniform(.24,.30); z=rnd.uniform(.2,1.38); rr=rnd.uniform(.004,.011); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=rr,location=(r*cos(a),r*sin(a),T+z)); bpy.context.object.data.materials.append(bm)
    card((.02,.5,T+.85),.6,1.3,.75,'#ffeec4'); twist('lemon',(.14,-.03,T+1.58),1.25,.075,.62,.12,rot=(.5,.95,.3))
    # a chopstick-thin bar spoon of brass and a folded napkin would be cliché; one river stone holds the other side
    st=M('stone'); v=st.co(); st.p(col=st.mix(st.noise(v,3,8),'#1d1c1f','#4a474a'),rough=.6,nor=st.bump(st.noise(v,14,8,.7),.25,.02)); sx,sy=(-1.15,.9) if ph else (-1.35,1.1)
    lathe('stone',spline([(0,0),(.3,.0),(.46,.12),(.36,.27),(0,.32)],8),st.m,64,loc=(sx,sy,0),mod=lambda r,z,a:r*(1+.13*cos(a-.6)+.05*cos(3*a)))
    # one branch, entering from the upper right and leaving the frame
    bk=M('bark'); v=bk.co(scale=(1,1,1)); bk.p(col=bk.mix(bk.noise(v,9,8),'#1b0f0d','#4a322b'),rough=.85,nor=bk.bump(bk.noise(v,24,8,.7),.8,.03)); pm=petalmat(); sm=plain('sm','#e9a5b4',.5); am=plain('am','#e0b04a',.5)
    ox=.3 if ph else 1.15
    dz=-1.3 if ph else -1.45
    def jit(P,seed,a=.05): r=random.Random(seed); return [(x+r.gauss(0,a),y+r.gauss(0,a),z+dz+r.gauss(0,a)) for x,y,z in P]
    main=jit([(3.6+ox,1.6,5.9),(2.8+ox,1.4,5.25),(2.1+ox,1.2,4.9),(1.5+ox,1.05,4.35),(.8+ox,.9,4.15),(.15+ox,.8,3.75),(-.45+ox,.75,3.68)],1)
    tube('br',main,.085,bk.m,taper=lambda t:1.25-1.05*t)
    subs=[jit([(2.1+ox,1.2,4.9),(1.75+ox,1.0,5.2),(1.2+ox,.9,5.35),(.7+ox,.85,5.7)],2),jit([(1.5+ox,1.05,4.35),(1.35+ox,.8,3.9),(1.5+ox,.6,3.45),(1.35+ox,.5,3.1)],3),jit([(.8+ox,.9,4.15),(.5+ox,.9,4.5),(.05+ox,.85,4.65)],4)]
    for q in subs: tube('tw',q,.035,bk.m,taper=lambda t:1.1-.7*t)
    rnd=random.Random(11); k=0
    for path,ts in [(main,(.34,.5,.62,.75,.86,.98)),(subs[0],(.45,.75,1)),(subs[1],(.4,.75,1)),(subs[2],(.6,1))]:
        for t in ts:
            f=t*(len(path)-1); i=min(len(path)-2,int(f)); p=Vector(path[i]).lerp(Vector(path[i+1]),f-i)
            for c in range(rnd.choice([2,3,3])):
                d=Vector((rnd.gauss(0,1),-abs(rnd.gauss(.7,.6)),rnd.gauss(-.1,.8))).normalized(); q=p+d*rnd.uniform(.16,.3); tube('pd',[p,(p+q)/2+Vector((0,0,.02)),q],.008,plain('pd','#6b3a34'),res=3)
                blossom(q,d.to_track_quat('Z','Y').to_euler(),pm,sm,am,rnd.uniform(.17,.215),rnd.choice([.25,.35,.55,.9]),k); k+=1
    for x,y in ([(-.62,-.55),(.95,-.95)] if ph else [(-1.0,-.4),(1.15,-.8),(-3.1,.4)]):
        o=uvmesh('fallen',petal_mesh(.19),8,12,pm,(x,y,.02),(.1,.05,rnd.uniform(0,6)))
    # light: soft from the garden, a small warm lamp above the bar on the branch
    area((-2.8,1.8,2.6),(0,0,1),.35,45,'#fff0e4',3.2); area((-2.5,-3.5,6.5),(.6,.8,3.4),1.4,210,'#ffe2cf'); spot((.8,5.4,2.6),(0,0,1),420,'#ffdcc0',22,.5,.4)
    if ph: camera((0,-8.6,1.7),(0,0,.98),60,.42,focus=(0,-.2,1.2))
    else: camera((-1.4,-8.6,2.3),(-1.05,0,1.22),54,.38,focus=(0,-.2,1.2))
    return dict(exposure=.05)
