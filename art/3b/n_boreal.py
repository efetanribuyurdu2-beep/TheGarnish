from room import *
F=(1.3,1.2)
def ice(ph_):
    """the lake itself, cut and brought in: black-green water ice, white cracks standing in it at two depths, strings of frozen bubbles"""
    m=M('lakeice'); v=m.co(); w=m.noise(v,.55,6,.6); q=m.co(rot=(0,0,.4)); s=m.sep(q)
    def net(sc,dx,thr,wob,depth):
        a=m.math('ADD',s[0],m.math('MULTIPLY',m.math('SUBTRACT',m.noise(m.co(loc=(dx,1,0)),1.1,8,.68),.5),wob)); b=m.math('ADD',s[1],m.math('MULTIPLY',m.math('SUBTRACT',m.noise(m.co(loc=(3,dx,0)),1.1,8,.68),.5),wob)); d=m.vor(m.comb(m.math('ADD',a,dx),m.math('MULTIPLY',b,.62),0),sc,'DISTANCE_TO_EDGE'); return m.ramp(d,[(0,1),(thr,.26),(thr*3.2,.06),(thr*7,0)])
    c1=net(.26,0,.012,1.1,0); c2=m.math('MULTIPLY',net(.75,4,.012,.9,1),.45); c3=m.math('MULTIPLY',net(2.2,9,.018,.6,1),.18); cl=m.math('MULTIPLY',m.ramp(m.noise(m.co(loc=(5,5,0)),.8,9,.72),[(.52,0),(.72,1)]),.20)
    bb=m.vor(m.co(),7.5); r=m.n('ShaderNodeSeparateColor',i={0:m.vor(m.co(),7.5,'F1',1)}).outputs[0]; bz=m.ramp(m.noise(m.co(loc=(8,2,0)),.7,3),[(.52,0),(.60,1)]); bu=m.math('MULTIPLY',m.math('MULTIPLY',m.math('LESS_THAN',bb,m.math('MULTIPLY',r,.032)),bz),.8)
    f=m.math('ADD',m.math('ADD',c1,m.math('ADD',c2,c3)),m.math('ADD',cl,bu),clamp=True); m.p(col=m.mix(f,m.mix(w,'#03161c','#0c4450'),'#d8f4f4'),rough=m.math('ADD',.035,m.math('MULTIPLY',f,.16)),ior=1.31,coat=.6,coatr=.02,nor=m.bump(m.noise(v,.9,3),.06,.05),em=m.mix(f,'#0a4a55','#a8f0e8'),ems=m.math('ADD',.05,m.math('MULTIPLY',f,.05))); return m.m
def snowmat():
    sn=M('snow'); v=sn.co(); sn.p(col='#dfe9f6',rough=.7,sss=.2,sssr=(.4,.6,1),ssss=.5,nor=sn.bump(sn.math('ADD',sn.noise(v,.6,8),sn.math('MULTIPLY',sn.noise(v,9,5,.8),.12)),.35,.35)); return sn.m
