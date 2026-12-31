from room import *
F=(1.0,1.0)
def flask(x,y,z,s,col,glowing=0,kind='round'):
    P={'round':[(0,0),(.3,.02),(.62,.35),(.64,.65),(.42,1.02),(.17,1.22),(.13,1.5),(.13,2.1),(.18,2.16)],'cone':[(0,0),(.62,0,1),(.68,.08),(.42,.75),(.17,1.3),(.15,1.75),(.2,1.8)],'tall':[(0,0),(.26,0,1),(.3,.06),(.3,1.8),(.36,1.86)]}[kind]
    o=[(r*s,h*s) for r,h in spline(P,8)]; i=[(max(0,r-.03*s),max(h,.035*s)) for r,h in reversed(o)]; lathe('fl',o+i,glass('fg'),80,loc=(x,y,z)); top={'round':.72,'cone':.62,'tall':1.2}[kind]*s
    if glowing: 
        m=M('glowl'); n=m.noise(m.co(),3/s,6,.6,.8); m.p(col=col,em=m.mix(n,col,'#b8ff70'),ems=m.math('MULTIPLY',m.ramp(n,[(.3,.35),(.7,1)]),glowing*.42),rough=.1,trans=.0); pour(sorted(i,key=lambda p:p[1]),top,m.m,(x,y,z)); point((x,y-.1,z+.5*s),30*glowing*s*s,col,.3*s).visible_glossy=False
    else: pour(sorted(i,key=lambda p:p[1]),top,liquid('fl',col,1.5),(x,y,z))
def armillary(x,y,s,b,rot=.4):
    old=set(bpy.data.objects); lathe('st',spline([(0,0),(.55,0,1),(.57,.08),(.3,.18),(.1,.3),(.07,.7),(.14,.82),(.07,.95),(.05,1.15)],8),b,64)
    def ring(r,w,t,R):
        n=96; V_=[]; 
        for i in range(n): a=2*pi*i/n; V_+=[(r*cos(a),r*sin(a),-w),(r*cos(a),r*sin(a),w),((r-t)*cos(a),(r-t)*sin(a),w),((r-t)*cos(a),(r-t)*sin(a),-w)]
        o=obj('ring',V_,[(4*i+j,4*i+(j+1)%4,4*((i+1)%n)+(j+1)%4,4*((i+1)%n)+j) for i in range(n) for j in range(4)],b,smooth=False); o.matrix_world=Matrix.Translation((0,0,2.1))@Euler(R).to_matrix().to_4x4(); return o
    ring(1.0,.035,.05,(pi/2,0,.3)); ring(.95,.03,.04,(pi/2,0,.3+pi/2)); ring(.98,.09,.03,(.41,.1,0)); ring(.9,.03,.03,(.41+.05,.1,0)); ring(.70,.02,.03,(.9,.5,.2)); tube('ax',[(.0,.42,1.12),(0,-.42,3.08)],.018,b); lathe('gl',spline([(0,-.24),(.17,-.17),(.24,0),(.17,.17),(0,.24)],8),M('gb').p(col='#2f5f58',rough=.3,coat=1,coatr=.05).m,48,loc=(0,0,2.1))
    bpy.context.view_layer.update()
    for q in bpy.data.objects:
        if q not in old: q.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4)@q.matrix_world
def page(x,y,z,w,rot,hue='#e6d3a8'):
    """a leaf of the formulary: a wheel of signs, lines in a small hand"""
    m=M('leaf'); uv=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); u,v=uv[0],uv[1]; n=m.noise(m.co(),6,6); r=m.math('SQRT',m.math('ADD',m.math('POWER',m.math('SUBTRACT',u,.5),2),m.math('POWER',m.math('MULTIPLY',m.math('SUBTRACT',v,.68),1.35),2)))
    rg=m.math('ADD',m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',r,.30)),[(0,1),(.007,.9),(.011,0)]),m.math('ADD',m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',r,.24)),[(0,1),(.004,.8),(.008,0)]),m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',r,.10)),[(0,1),(.005,.8),(.009,0)])))
    ln=m.math('MULTIPLY',m.math('MULTIPLY',m.math('LESS_THAN',v,.33),m.math('GREATER_THAN',m.math('SINE',m.math('MULTIPLY',v,150)),.25)),m.math('MULTIPLY',m.math('LESS_THAN',m.math('ABSOLUTE',m.math('SUBTRACT',u,.5)),.38),m.ramp(m.noise(m.comb(m.math('MULTIPLY',u,60),m.math('FLOOR',m.math('MULTIPLY',v,24)),0),1,2),[(.38,0),(.46,1)])))
    m.p(col=m.mix(m.math('MULTIPLY',m.math('ADD',rg,ln,clamp=True),.82),m.mix(n,hue,'#b8935a'),'#3a1c10'),rough=.85); o=uvmesh('page',lambda a,c:((a-.5)*w,(c-.5)*w*1.35,.012+.05*(2*abs(a-.5))**3+.03*c*c),18,18,m.m); o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')
