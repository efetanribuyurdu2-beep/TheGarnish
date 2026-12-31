from room import *
from s_anatolia import copper, cini, plaster, arils
F=(.95,.95)
def mosaic(seed,pal):
    """a mosque lamp of cut glass: rows of eight-petalled flowers between beads, dark mortar in the joints"""
    m=M('mos'); s=m.sep(m.co()); a=m.math('DIVIDE',m.math('ARCTAN2',s[1],s[0]),2*pi); lat=m.math('DIVIDE',m.math('ARCSINE',m.math('MAXIMUM',m.math('MINIMUM',s[2],.999),-.999)),pi)
    n=8; u=m.math('SUBTRACT',m.math('FRACT',m.math('ADD',m.math('MULTIPLY',a,n),.5)),.5); v=m.math('MULTIPLY',lat,4.2); fv=m.math('SUBTRACT',m.math('FRACT',m.math('ADD',v,.5)),.5); r=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',u,u),m.math('MULTIPLY',fv,fv))); t=m.math('ARCTAN2',fv,u)
    pet=m.math('SUBTRACT',m.math('ADD',.24,m.math('MULTIPLY',m.math('ABSOLUTE',m.math('COSINE',m.math('MULTIPLY',t,4))),.17)),r); flower=m.ramp(pet,[(.0,0),(.02,1)]); seam=m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',pet,.0)),[(.012,1),(.03,0)]); core=m.ramp(r,[(.07,1),(.085,0)]); spoke=m.ramp(m.math('ABSOLUTE',m.math('SINE',m.math('MULTIPLY',t,4))),[(.05,1),(.13,0)])
    vo=m.vor(m.co(scale=(9,9,9),loc=(seed,0,0)),1,'DISTANCE_TO_EDGE'); vc=m.vor(m.co(scale=(9,9,9),loc=(seed,0,0)),1,'F1',1); cr=m.ramp(vo,[(.02,0),(.07,1)]); pk=m.n('ShaderNodeSeparateColor',i={0:vc}).outputs[0]
    bg=m.ramp(pk,[(0,pal[0]),(.4,pal[1]),(.7,pal[2])],'CONSTANT'); fl=m.mix(core,pal[3],pal[4]); c=m.mix(flower,bg,fl); dark=m.math('MAXIMUM',seam,m.math('MAXIMUM',m.math('MULTIPLY',flower,m.math('MULTIPLY',spoke,m.math('SUBTRACT',1,core))),m.math('MULTIPLY',m.math('SUBTRACT',1,flower),m.math('SUBTRACT',1,cr))),clamp=True)
    c=m.mix(dark,c,'#050302'); m.p(col=m.mix(dark,'#1a0f0a','#0a0605'),em=c,ems=1.75,rough=.18,coat=.6,coatr=.05,nor=m.bump(dark,.5,.02)); return m.m
def lamp(p,r,mat,b,top):
    o=lathe('lam',spline([(0,-1),(.5,-.866),(.866,-.5),(1,0),(.866,.5),(.5,.866),(.3,.954)],10),mat,96); o.matrix_world=Matrix.Translation(p)@Matrix.Scale(r,4)
    for prof in ([(.3,.93),(.4,.97),(.34,1.08),(.18,1.2),(.12,1.4),(.2,1.5),(.06,1.62),(0,1.64)],[(0,-1.42),(.05,-1.36),(.03,-1.26),(.12,-1.16),(.3,-1.0),(.34,-.95),(.28,-.93)]): q=lathe('lcap',spline(prof,6),b,48); q.matrix_world=o.matrix_world
    tube('chain',[tuple(p+Vector((0,0,r*1.6))),tuple(p+Vector((0,0,top)))],.03*r+.012,b,res=3); point(tuple(p),26*r*r+20,'#ffb070',r*.9).visible_camera=False