def hut(hx,hy,z,turn,sn,rnd):
    """a log cabin: round logs crossed at the corners, a snow-laden roof with icicles, a stone chimney smoking, lit windows, a lantern by the door"""
    had=set(bpy.data.objects); lg=[ph.tex('raw_plank_wall',2.2,'1k',tint=t,gain=g,rough=.9,rot=(0,pi/2,k),name='log%d'%k) for k,(t,g) in enumerate([('#6a4530',.75),('#7a5238',.75),('#5c3c2a',.75)])]; dk=plain('hutdk','#1a100a',.9); fr=plain('hutfr','#c9b89a',.7)
    W,D,H,E=4.6,3.6,4.4,.27; n=int(H/(2*E*.93))
    def log(a,b,r,m): d=Vector(b)-Vector(a); o=lathe('log',[(0,0),(r*.8,0),(r,.04),(r*1.03,d.length*.5),(r,d.length-.04),(r*.8,d.length),(0,d.length)],m,20); o.matrix_world=Matrix.Translation(a)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
    for k in range(n):
        q=E+k*2*E*.93; r=E*rnd.uniform(.94,1.06)
        for y in(-D,D): log((-W-.55,y,q),(W+.55,y,q),r,lg[(k*2)%3])
        for x in(-W,W): log((x,-D-.55,q+E*.93),(x,D+.55,q+E*.93),r,lg[(k+1)%3])
    box('hutin',(2*W-.2,2*D-.2,H),(0,0,H/2),dk); top=n*2*E*.93+E; pk=3.5; ov=1.1
    for x in(-W,W):
        for k in range(14): y0=-D-.1+(2*D+.2)*k/14; y1=y0+(2*D+.2)/14-.03; g=lambda y:pk*(1-abs(y)/(D+ov*.55)); obj('gab',[(x-.06,y0,top-.2),(x-.06,y1,top-.2),(x-.06,y1,top+max(0,g(y1))),(x-.06,y0,top+max(0,g(y0))),(x+.06,y0,top-.2),(x+.06,y1,top-.2),(x+.06,y1,top+max(0,g(y1))),(x+.06,y0,top+max(0,g(y0)))],[(0,1,2,3),(7,6,5,4),(0,3,7,4),(1,5,6,2),(3,2,6,7)],lg[k%3],smooth=False)
    R=W+1.0; Q=D+ov; rz=lambda y:top+pk*(1-abs(y)/(D+ov*.55))
    for s_ in(-1,1):
        L=(Q*Q+(rz(0)-rz(Q))**2)**.5; a=math.atan2(rz(0)-rz(Q),Q); box('rafter',(2*R,L,.16),(0,s_*Q/2,(rz(0)+rz(Q))/2),lg[2],.02,rot=(-s_*a,0,0))
        for x in(-R,R): box('barge',(.14,L+.1,.34),(x,s_*Q/2,(rz(0)+rz(Q))/2-.05),lg[0],.02,rot=(-s_*a,0,0))
    def ns(x,y,k): return noise.noise(Vector((x*k+3,y*k,1.7)))
    A,B=R+.10,Q+.14
    def th(x,y): ex=max(0,1-(abs(x)/A)**14); ey=max(0,1-(abs(y)/B)**16); return .74*(ex*ey)**.45*(.86+.42*ns(x,y,.45)+.12*ns(x,y,1.7))
    def ridge_(y): return top+.10+pk*(1-((y*y+.22)**.5-.2)/(D+ov*.55))
    uvmesh('rsnow',lambda u,v:((2*u-1)*A,(2*v-1)*B+(-.16 if v<.5 else .16)*0,ridge_((2*v-1)*B)+th((2*u-1)*A,(2*v-1)*B)-(.0 if 0<v<1 else .10)),120,90,sn)
    uvmesh('runder',lambda u,v:((2*u-1)*A,(2*v-1)*B,ridge_((2*v-1)*B)-.04),4,40,sn)
    ic=M('icicle').p(col='#cfe8f4',rough=.08,ior=1.31,trans=.7,em='#a8d8ea',ems=.10).m
    for s_ in(-1,1):
        for k in range(44): x=rnd.uniform(-R,R); l=.16+.85*rnd.random()**2.4; w=.045+.03*l; lathe('icl',[(0,0),(w,0),(w*.72,-l*.35),(w*.35,-l*.75),(0,-l)],ic,8,loc=(x,s_*(Q+.02),rz(Q)+.10))
    wl=M('wn'); uv=wl.sep(wl.n('ShaderNodeTexCoord').outputs['UV']); wl.p(col='#000000',em=wl.ramp(uv[1],[(0,'#ff9a3a'),(.55,'#ffc870'),(1,'#ff8a2c')]),ems=6.5,rough=1); wl=wl.m
    def window(x,q,w,h,side): # side: -1 the long wall (faces -y), 1 the gable (faces +x)
        def b(nm,dx,dz,sx,sz,m,out,t=.10): (box(nm,(sx,t,sz),(x+dx,-D-E-out,q+dz),m,.012) if side<0 else box(nm,(t,sx,sz),(W+E+out,x+dx,q+dz),m,.012))
        o=uvmesh('pane',(lambda u,v:(x+(u-.5)*w,-D-E-.03,q+(v-.5)*h)) if side<0 else (lambda u,v:(W+E+.03,x+(u-.5)*w,q+(v-.5)*h)),1,1,wl)
        for d in(-1,1): b('wf',d*w/2,0,.13,h+.16,fr,.08); b('wf',0,d*h/2,w+.30,.14,fr,.09); b('shut',d*(w/2+.42),0,.62,h+.10,plain('shut','#7a1f1c',.8),.05,.07)
        b('mu',0,0,.06,h,fr,.07,.06); b('mu',0,h*.12,w,.06,fr,.07,.06); b('wsn',0,-h/2+.12,w+.26,.14,sn,.14,.20)
    window(-2.7,2.2,1.35,1.5,-1); window(2.75,2.2,1.35,1.5,-1); window(0,2.2,1.5,1.5,1); window(0,top+1.15,.8,.8,1)
    box('door',(1.35,.14,2.7),(.05,-D-E-.02,1.40),lg[1],.03); box('dfr',(1.75,.10,.2),(.05,-D-E-.06,2.86),fr,.02); [box('dfr',(.16,.10,2.8),(.05+d*.78,-D-E-.06,1.4),fr,.02) for d in(-1,1)]; box('step',(2.6,1.2,.3),(.05,-D-E-.7,.12),sn,.12)
    lathe('lamp',spline([(0,-.18),(.13,-.12),(.15,.05),(.07,.17),(0,.19)],5),emit('lmp','#ffb45a',30),20,loc=(1.15,-D-E-.32,2.55)); 
    st=ph.tex('castle_wall_slates',1.4,'1k',tint='#c8c4c0',gain=1.5,rough=.95,name='chst'); box('chim',(1.35,1.2,3.4),(-2.0,-.5,rz(.5)+1.0),st,.05); box('chcap',(1.65,1.5,.2),(-2.0,-.5,rz(.5)+2.7),st,.05); box('chsn',(1.6,1.45,.34),(-2.0,-.5,rz(.5)+2.92),sn,.14)
    sm=M('smoke'); uv=sm.sep(sm.n('ShaderNodeTexCoord').outputs['UV']); e=sm.math('MULTIPLY',sm.math('SUBTRACT',1,sm.math('POWER',sm.math('ABSOLUTE',sm.math('SUBTRACT',sm.math('MULTIPLY',uv[0],2),1)),2)),sm.ramp(uv[1],[(0,.75),(.12,.8),(.6,.35),(1,0)])); a=sm.math('MULTIPLY',e,sm.ramp(sm.noise(sm.comb(sm.math('MULTIPLY',uv[0],1.6),sm.math('MULTIPLY',uv[1],5),3),1.6,8,.62),[(.34,0),(.66,1)])); em=sm.n('ShaderNodeEmission',i={0:'#9fbccc',1:.6}); t=sm.n('ShaderNodeBsdfTransparent'); mx=sm.n('ShaderNodeMixShader',i={0:sm.math('MULTIPLY',a,.62),1:t.outputs[0],2:em.outputs[0]}); sm.t.links.new(mx.outputs[0],sm.out.inputs['Surface'])
    c0=rz(.5)+3.0; o=uvmesh('smoke',lambda u,v:(-2.0+(u-.5)*(.9+4.6*v)+3.4*v**1.5,-.5+.6*v,c0+11*v),6,24,sm.m); o.visible_shadow=False
    bpy.context.view_layer.update(); X=Matrix.Translation((hx,hy,z))@Matrix.Rotation(-turn,4,'Z')
    for o in set(bpy.data.objects)-had: o.matrix_world=X@o.matrix_world
    for p,w,r in(((-2.7,-D-2.2,1.9),420,.5),((2.75,-D-2.2,1.9),420,.5),((W+2.4,0,1.9),300,.5),((1.15,-D-1.0,2.5),160,.2)): point(tuple(X@Vector(p)),w,'#ff9a40',r)
