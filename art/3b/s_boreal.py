from props import *
def build(view):
    ph=view=='phone'; world('#0a1424',.5)
    # birch counter, pale; the hall behind us is warm, the window is not there: a long horizontal opening
    box('bar',(40,8.2,.5),(0,-1.0,-.27),wood('birch','#8f7a60','#d8c6a8',.7,.5,'x',.2,.2,.5),.06)
    fr=wood('pine','#120d0b','#2b1e17',.6,.55,'z',.1); Y=6
    for x in ((-3.05,3.05) if ph else (-8.2,.0+4.9)): box('post',(.34,.4,20),(x,Y,5),fr,.03)
    box('sill',(40,.7,.22),(0,Y,-.05),fr,.03)
    # sky with aurora: tall folded curtains of light
    sk=M('sky'); s=sk.sep(sk.co()); sk.p(col='#000000',em=sk.ramp(sk.math('DIVIDE',s[1],110),[(0,'#20405a'),(.12,'#122a48'),(.6,'#060d20')]),ems=.55); plane('sky',500,260,(0,230,0),sk.m,(pi/2,0,0))
    rnd=random.Random(4); V=[];F=[]
    for q in range(1500): 
        x,z=rnd.uniform(-150,150),rnd.uniform(5,120); r=.06+.16*rnd.random()**8; b=len(V); V+=[(x-r,226,z),(x,226,z-r),(x+r,226,z),(x,226,z+r)]; F.append((b,b+1,b+2,b+3))
    obj('st',V,F,emit('sm','#dfe9ff',2.5),smooth=False)
    def curtain(y,z0,h,ph0,k,col,x0=-140,x1=140):
        n=700; P=[]; 
        for i in range(n+1): x=x0+(x1-x0)*i/n; P.append((x,y+16*sin(x*.03+ph0)+6*sin(x*.085+ph0*2)+2*sin(x*.3),z0+9*sin(x*.031+ph0)+4*sin(x*.075+ph0*3)))
        m=M('aur'); uv=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); ray=m.noise(m.comb(m.math('MULTIPLY',uv[0],110),m.math('MULTIPLY',uv[1],.6),ph0),1,5,.65); big=m.noise(m.comb(m.math('MULTIPLY',uv[0],7),0,ph0),1,2)
        a=m.math('MULTIPLY',m.ramp(uv[1],[(0,0),(.07,1),(.3,.5),(1,0)]),m.math('MULTIPLY',m.ramp(ray,[(.3,.25),(.75,1)]),m.ramp(big,[(.38,.0),(.62,1)]))); c=m.ramp(uv[1],[(0,col),(.35,'#2fbf9a'),(.8,'#5b4fae')])
        e=m.n('ShaderNodeEmission',i={0:c,1:m.math('MULTIPLY',a,k)}); t=m.n('ShaderNodeBsdfTransparent'); ad=m.n('ShaderNodeAddShader',i={0:e.outputs[0],1:t.outputs[0]}); m.t.links.new(ad.outputs[0],m.out.inputs['Surface'])
        o=uvmesh('cu',lambda u,v:(P[int(round(u*n))][0]+v*h*.12,P[int(round(u*n))][1],P[int(round(u*n))][2]+v*h),n,6,m.m); return o
    curtain(170,17 if ph else 10,46 if ph else 26,.6,.85,'#8dffc4'); curtain(200,24 if ph else 15,60 if ph else 34,2.6,.7,'#6ef0c0')
    # snow hills and a black lake that carries the sky
    sn=M('snow'); sn.p(col='#cfdcec',rough=.75,sss=.2,sssr=(.4,.6,1),ssss=.5,nor=sn.bump(sn.noise(sn.co(),.6,8),.3,.4))
    def hill(y,h,seed,w=320,far=1): plane('hill',w,46,(0,y,-4),sn.m,(0,0,0),220,40,lambda x,yy:h*max(0,1-(yy/23)**2)*(.55+.75*noise.noise(Vector((x*.018*far,yy*.02,seed)))+.12*noise.noise(Vector((x*.12,yy*.12,seed)))))
    hill(150,10 if ph else 8,3); hill(108,5 if ph else 4,8)
    lk=M('lake').p(col='#04080e',rough=.07,ior=1.33); lk.p(nor=lk.bump(lk.noise(lk.co(scale=(1,.3,1)),.5,4),.12,.3)); plane('lake',420,90,(0,60,-3.6),lk.m)
    plane('shore',90,9,(0,14,-3.4),sn.m,(0,0,0),120,20,lambda x,y:1.5*(1-(y/4.5)**2)*(.8+.5*noise.noise(Vector((x*.12,y*.2,1)))))
    tr=plain('fir','#070c10',1)
    for q in range(34):
        x=rnd.uniform(-48,48); 
        if abs(x-(0 if ph else -4))<(5 if ph else 9): continue
        y=rnd.uniform(86,96); h=rnd.uniform(4,8.5); V=[];F=[]
        prof=[]
        for j in range(8): t=j/8; prof+=[(h*.17*(1-t)+.05,h*(t)+.2),(h*.10*(1-t),h*(t+.10)+.2)]
        lathe('fir',[(0,0)]+prof+[(0,h)],tr,9,loc=(x,y,-2.6),mod=lambda r,z,a:r*(1+.25*sin(a*4+z*3)))
    # block of cut lake ice with trapped air
    ic=M('block'); v=ic.co(); cr=ic.vor(ic.co(scale=(1,1,.5)),1.5,'DISTANCE_TO_EDGE'); ic.p(col='#eaf6fb',trans=1,ior=1.31,rough=ic.ramp(ic.noise(v,2.2,6),[(.42,.0),(.7,.28)]),nor=ic.bump(ic.noise(v,1.8,4),.3,.06)); d=ic.math('ADD',ic.math('MULTIPLY',ic.ramp(cr,[(0,1),(.02,0)]),5),ic.math('MULTIPLY',ic.ramp(ic.noise(ic.co(scale=(3,3,.8)),1.6,7,.7),[(.55,0),(.72,1)]),1.5)); sc=ic.n('ShaderNodeVolumeScatter',i={'Color':'#dff1fa','Density':d}); ab=ic.n('ShaderNodeVolumeAbsorption',i={'Color':'#7fc4d8','Density':.35}); ic.vol(ic.n('ShaderNodeAddShader',i={0:sc.outputs[0],1:ab.outputs[0]}))
    bx,by=(-1.15,1.5) if ph else (2.0,1.6); cube_ice((1.5,1.2,1.25),(bx,by,.61),(0,0,.32),ic.m,.07,.03); cube_ice((.62,.55,.5),((bx+1.25,by-.45,.245) if ph else (bx-1.35,by-.35,.245)),(0,0,-.4),ic.m,.05,.025)
    candle((1.25,1.35,0) if ph else (-1.15,1.6,0),.21,.62,95)
    # tonight: Aurora, cloudberry amber in thin glass, the only warm thing on the bar but the candle
    vessel('coupe',glass('thin'),liquid('cl','#ee930f',1.9,.05,'#ffd27a'),(0,0,0)); card((0,.62,1.16),1.0,.6,.62,'#ffe0a8'); twist('lemon',(.30,-.2,1.43),2.1,.08,.72,.14,rot=(.35,1.0,.4))
    area((-2.9,2.2,2.6),(0,0,1.0),.5,75,'#cfe6ff',3.2); area((3,1.5,2.5),(0,0,1),.22,40,'#bfe8e0',3); spot((.5,5,3.4),(0,0,1.15),520,'#ffe2b0',16,.5,.25); area((0,-4,5),(0,0,.5),3,26,'#ffd7ad'); area((0,20,30),(0,14,-3),14,1100,'#9fd0d8')
    S_=area((-40,60,70),(0,110,0),30,60000,'#9fc4e8')
    if ph: camera((0,-8.1,1.6),(0,0,.95),58,.6,focus=(0,-.1,1.1))
    else: camera((-1.4,-8.4,2.2),(-1.05,.1,1.22),50,.55,focus=(0,-.1,1.1))
    return dict(exposure=.05)
