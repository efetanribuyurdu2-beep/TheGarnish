from props import *
from s_anatolia import linen
def stone(col,dk,sc=1,bl=None):
    m=M('stone'); v=m.co(); n=m.noise(v,1.1*sc,9,.62); po=m.ramp(m.noise(v,11*sc,7,.72),[(.36,0),(.46,1)]); f=m.math('ADD',m.math('MULTIPLY',n,.8),m.math('MULTIPLY',po,.35)); m.p(col=m.mix(m.ramp(n,[(.35,0),(.65,1)]),dk,col),rough=.8,nor=m.bump(f,.55,.06)); return m.m
def maj():
    m=M('maj'); s=m.sep(m.co()); fx=m.math('SUBTRACT',m.math('FRACT',m.math('DIVIDE',s[0],.8)),.5); fz=m.math('SUBTRACT',m.math('DIVIDE',s[2],.8),0); ax=m.math('ABSOLUTE',fx); az=m.math('ABSOLUTE',fz)
    d1=m.math('ADD',ax,az); r=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',fx,fx),m.math('MULTIPLY',fz,fz))); a=m.math('ARCTAN2',fz,fx); fl=m.math('SUBTRACT',r,m.math('ADD',.17,m.math('MULTIPLY',m.math('COSINE',m.math('MULTIPLY',a,4)),.085)))
    blue=m.math('MAXIMUM',m.ramp(fl,[(0,1),(.012,0)]),m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',d1,.42)),[(.03,1),(.042,0)])); yel=m.math('MAXIMUM',m.ramp(r,[(.06,1),(.072,0)]),m.ramp(d1,[(.60,0),(.62,1)])); g=m.math('MAXIMUM',m.ramp(ax,[(.482,0),(.488,1)]),m.ramp(az,[(.482,0),(.488,1)]))
    n=m.noise(m.co(),4,5); c=m.mix(blue,m.mix(n,'#efe7d2','#e2d8bf'),m.mix(n,'#12307f','#2650b0')); c=m.mix(yel,c,'#e0a21c'); c=m.mix(g,c,'#8c7a62'); m.p(col=c,rough=.3,coat=1,coatr=.05,nor=m.bump(m.math('SUBTRACT',m.math('MULTIPLY',n,.3),g),.35,.03)); return m.m
def build(view):
    ph=view=='phone'; world('#6b5a6e',.35)
    tv=stone('#dccbab','#b59c78',.9); box('top',(40,7.1,.34),(0,.05,-.17),tv,.05); box('tiles',(40,.1,.8),(0,-3.42,-.76),maj(),.0)
    # the cellar wall in shadow, one arch, and beyond it the terrace, the sea, the low sun
    Y=6.5; ax=.9 if ph else 1.6; aw=2.3 if ph else 4.3; az=2.7 if ph else 3.0; N=56; wl=stone('#8d7862','#5b4a3c',.6)
    inner=[(ax-aw,-1)]+[(ax+aw*cos(pi-pi*i/N),az+aw*sin(pi-pi*i/N)) for i in range(N+1)]+[(ax+aw,-1)]; k=len(inner)
    ring=lambda sc,y:[(ax+(x-ax)*sc,y,az+(z-az)*sc) for x,z in inner]; V=ring(1,Y)+ring(9,Y)+ring(1,Y+1.6); F=[]
    for i in range(k-1): F+=[(i,i+1,k+i+1,k+i),(i,2*k+i,2*k+i+1,i+1)]
    obj('wall',V,F,wl,smooth=False)
    # voussoirs: the arch stones, each cut and slightly out of line
    rnd=random.Random(6); vs=stone('#b39c7c','#8c7455',1.1); q=17
    for i in range(q):
        a=pi*(i+.5)/q; r=aw+.31; box('vo',(.6,.34,2*pi*r/2/q-.035),(ax+r*cos(a),Y-.08+rnd.uniform(-.02,.02),az+r*sin(a)),vs,.035,(0,-a,0))
    for s in(-1,1):
        for j in range(8): box('vo',(.6,.34,.62),(ax+s*(aw+.31),Y-.08+rnd.uniform(-.02,.02),az-.36-j*.66),vs,.035)
    sk=M('sky'); s=sk.sep(sk.co()); n=sk.noise(sk.co(scale=(.3,2.6,1)),.07,8,.6); g=sk.math('ADD',sk.math('DIVIDE',s[1],100),sk.math('MULTIPLY',sk.math('SUBTRACT',n,.5),.1)); sk.p(col='#000000',em=sk.ramp(g,[(0,'#ffcf8c'),(.07,'#ffb477'),(.17,'#e79a8c'),(.34,'#8a86b4'),(.7,'#3d5a96')]),ems=1.5); plane('sky',500,240,(0,220,0),sk.m,(pi/2,0,0))
    wt=M('sea'); v=wt.co(scale=(1,.3,1)); wt.p(col='#0f3350',rough=.12,ior=1.33,nor=wt.bump(wt.noise(v,.9,6,.6),.6,.4)); plane('sea',600,195,(0,121,-6),wt.m)
    sx=-9 if ph else -30; lathe('sun',[(0,-.1),(3.6,-.1),(3.6,.1),(0,.1)],emit('sun','#ffd08a',7),64,loc=(sx,218,9)).rotation_euler=(pi/2,0,0)
    hz=plain('cape','#6d5a72',1); n=90; V=[]
    for i in range(n+1): t=i/n; V+=[(2+110*t,205,-6),(2+110*t,205,-6+20*t**.6*(1+.3*noise.noise(Vector((t*6,1,0)))+.06*noise.noise(Vector((t*40,2,0)))))]
    obj('cape',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],hz)
    # terrace parapet and one cypress pair
    box('para',(30,.5,1.0),(0,13,-.3),stone('#d9c3a0','#b89a74',.8),.05); cy=leafmat('cyp','#0e1812','#1c2a18','#33421f',.7)
    for x,y,h in ((3.0,15,6.4),(3.9,16.5,5.4)) if ph else ((5.6,15,6.0),(6.7,17,5.0)): lathe('cyp',spline([(0,-1),(.35,-.9),(.62,h*.2),(.5,h*.55),(.22,h*.85),(0,h)],10),cy,40,loc=(x,y,0),mod=lambda r,z,a:r*(1+.22*noise.noise(Vector((cos(a)*3,sin(a)*3,z*2.2)))))
    # linen, two lemons with their leaves
    lx,ly=(-1.12,.75) if ph else (-1.25,.9); citrus('lemon',(lx,ly,.33),.34,(.1,1.42,.5)); citrus('lemon',(lx+.66,ly+.62,.31),.32,(.0,1.5,-.9)); lf=leafmat('ll','#1d3d17','#4d7228','#9bb84a',.35,8,.3); leaf(.72,.34,lf,(lx+.22,ly-.2,.36),(-.15,.2,-2.3),bend=.6); leaf(.6,.28,lf,(lx-.3,ly+.1,.44),(.2,-.1,1.2),bend=.7)
    # tonight: Limoncello Spritz
    vessel('wine',glass('wg'),liquid('sp','#f2c516',1.05,.14,'#fff3a8'),(0,0,0)); im=ice_mat(.5); 
    for i,(x,y,z,s2) in enumerate(((-.16,.06,1.2,.34),(.17,-.05,1.27,.33),(-.02,.12,1.53,.35),(.2,.12,1.62,.3))): cube_ice((s2,s2,s2),(x,y,z),(i*.7,i*1.1+.3,i*.9),im,.04,.012)
    wheel('lemon',.27,.055,(-.2,-.17,1.62),(1.25,.25,.35)); bm=glass('bub',ior=.75)
    for q in range(150):
        z=rnd.uniform(1.02,1.7); I=spline(G.wine['i'],8); r=inner_r(I,z)*.985; a=rnd.uniform(0,2*pi); r=r-rnd.random()**3*.2; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=rnd.uniform(.004,.011),location=(r*cos(a),r*sin(a),z)); bpy.context.object.data.materials.append(bm)
    card((0,.62,1.36),.95,.85,.6,'#fff0c0')
    # light: the sun itself, raking in through the arch over the stone; cool shade from the cellar side; an olive branch's shadow
    for o in bpy.context.scene.objects:
        if o.name.split('.')[0] in ('sky','sun','cape','cyp'): o.visible_shadow=False
    l=bpy.data.lights.new('sun','SUN'); l.energy=4.2; l.color=lin('#ffb877')[:3]; l.angle=.02; so=link(bpy.data.objects.new('sun',l)); so.location=((ax-2.0 if ph else -4),20,8.5); aim(so,(ax-.95,0,.2) if ph else (1.2,0,.2))
    area((-4,-2,4.5),(0,0,.8),2.4,46,'#c9d3ff'); area((3.2,1.0,2.6),(0,0,1.3),.3,34,'#fff1d8',3); area((0,-4.5,6),(0,.5,0),4,40,'#ffe6c4')
    if ph: camera((0,-9.4,1.7),(0,0,1.1),58,.62,focus=(0,-.4,1.4))
    else: camera((-1.7,-9.6,2.5),(-1.3,.1,1.35),52,.58,focus=(0,-.4,1.4))
    return dict(exposure=.25)