def build(ph_):
    world('#0a1626',.5); rnd=random.Random(4); sn=snowmat()
    box('bar',(40,8.6,1.2),(0,.3,-.6),ice(ph_),.10)
    with outside(pick(.47,.395)):
        sk=M('sky'); s=sk.sep(sk.co()); sk.p(col='#000000',em=sk.ramp(sk.math('DIVIDE',s[1],260),[(0,'#2f6070'),(.10,'#17405a'),(.5,'#0a1a3a'),(1,'#050a1c')]),ems=.75); plane('sky',1600,700,(0,620,0),sk.m,(pi/2,0,0)); V_=[];Fc=[]
        for q in range(2600): x,z=rnd.uniform(-330,330),rnd.uniform(12,250); r=.14+.42*rnd.random()**10; b=len(V_); V_+=[(x-r,600,z),(x,600,z-r),(x+r,600,z),(x,600,z+r)]; Fc.append((b,b+1,b+2,b+3))
        obj('stars',V_,Fc,emit('sm','#dfe9ff',3.2),smooth=False)
        def curtain(y,z0,h,p0,k,col,mid,top,x0=-360,x1=360):
            n=900; P=[]
            for i in range(n+1): x=x0+(x1-x0)*i/n; P.append((x,y+40*sin(x*.013+p0)+15*sin(x*.036+p0*2)+5*sin(x*.12),z0+22*sin(x*.012+p0)+9*sin(x*.031+p0*3)))
            m=M('aur'); uv=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); ray=m.noise(m.comb(m.math('MULTIPLY',uv[0],150),m.math('MULTIPLY',uv[1],.6),p0),1,5,.65); big=m.noise(m.comb(m.math('MULTIPLY',uv[0],9),p0,0),1,4)
            a=m.math('MULTIPLY',m.ramp(uv[1],[(0,0),(.06,1),(.28,.5),(1,0)]),m.math('MULTIPLY',m.ramp(ray,[(.3,.25),(.75,1)]),m.ramp(big,[(.36,.0),(.6,1)]))); c=m.ramp(uv[1],[(0,col),(.32,mid),(.8,top)])
            e=m.n('ShaderNodeEmission',i={0:c,1:m.math('MULTIPLY',a,k)}); t=m.n('ShaderNodeBsdfTransparent'); ad=m.n('ShaderNodeAddShader',i={0:e.outputs[0],1:t.outputs[0]}); m.t.links.new(ad.outputs[0],m.out.inputs['Surface']); o=uvmesh('cu',lambda u,v:(P[int(round(u*n))][0]+v*h*.14,P[int(round(u*n))][1],P[int(round(u*n))][2]+v*h),n,6,m.m); o.visible_shadow=False
        curtain(420,pick(52,40),pick(150,95),.6,1.25,'#7dffb8','#22c890','#5a3ac0'); curtain(480,pick(84,58),pick(190,120),2.6,1.0,'#5cf0b0','#1fa8a0','#a03ab8'); curtain(540,pick(40,34),pick(110,70),4.4,.7,'#9affd0','#2fd0a0','#3a50c0')
        def ridge(y,h,sd): 
            V_=[];n=240
            for i in range(n+1): x=-330+660*i/n; z=h*(.45+.55*abs(noise.noise(Vector((x*.011,sd,0))))*1.9+.25*noise.noise(Vector((x*.05,sd,1)))+.06*noise.noise(Vector((x*.25,sd,2)))); V_+=[(x,y,-9),(x,y,-9+z)]
            return V_,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]
        mt=M('mount'); c=mt.co(); n1=mt.noise(mt.co(scale=(1,1,.4)),.10,10,.72); mt.p(col='#000000',em=mt.mix(mt.ramp(mt.math('ADD',n1,mt.math('MULTIPLY',mt.math('SUBTRACT',mt.sep(mt.co())[2],16),.006)),[(.46,0),(.60,1)]),'#12293e','#6f9ab8'),ems=.40,rough=1); obj('mount',*ridge(400,52,3.0),mt.m)
        lk=M('lake').p(col='#061420',rough=.10,ior=1.33); lk.p(nor=lk.bump(lk.noise(lk.co(scale=(1,.25,1)),.16,5),.10,.8)); plane('lake',900,330,(0,235,-9),lk.m)
        plane('shore',420,70,(0,62,-5.6),sn,(0,0,0),160,40,lambda x,y:3.6*max(0,1-(y/35)**2)*(.75+.7*noise.noise(Vector((x*.035,y*.05,1)))))
        gm=plain('spr','#0c2a26',.95,em='#0c2a26',ems=.25)
        def spruce(sd):
            r=random.Random(sd); V1=[];F1=[];V2=[];F2=[]; T=17
            for t in range(T):
                z=.07+.91*(t/T)**.92; R=(.27*(1-t/T)**.85+.012)*r.uniform(.85,1.12); m_=int(13-t*.45)
                for j in range(m_):
                    a=2*pi*(j+r.uniform(-.3,.3))/m_+t*.7; L=R*r.uniform(.72,1.12); w=L*.30+.006; dr=.30*L+.012
                    for V_,F_,dz,k,l0 in((V1,F1,0,1,0),(V2,F2,.008,.80,.18)):
                        b=len(V_)
                        for q,wq in((l0,.25),(.4,1),(.72,.8),(1.0 if dz==0 else .93,.05)):
                            for s_ in(-1,1): V_.append((cos(a)*L*q-sin(a)*w*wq*s_*k,sin(a)*L*q+cos(a)*w*wq*s_*k,z+.05*(1-t/T)-dr*q**1.5+dz-(.012*(1-abs(q-.5)) if s_ else 0)))
                        for i in range(3): F_.append((b+2*i,b+2*i+1,b+2*i+3,b+2*i+2))
            c=obj('spruce',V1,F1,gm,smooth=False); d=obj('snowon',V2,F2,sn,smooth=False); c.hide_render=d.hide_render=True; return c,d
        SP=[spruce(1),spruce(2),spruce(3)]
        def fir(k,x,y,h,rot):
            for o in SP[k%3]: c=o.copy(); link(c); c.hide_render=False; c.matrix_world=Matrix.Translation((x,y,-4.6))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(h,4)
        for k,(u,y,h) in enumerate(pick([(.02,40,.30),(.60,58,.20),(.69,50,.27),(.95,38,.36),(.52,72,.13)],[(.045,44,.30),(.40,56,.22),(.565,46,.34),(.615,60,.22),(.84,52,.27),(.90,44,.36),(.97,48,.30),(.70,76,.14),(.735,82,.12),(.785,78,.15)])): fir(k,at(u,.5,y).x,y,1.3*h*wide(y)/pick(.463,1.6),k*1.3)
        hut(pick(-3.0,-7.9),70,-2.8,pick(.42,.46),sn,rnd)
    # the hall's window: hewn posts, snow on the sill, frost grown into the corners of the glass
    Y=8.5; lg=ph.tex('raw_plank_wall',5,'2k',tint='#5a4032',gain=.6,rough=.9,rot=(0,pi/2,0)); zb=at(.5,pick(.56,.56),Y).z; P=[at(k,.4,Y).x for k in pick((-.02,1.02),(.012,.47,1.0))]
    for x in P: lathe('post',[(.30,zb-3),(.32,zb+3),(.29,zb+7),(.31,zb+16)],lg,40,loc=(x,Y,0),mod=lambda r,z,a:r*(1+.04*sin(a*3+z)))
    z2=at(.5,pick(.03,.035),Y).z; box('beam',(60,.5,.42),(0,Y,z2),lg,.06); box('sill',(60,1.1,.36),(0,Y-.2,zb-.1),lg,.05); plane('ssnow',60,1.0,(0,Y-.1,zb+.08),sn,(0,0,0),300,16,lambda x,y:.26*max(0,1-(y/.5)**2)**.5*(.7+.7*noise.noise(Vector((x*.8,y,2)))+.2*noise.noise(Vector((x*3,y*3,2)))))
    for x0,x1 in zip(P,P[1:]):
        fr=M('frost'); uv=fr.sep(fr.n('ShaderNodeTexCoord').outputs['UV']); ex=fr.math('MINIMUM',uv[0],fr.math('SUBTRACT',1,uv[0])); ez=fr.math('MINIMUM',uv[1],fr.math('MULTIPLY',fr.math('SUBTRACT',1,uv[1]),1.6)); d=fr.math('SQRT',fr.math('MULTIPLY',fr.math('ADD',ex,.01),fr.math('ADD',ez,.01))); n=fr.noise(fr.co(),2.2,10,.78,1.4); a=fr.math('MULTIPLY',fr.ramp(fr.math('ADD',d,fr.math('MULTIPLY',fr.math('SUBTRACT',n,.5),.22)),[(.02,1),(.13,.35),(.2,0)]),.80); t=fr.n('ShaderNodeBsdfTransparent'); tr=fr.n('ShaderNodeBsdfDiffuse',i={0:'#cfe4f2'}); x=fr.n('ShaderNodeMixShader',i={0:a,1:t.outputs[0],2:tr.outputs[0]}); fr.t.links.new(x.outputs[0],fr.out.inputs['Surface']); h=z2-zb; o=uvmesh('pane',lambda u,v:(x0+(x1-x0)*u,Y+.05,zb+h*v),1,1,fr.m); o.visible_shadow=False
    # on the ice: candles in cups of ice, a lantern, a blue-white vase with fir and rowan
    def icecup(x,y,r,h,pw):
        o=[(0,0),(r*.96,0),(r,.05),(r,h*.94),(r*.97,h),(r*.80,h),(r*.77,h*.95),(r*.74,h*.35),(0,h*.32)]; m=M('icup'); c=m.co(); n=m.noise(c,5,8,.7); m.p(col='#e6f6fa',rough=m.math('ADD',.10,m.math('MULTIPLY',n,.25)),trans=1,ior=1.31,nor=m.bump(n,.45,.03),em='#ff9a4a',ems=.10); lathe('icup',spline(o,5),m.m,72,loc=(x,y,0),mod=lambda q,z,a:q*(1+.025*noise.noise(Vector((cos(a)*2,sin(a)*2,z*3+x))))); candle((x,y,h*.34),r*.42,h*.26,1); point((x,y,h*.72),pw,'#ff9c48',r*.4)
    if ph_: icecup(-1.72,3.6,.42,.85,60); icecup(-1.10,4.1,.33,.62,40); vx,vy,vk=1.72,3.8,.86
    else: icecup(-4.45,3.7,.52,1.05,95); icecup(-3.55,4.2,.42,.78,60); icecup(-5.2,4.3,.38,.66,45); vx,vy,vk=3.35,4.0,1.0
    e=stand('antique_ceramic_vase_01',vx,vy,h=1.75*vk)
    fm=[]
    nd=leafmat('needle','#17382a','#3d7a52','#8fc08a',.5,2,.2); bk=plain('tw','#3a2418',.9); rb=M('row').p(col='#c4161c',rough=.22,coat=1,coatr=.05,sss=.1).m
    for k in range(7):
        a=k*.9+.4; d=Vector((cos(a)*.62,sin(a)*.45,1.05+.18*sin(k*2.1))).normalized(); L=(1.25+.35*sin(k*1.7))*vk; p=Vector((vx,vy,1.6*vk)); Q=[p+d*L*t/8+Vector((cos(a),sin(a)*.6,0))*.28*vk*(t/8)**2-Vector((0,0,.16*vk*(t/8)**2)) for t in range(9)]; tube('tw',[tuple(q) for q in Q],.022*vk,bk,res=4)
        for t in range(2,9):
            for j in range(26): b=rnd.uniform(0,2*pi); q=Q[t-1].lerp(Q[t],rnd.random()); n=(d*.7+Vector((cos(b),sin(b),0))+Vector((0,0,.2))).normalized(); fm.append((q,tuple(n)))
        if k%2==0:
            q0=Q[6]
            for j in range(13): o=(rnd.gauss(0,.11)*vk,rnd.gauss(0,.10)*vk-.08,rnd.gauss(-.10,.09)*vk); lathe('ber',spline([(0,-.062),(.05,-.04),(.064,0),(.045,.045),(0,.055)],5),rb,20,loc=(q0.x+o[0],q0.y+o[1],q0.z+o[2]))
    scatter('needles',fm,nd,.20*vk,'leaf',7,.12)
    l=bpy.data.lights.new('moon','SUN'); l.energy=1.1; l.color=lin('#a8d8f0')[:3]; l.angle=.05; mo=link(bpy.data.objects.new('moon',l)); mo.rotation_euler=(-Vector((-.5,-.55,.65))).to_track_quat('-Z','Y').to_euler()
    for o in bpy.data.objects:
        if o.name.split('.')[0] in('beam','post','sill','ssnow'): o.visible_shadow=False
    area((0,Y+4,9),(0,0,.4),7,260,'#6ff0c8',4); area((3.2,.2,4.4),(vx,vy,1.6),1.2,120,'#ffd2a0'); area((-3.5,-1,5),(-1,2,.4),1.6,60,'#ffbe88'); area((0,-4.5,6),(0,1,0),3,26,'#cfe2ff')
    return dict(exposure=.2)