def city(ph_):
    """the old city across the water, just after the call to prayer"""
    sk=M('sky'); s=sk.sep(sk.co()); n=sk.noise(sk.co(scale=(.3,2.2,1)),.02,8,.6,.4); g=sk.math('ADD',sk.math('DIVIDE',s[1],260),sk.math('MULTIPLY',sk.math('SUBTRACT',n,.5),.12)); sk.p(col='#000000',em=sk.ramp(g,[(0,'#f0a060'),(.05,'#d98268'),(.14,'#8a6f9a'),(.32,'#3a559c'),(.75,'#122a66')]),ems=1.25); plane('sky',1600,600,(0,520,0),sk.m,(pi/2,0,0))
    wt=M('water'); v=wt.co(scale=(1,.3,1)); wt.p(col='#0a1c30',rough=.09,ior=1.33,nor=wt.bump(wt.math('ADD',wt.noise(v,.5,5,.6),wt.math('MULTIPLY',wt.noise(v,2.4,3),.3)),.5,.5)); plane('water',1600,500,(0,262,-9),wt.m)
    hz=M('land'); c=hz.co(); hz.p(col='#1a1a2c',rough=1,em='#6a4c5e',ems=hz.ramp(hz.sep(c)[2],[(0,.22),(.5,.05)])); land=hz.m; rnd=random.Random(5); y=400; V_=[];F_=[]; n=300
    for i in range(n+1): x=-300+600*i/n; h=9+7*noise.noise(Vector((x*.012,3,0)))+9*exp(-((x-pick(14,24))/70)**2); V_+=[(x,y+20,-9),(x,y+20,h-9)]
    obj('land',V_,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],land)
    for q in range(260): x=rnd.uniform(-260,260); w=rnd.uniform(3,8); h=rnd.uniform(3,9)+5*exp(-((x-pick(14,24))/80)**2); box('house',(w,5,h),(x,y+rnd.uniform(0,16),-9+h/2),land)
    def dome(x,z,r,yy=y): lathe('dome',spline([(r,0),(r*.97,r*.32),(r*.78,r*.66),(r*.42,r*.9),(.12*r,r*1.0),(.05*r,r*1.12),(.02*r,r*1.4),(0,r*1.42)],6),land,40,loc=(x,yy,z))
    def minaret(x,h): lathe('min',[(1.0,-9),(1.0,h*.62-9),(1.55,h*.64-9),(1.55,h*.67-9),(.8,h*.675-9),(.8,h*.8-9),(1.0,h*.81-9),(0,h-9)],land,14,loc=(x,y,0))
    for cx,k in ((pick(16,30),1.35),(pick(-48,-66),.8)):
        box('mq',(34*k,16,13*k),(cx,y,-9+6.5*k),land); dome(cx,-9+13*k,12*k)
        for s in(-1,1): dome(cx+s*12*k,-9+13*k,5.2*k); dome(cx+s*20*k,-9+8*k,4*k); minaret(cx+s*25*k,52*k); minaret(cx+s*32*k,42*k)
    li=emit('li','#ffb060',26); P=[(rnd.uniform(-200,200),y-9,-9+abs(rnd.gauss(0,6))+.8) for q in range(230)]
    V_=[];F_=[]
    for x,yy,z in P: r=.28+.4*rnd.random()**4; b=len(V_); V_+=[(x-r,yy,z),(x,yy,z-r),(x+r,yy,z),(x,yy,z+r)]; F_.append((b,b+1,b+2,b+3))
    obj('li',V_,F_,li,smooth=False)
