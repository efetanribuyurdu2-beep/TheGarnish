from room import *
from s_riviera import stone,maj
F=(1.1,1.05)
def lemons(P,s=1.):
    """a branch heavy with fruit, coming in over us"""
    bk=ph.tex('palm_tree_bark',1.2,'1k',tint='#6a5844',gain=.8); lf=leafmat('ll','#173d14','#3f7a24','#a8c84a',.3,8,.3); rnd=random.Random(3); P=[Vector(p) for p in P]; tube('bough',[tuple(p) for p in P],.07*s,bk,res=8,taper=lambda t:1.25-.8*t); n=len(P)-1
    for k in range(30): t=(k+.5)/30*n; i=min(n-1,int(t)); p=P[i].lerp(P[i+1],t-i); leaf(rnd.uniform(.62,.95)*s,rnd.uniform(.27,.36)*s,lf,tuple(p),(rnd.uniform(-1.2,.2),rnd.uniform(-.6,.6),rnd.uniform(0,6.28)),bend=rnd.uniform(.4,.9),fold=.3)
    for k,(t,dz) in enumerate(((.8,.55),(1.7,.62),(2.35,.5),(2.6,.95),(3.3,.55))):
        if t>n: continue
        i=min(n-1,int(t)); p=P[i].lerp(P[i+1],t-i); tube('stalk',[tuple(p),(p.x+.03,p.y-.05,p.z-dz*s*.45),(p.x+.02,p.y-.08,p.z-dz*s*.7)],.016*s,bk,res=4); e=ph.model('lemon',(0,0,0),0,1); k_=.80*s/e['size'][2]; e.matrix_world=Matrix.Translation((p.x+.02,p.y-.08,p.z-dz*s*.7-.76*s))@Euler((.12*sin(k*2),.15*cos(k*3),k*1.3)).to_matrix().to_4x4()@Matrix.Scale(k_,4)@e.matrix_world