def herbs(x,y,z,L,sd,col):
    """a bundle hung to dry, tied with twine"""
    r=random.Random(sd); st=plain('hst','#5a5230',.95); P=[]
    for k in range(26):
        a=r.uniform(0,6.28); q=r.random()**.6; e=Vector((cos(a)*.30*q*L,sin(a)*.22*q*L,-L*r.uniform(.85,1.05))); o=Vector((x,y,z)); tube('hs',[tuple(o+Vector((cos(a)*.03,sin(a)*.03,.12*L))),tuple(o),tuple(o+e*.5),tuple(o+e)],.009,st,res=2)
        for j in range(34): t=r.uniform(.38,1.04); p=o+e*t; P.append((p+Vector((r.gauss(0,.022),r.gauss(0,.022),0)),tuple((e.normalized()+Vector((r.gauss(0,.6),r.gauss(0,.6),.2))).normalized())))
    scatter('hl',P,leafmat('hm',col[0],col[1],col[2],.85,3,.3),.085*L,'leaf',sd); lathe('tw',[(.05,-.05),(.075,-.02),(.075,.03),(.05,.06)],plain('twn','#a88a58',.95),24,loc=(x,y,z)); tube('hang',[(x,y,z+.1*L),(x,y,z+6)],.010,plain('twn','#a88a58',.95),res=2)
def dress(ph_,b,rnd,zs):
    S=((.36,.13),(.62,.02)) if ph_ else ((.46,.06),(.535,.115),(.61,.03))
    for k,(u,v) in enumerate(S): p=at(u,v,7.4); herbs(p.x,p.y,p.z,pick(1.35,1.7)*(1-.12*(k%2)),k+3,(('#4a4a2a','#7d7440','#a89a5a'),('#4a3a5a','#8a74a0','#b0a0c0'),('#5a4a22','#9a7a30','#c8a850'))[k])
    if ph_: page(-.55,2.9,.004,.62,.35); page(.95,3.6,.004,.50,-.4,'#dcc698'); return
    e=stand('book_encyclopedia_set_01',-1.05,4.35,h=.62,rot=.18); page(-1.7,2.5,.004,1.0,.28); page(-.75,3.1,.004,.85,-.22,'#dcc698'); page(1.35,3.9,.004,.7,.5,'#dcc698');