def build(ph_):
    world('#1a2748',.5); b=brass('ab','#c98f45',.24,True,.5); cu=copper()
    box('table',(40,8,.5),(0,1.2,-.27),ph.tex('wood_table_worn',9,'2k',gain=.8,rough=.75,coat=.35,coatr=.18),.05)
    kw=2.7 if ph_ else 3.3; km,im=imgmat('kilim.png',rough=.95,sheen=.25,sheenr=.5); kh=km.n('ShaderNodeTexImage'); kh.image=bpy.data.images.load(os.path.abspath('kilim-h.png'),check_existing=True); kh.image.colorspace_settings.name='Non-Color'; km.t.links.new(km.n('ShaderNodeTexCoord').outputs['UV'],kh.inputs[0]); km.p(nor=km.bump(kh.outputs[0],.8,.012)); o=uvmesh('runner',lambda u,v:((u-.5)*kw,-4+v*9.2,.012+.012*noise.noise(Vector((u*4,v*9,2)))+.02*max(0,noise.noise(Vector((u*2,v*6,5))))),90,300,km.m)
    with outside(pick(.47,.40)): city(ph_)
    Y=11; u=pick(.52,.62); w=pick(5.0,7.4); h=pick(9.6,7.6); p,A=arch(u,pick(.60,.585),w,h,Y); cx,z0=p.x,p.z; r=w/2
    # the head of the opening drawn as an Ottoman arch: shoulders, then a point
    A=[(x,z) if z<=z0+h-r else (cx+(x-cx)*(1-.06*sin(pi*min(1,(z-(z0+h-r))/r))),z+.30*r*max(0,1-abs(x-cx)/(r*.55))**2) for x,z in A]
    wl=ph.tex('yellow_plaster',7,'2k',tint='#c9a583',gain=1.05,rough=1,bump=1.4,sat=.8); st=ph.tex('white_sandstone_bricks_03',5,'2k',tint='#d8b48c',gain=.9)
    wall_with(A,Y,wl,deep=1.2,inner=st)
    for k in range(3): tube('trim',[(cx+(x-cx)*(1+.05*(k+1)),Y-.05,z0+(z-z0)*(1+.03*(k+1))) for x,z in A],(.10,.05,.035)[k],(st,cu,cu)[k],res=4)
    # tiles under the sill of the arch and a row of plates on the wall
    dish=spline([(0,.03),(.6,.03),(.98,.1),(1.32,.22),(1.34,.235),(1.3,.245),(.95,.14),(.55,.075),(0,.07)],8); cn=cini()
    for uu,vv,k in ((pick(-.02,.11),pick(.26,.20),1.0),(pick(1.0,.245),pick(.30,.40),.8),(pick(1.05,.03),pick(.14,.46),.7)):
        q=at(uu,vv,Y-.25); d=lathe('dish',dish,cn,128,loc=tuple(q)); d.scale=(k,k,k); d.rotation_euler=(pi/2+.04,0,.0)
    P=[('#c01818','#e0702a','#f2b84a','#1d4fd0','#ffe2a0'),('#1238b8','#1f8fc0','#3fd0c8','#e8b23a','#fff0c8'),('#0e8f8a','#1657b8','#f0a838','#d02a20','#ffe9b0'),('#d88a1c','#c03a18','#f4d070','#10808a','#fff2cc')]
    L=[(.20,.17,6.0,.62,0),(.60,.075,7.6,.62,1),(.93,.215,5.2,.60,2)] if ph_ else [(.30,.13,6.6,.62,1),(.445,.255,5.4,.60,0),(.80,.10,7.0,.66,2),(.955,.27,5.6,.62,3)]
    for uu,vv,y,rr,k in L: lamp(at(uu,vv,y),rr,mosaic(k*3.1,P[k]),b,9)
    # on the table: the ewer, brass, a bowl of pomegranates
    ex,ey=(-1.80,3.9) if ph_ else (-2.15,5.6); f=.78 if ph_ else .80; old=set(bpy.data.objects)
    lathe('ewer',spline([(0,0),(.5,0,1),(.52,.06),(.4,.16),(.62,.5),(.78,.95),(.66,1.45),(.34,1.9),(.26,2.3),(.33,2.62),(.42,2.72,1),(.4,2.72),(.28,2.6),(.2,2.3),(.2,2.0)],8),cu,96)
    tube('hn',[(-.33,0,2.5),(-.75,0,2.75),(-1.2,0,2.2),(-1.1,0,1.4),(-.72,0,1.15)],.06,cu); tube('spout',[(.55,0,1.1),(.95,0,1.35),(1.05,0,1.9),(1.35,0,2.35)],.1,cu,taper=lambda t:1.35-.75*t); lathe('lid',spline([(.4,2.72),(.3,2.95),(.1,3.12),(.05,3.2),(.1,3.3),(0,3.38)],8),cu,60)
    for o in bpy.data.objects:
        if o not in old: o.matrix_world=Matrix.Translation((ex,ey,0))@Matrix.Scale(f,4)
    gx,gy=(1.66,3.6) if ph_ else (2.75,4.4); e=stand('brass_pan_01',gx,gy,w=1.6,rot=.4); H=e['size'][2]*e['k']
    for x,y,z,rr in ((-.28,-.1,H*.35,.2),(.30,-.14,H*.35,1.3),(.03,.34,H*.35,2.2),(.02,.0,H*.35+.62,3.0)): stand('food_pomegranate_01',gx+x,gy+y,h=.76,rot=rr,z=z,tilt=(.25*sin(rr*3),.3*cos(rr*2)))
    arils((gx-.95,gy-1.25,.02),8,.14,5)
    if not ph_: stand('brass_vase_03',-3.55,6.2,h=2.3,rot=.8)
    # light: the evening from the arch, the lamps over the table
    area((cx+1,Y+.9,at(u,.25,Y).z),(0,0,.4),3.2,420,'#86a4ff',3); area((3.5,1.5,5.5),(0,2,0),1.2,150,'#ffb070'); area((-3.2,0,4.6),(-1.5,4,.6),1,120,'#ffa860'); area((0,-4.5,6),(0,1,0),3,46,'#ffdcb8'); point(tuple(at(pick(.5,.55),.30,Y-2.2)),160,'#ffac62',.8).visible_glossy=False
    return dict(exposure=.1)