def coast(ph_):
    sk=M('sky'); s=sk.sep(sk.co()); n=sk.noise(sk.co(scale=(.2,2.8,1)),.03,9,.62,.6); g=sk.math('ADD',sk.math('DIVIDE',s[1],250),sk.math('MULTIPLY',sk.math('SUBTRACT',n,.5),.20)); sk.p(col='#000000',em=sk.ramp(g,[(0,'#ffc77a'),(.06,'#ffa477'),(.16,'#f08a92'),(.34,'#a48fc4'),(.7,'#5f86c8')]),ems=1.55); plane('sky',1600,600,(0,520,0),sk.m,(pi/2,0,0))
    sx=pick(-20,-24); lathe('sun',[(0,-.1),(11,-.1),(11,.1),(0,.1)],emit('sun','#ffe0a0',14),96,loc=(sx,500,18)).rotation_euler=(pi/2,0,0)
    wt=M('water'); v=wt.co(scale=(1,.28,1)); wt.p(col='#0d4a68',rough=.09,ior=1.33,nor=wt.bump(wt.math('ADD',wt.noise(v,.45,6,.62),wt.math('MULTIPLY',wt.noise(v,2.2,3),.3)),.6,.55)); plane('sea',1600,500,(0,262,-9),wt.m)
    # the town: houses stacked up the cliff in every colour of ice cream, their lamps just on
    rnd=random.Random(7); cx,cw,ch,cy=pick(20,46),pick(46,78),pick(46,42),230
    def top(x): t=(x-(cx-cw/2))/cw; return ch*max(0,min(1,t*1.25))**.75*(1+.10*noise.noise(Vector((x*.09,1,0))))
    ck=M('cliff'); c=ck.co(); n=ck.noise(ck.co(scale=(1,1,.5)),.16,10,.7); ck.p(col=ck.mix(n,'#5a4a42','#a8967a'),rough=1,nor=ck.bump(n,1,2)); n=90; V_=[]
    for i in range(n+1): 
        x=cx-cw/2+cw*2.4*i/n; h=top(min(x,cx+cw*.42))+(6*noise.noise(Vector((x*.06,3,0)))+max(0,x-cx-cw*.3)*.35)
        for j in range(13): t=j/12; V_.append((x+2.2*noise.noise(Vector((x*.12,t*4,5))),cy+t*46-14*(1-t)+3*noise.noise(Vector((x*.1,t*5,2))),-10+h*t))
    obj('cliff',V_,[(i*13+j,(i+1)*13+j,(i+1)*13+j+1,i*13+j+1) for i in range(n) for j in range(12)],ck.m)
    cols=['#f2d2a4','#e9a98a','#f4e6cc','#dd8468','#f0c27a','#eab8b0','#fbf2e2','#d8a070']; ms=[M('h'+str(k)).p(col=c,rough=1,em=c,ems=.30).m for k,c in enumerate(cols)]; rf=plain('roof','#c0643e',.9,em='#c0643e',ems=.22); wn=emit('wn','#ffc060',5); wd=plain('shut','#4a6a70',.9); gr=leafmat('sc','#1c3418','#466a2c','#7a9a40',.7,2,.2); gp=[]
    for q in range(230):
        x=cx-cw*.44+cw*1.25*rnd.random(); t=rnd.random()**.9*.94; h=top(min(x,cx+cw*.42)); z=-10+h*t; y=cy+t*46-14*(1-t)-2.6; w=rnd.uniform(3.0,5.4); hh=rnd.uniform(3.4,6.2); box('house',(w,5,hh),(x,y,z+hh/2-1),ms[q%8]); 
        if rnd.random()<.55: obj('rf',[(x-w/2-.2,y-2.7,z+hh-1),(x+w/2+.2,y-2.7,z+hh-1),(x+w/2+.2,y,z+hh+.4),(x-w/2-.2,y,z+hh+.4)],[(0,1,2,3)],rf,smooth=False)
        for a in range(max(1,int(w/1.5))):
            for b in range(max(1,int(hh/2.0))): wx=x-w/2+w*(a+.5)/max(1,int(w/1.5)); wz=z-1+hh*(b+.55)/max(1,int(hh/2.0)); obj('w',[(wx-.36,y-2.56,wz-.6),(wx+.36,y-2.56,wz-.6),(wx+.36,y-2.56,wz+.6),(wx-.36,y-2.56,wz+.6)],[(0,1,2,3)],wn if rnd.random()<.20 else wd,smooth=False)
        gp+=[Vector((x+rnd.gauss(0,3.2),y-2.7+rnd.uniform(-.6,.4),z-1+rnd.gauss(0,1.0))) for _ in range(16)]
    scatter('green',gp,gr,2.0,'leaf',8); bx=cx+cw*.16; bz=-10+top(bx)*.40; by=cy+.40*46-14*.6-4; lathe('dome',spline([(4.2,0),(4.1,1.6),(3.2,3.3),(1.6,4.3),(.4,4.7),(.3,5.6),(0,5.9)],6),M('dm').p(col='#3f8a86',rough=.35,coat=.6).m,48,loc=(bx,by,bz+8)); lathe('drum',[(4.3,-1),(4.3,8),(4.5,8),(4.5,8.4)],ms[6],48,loc=(bx,by,bz)); box('camp',(3.4,3.4,17),(bx-7,by,bz+7),ms[2]); lathe('ct',spline([(2.2,0),(1.8,2),(.4,3.6),(0,4.6)],5),M('dm2').p(col='#3f8a86',rough=.35).m,32,loc=(bx-7,by,bz+15.5))
    sl=plain('sail','#fff4e0',.9,em='#ffb880',ems=.35)
    for x,y,k in ((pick(-9,-33),150,1.0),(pick(1,-8),210,.8)): obj('sail',[(x,y,-8+0*k),(x,y,-8+13*k),(x+5.5*k,y,-7.4)],[(0,1,2)],sl,smooth=False); obj('sail2',[(x-.4,y,-7.4),(x-.4,y,-8+11*k),(x-3.6*k,y,-7.4)],[(0,1,2)],sl,smooth=False); obj('hull',[(x-4*k,y,-7.9),(x+6*k,y,-7.9),(x+5*k,y,-9),(x-3*k,y,-9)],[(0,1,2,3)],plain('hl','#5a2a1c',.6),smooth=False)