def build(ph_):
    world('#0a1210',.25); b=brass('ab','#c0923f',.24,True,.7); rnd=random.Random(5)
    box('bench',(40,8.8,.6),(0,.4,-.3),ph.tex('wood_table_worn',8,'2k',tint='#8a5a34',gain=.62,rough=.62,coat=.45,coatr=.12),.05)
    # the back of the shop: a brick vault with a pointed window full of moon, and shelves that sag under four centuries of bottles
    Y=13; br=ph.tex('castle_brick_07',6,'2k',tint='#a88a6c',gain=.95,rough=1,bump=1.8); zs=at(.5,pick(.57,.565),Y).z
    u=pick(.26,.40); ww=pick(3.0,3.5); hh=pick(7.6,6.2); p=at(u,pick(.40,.42),Y); cx,z0=p.x,p.z; r=ww/2; z1=z0+hh-ww
    A=[(cx-r,z0),(cx-r,z1)]+[(cx-r+ww*(1-cos(t)),z1+ww*sin(t)) for t in [pi/3*i/14 for i in range(1,15)]]+[(cx+r-ww*(1-cos(t)),z1+ww*sin(t)) for t in [pi/3*i/14 for i in range(13,-1,-1)]]+[(cx+r,z0)]
    wall_with(A,Y,br,deep=1.0,inner=ph.tex('medieval_blocks_03',4,'2k',tint='#9a8a76',gain=.7))
    lead=plain('lead','#0d0d0c',.5,metal=.6); mg=M('moon'); s=mg.sep(mg.co()); vo=mg.vor(mg.co(scale=(2.4,2.4,2.4)),1,'F1',1); g=mg.n('ShaderNodeSeparateColor',i={0:vo}).outputs[0]; n=mg.noise(mg.co(),.5,6); mg.p(col='#000000',em=mg.mix(g,'#7fb8b0','#cfeadf'),ems=mg.math('ADD',.18,mg.math('MULTIPLY',n,1.15)),rough=1); plane('pane',ww+.2,hh+.6,(cx,Y+.9,z0+hh/2),mg.m,(pi/2,0,0))
    for q in range(-9,10):
        for sg in(-1,1): tube('came',[(cx+q*.72-sg*4,Y+.82,z0-1),(cx+q*.72+sg*4,Y+.82,z0-1+11.5)],.035,lead,res=2)
    tube('mull',[(cx,Y+.7,z0),(cx,Y+.7,z0+hh)],.10,br); spot((cx-3,Y+9,z0+hh+7),(cx+2.6,2.0,0),0.01,'#bfe8e0',20); spot((cx-.6,Y-.3,z0+hh*.8),(pick(.4,-.6),.8,0),1500,'#a9dcd2',34,.8,.6)
    hz=M('haze'); hz.vol(hz.n('ShaderNodeVolumeScatter',i={'Color':'#dff5ee','Density':.010,'Anisotropy':.6})); hz.t.links.remove(hz.out.inputs['Surface'].links[0]); box('hz',(40,12.6,24),(0,Y-6.6,8),hz.m)
    wd=ph.tex('medieval_wood',4,'2k',tint='#7a5236',gain=.55,rough=.8); import bottles
    ids=[i for i in ('absinthe','chartreuse','yellow-chartreuse','fernet','cynar','angostura','peychauds','orange-bitters','jagermeister','benedictine','genepi','suze','strega','creme-de-menthe','mastic','allspice-dram','lavender-bitters','cardamom-bitters','galliano','drambuie','violette','montenegro','px-sherry','blue-curacao') if os.path.exists(f'bt/{i}.png')]
    x0,x1=(at(.47,.4,Y).x,at(1.06,.4,Y).x) if ph_ else (at(.565,.4,Y).x,at(1.03,.4,Y).x); k=0
    for lv in range(pick(5,3)):
        z=zs-.2+lv*2.75; box('sh',(x1-x0,1.3,.16),((x0+x1)/2,Y-.72,z),wd,.02); box('br',(.16,.9,.5),(x0+.3,Y-.6,z-.3),wd,.02); tube('rail',[(x0,Y-1.35,z+.42),(x1,Y-1.35,z+.42)],.022,b)
        x=x0+.55
        while x<x1-.35: 
            sprite(ids[k%len(ids)],(x,Y-.75+rnd.uniform(-.1,.1),z+.09),.80*rnd.uniform(.88,1.05),1.0); k+=1; x+=rnd.uniform(.78,1.05)
        area(((x0+x1)/2,Y-1.3,z+2.45),((x0+x1)/2,Y-.5,z),x1-x0,46,'#ffb060',.12).visible_glossy=False
    # the bench: a still of copper, the armillary, the green work of the night, candles, the books
    cu=brass('cu','#c0683a',.24,True,.8); sx,sy,ss=(1.60,3.9,.66) if ph_ else (3.25,3.9,.88); old=set(bpy.data.objects)
    lathe('pot',spline([(0,.35),(.7,.35),(.95,.6),(1.02,1.0),(.85,1.45),(.5,1.68),(.42,1.72,1),(.42,1.85,1),(.55,1.95),(.62,2.25),(.45,2.6),(.2,2.75),(.16,2.95)],8),cu,96); tube('neck',[(0,0,2.85),(0,0,3.15),(-.35,0,3.42),(-.9,0,3.2),(-1.35,0,2.5),(-1.62,0,1.75)],.13,cu,taper=lambda t:1.25-.7*t)
    for q in(1.70,1.87): lathe('bd',[(.44,q-.05),(.52,q-.05),(.52,q+.05),(.44,q+.05)],b,72)
    for a in range(3): t=a*2.09+.5; tube('leg',[(.75*cos(t),.75*sin(t),.6),(.95*cos(t),.95*sin(t),0)],.05,plain('ir','#15120f',.5,metal=1))
    for a in range(24): t=a*2*pi/24; lathe('rv',[(0,-.03),(.03,0),(0,.03)],b,8,loc=(1.0*cos(t),1.0*sin(t),1.08))
    bpy.context.view_layer.update()
    for q in bpy.data.objects:
        if q not in old: q.matrix_world=Matrix.Translation((sx,sy,0))@Matrix.Scale(ss,4)@q.matrix_world
    flask(sx-1.66*ss,sy,0,.62*ss/.9,'#3fc02a',2.6,'cone'); flame((sx,sy-.1,.02),.30,40)
    if ph_:
        armillary(-1.85,4.1,.72,b); candle((-1.2,4.3,0),.12,.95,45); candle((-.95,4.1,0),.10,.6,35)
    else:
        armillary(-3.9,3.9,.88,b); candle((-2.85,4.2,0),.15,1.25,60); candle((-2.5,4.0,0),.13,.75,45); flask(2.15,4.2,0,.62,'#c9731c',0,'round') ; lathe('rg',spline([(.3,0),(.38,.05),(.3,.10),(.24,.05),(.3,0)],4),wd,40,loc=(2.15,4.2,-.02)); candle((4.75,3.3,0),.15,1.0,60)
    for x in (at(pick(.02,.06),.3,Y).x,at(pick(.44,.53),.3,Y).x): point((x,Y-1.2,zs+pick(4.2,3.6)),300,'#ffa04a',.25).visible_glossy=False
    dress(ph_,b,rnd,zs)
    area((3.6,1.5,4.6),(0,1.5,.3),1.0,95,'#ffb46a'); area((0,-4.5,6),(0,1,0),3,34,'#ffdcb0'); area((sx-1.5,.6,3.2),(sx,sy,1.2),1.0,60,'#ffc284')
    return dict(exposure=.2)