def build(ph_):
    world('#7a6a86',.45); rnd=random.Random(6); tv=stone('#f0e4cc','#cdb692',.9); box('top',(40,8.4,.34),(0,.7,-.17),tv,.05); box('tiles',(40,.1,.8),(0,-3.42,-.76),maj(),.0)
    with outside(pick(.47,.405)): coast(ph_)
    Y=10; u=pick(.51,.655); w=pick(5.4,7.6); h=pick(9.6,7.0); p,A=arch(u,pick(.585,.575),w,h,Y,56); cx,z0=p.x,p.z; r=w/2; wl=ph.tex('white_plaster_rough_01',6,'2k',tint='#ffb8a0',gain=.98,rough=1,bump=1.5); wall_with(A,Y,wl,deep=1.7,inner=stone('#c9b08a','#a58a66',.7)); vs=stone('#d2b88e','#a58a62',1.1); q=19; zc=z0+h-r
    for i in range(q): a=pi*(i+.5)/q; R=r+.36; box('vo',(.72,.40,2*pi*R/2/q-.04),(cx+R*cos(a),Y-.10+rnd.uniform(-.03,.03),zc+R*sin(a)),vs,.045,(0,-a,0))
    for s in(-1,1):
        for j in range(9): box('vo',(.72,.40,.74),(cx+s*(r+.36),Y-.10+rnd.uniform(-.03,.03),zc-.42-j*.78),vs,.045)
    box('para',(w+2,.6,.9),(cx,Y+1.4,z0-.2),vs,.06)
    # bougainvillea over the arch, more on one side than the other
    bg=M('bou'); s=bg.sep(bg.n('ShaderNodeTexCoord').outputs['UV']); bg.p(col=bg.ramp(s[1],[(0,'#8a0f5a'),(.4,'#e0207e'),(1,'#ff5aa0')]),rough=.55); tr=bg.n('ShaderNodeBsdfTranslucent',i={0:'#ff3f90'}); x=bg.n('ShaderNodeMixShader',i={0:.4,1:bg.b.outputs[0],2:tr.outputs[0]}); bg.t.links.new(x.outputs[0],bg.out.inputs['Surface']); gl=leafmat('bl','#1c3a18','#4a7a2c','#9ab84a',.5,4,.3); F1=[];L1=[]
    for k in range(4200):
        t=rnd.random()**1.5; a=radians(pick(28,12))+t*radians(pick(150,135)); R=r+.35+rnd.gauss(0,.42)*(1.35-t*.8)+.35*noise.noise(Vector((a*5,1,0))); 
        if rnd.random()>(1.05-t*.75): continue
        q=Vector((cx+R*cos(a),Y-.42-abs(rnd.gauss(0,.35)),zc+R*sin(a)-.4*rnd.random()**2)); (F1 if rnd.random()<.62 else L1).append(q)
    for k in range(1500): 
        t=rnd.random(); q=Vector((cx+r+.5+rnd.gauss(0,.40),Y-.45-abs(rnd.gauss(0,.3)),zc+1.2-t**1.3*pick(5.2,4.2))); (F1 if rnd.random()<.6 else L1).append(q)
    scatter('boug',F1,bg.m,.30,'flower',3); scatter('bleaf',L1,gl,.36,'leaf',4); scatter('bfall',[Vector((rnd.uniform(1.6,4.8) if not ph_ else rnd.uniform(1.0,2.2),rnd.uniform(1.8,4.6),.02)) for _ in range(9)],bg.m,.17,'petal',5)
    # lemons from the pergola, a terracotta pot, a bowl
    if ph_: lemons([(-2.9,2.6,5.3),(-2.2,2.5,5.0),(-1.5,2.4,4.75),(-.95,2.3,4.7),(-.5,2.3,4.45)],.78); px,py,pk=1.72,3.9,1.9; bx,by,bk=-1.62,3.6,1.35
    else: lemons([(6.0,2.8,4.7),(5.0,2.7,4.35),(4.2,2.6,4.05),(3.5,2.5,3.9),(2.9,2.5,3.6)],.92); px,py,pk=3.35,4.1,2.2; bx,by,bk=-3.55,3.9,1.9
    stand('potted_plant_01',px,py,h=pk,rot=.6); e=stand('wooden_bowl_01',bx,by,w=bk,rot=.5); H=e['size'][2]*e['k']
    for x,y,z,rr in ((-.26,-.02,.55,.4),(.26,-.10,.55,2.0),(.02,.22,.55,3.3),(.02,-.02,.95,1.1)): stand('lemon',bx+x*bk*.62,by+y*bk*.62,h=.40*bk,z=H*z,rot=rr,tilt=(1.2*sin(rr),1.35))
    l=bpy.data.lights.new('sun','SUN'); l.energy=4.6; l.color=lin('#ffb06a')[:3]; l.angle=.02; so=link(bpy.data.objects.new('sun',l)); so.rotation_euler=(-Vector((-.42,.80,.40))).to_track_quat('-Z','Y').to_euler()
    for o in bpy.context.scene.objects:
        if o.name.split('.')[0] in ('sky','sun','cliff','sail','sail2','sea'): o.visible_shadow=False
    area((pick(-3,-3.5),2.5,5.2),(pick(-3,-5),Y,2.2),2.2,1500,'#ffcf98').visible_glossy=False; area((bx+.8,1.2,3.4),(bx,by,.5),1.0,55,'#ffd9a0'); area((3.8,0,4.6),(3.4,4,1.2),1.2,150,'#ffe0b8'); area((0,-4.5,6),(0,1,0),4,70,'#ffe6c4')
    return dict(exposure=.2)
