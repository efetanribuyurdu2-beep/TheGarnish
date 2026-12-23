from kit import *
import kit
def marble():
    m=M('marble'); v=m.co(rot=(0,0,.5)); w=m.noise(v,.35,4,.55,.3)
    def vein(scale,thr,seed):
        n=m.noise(m.co(rot=(0,0,.7+seed),loc=(seed*3,seed,0),scale=(1,.35,1)),scale,9,.62,1.1); return m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',n,.5)),[(0,1),(thr,0)])
    a=m.math('MULTIPLY',vein(.28,.012,.3),m.ramp(w,[(.42,0),(.62,1)])); b=m.math('MULTIPLY',vein(.9,.007,1.7),.35)
    f=m.math('ADD',a,m.math('MULTIPLY',b,m.ramp(w,[(.5,0),(.7,1)])),clamp=True)
    m.p(col=m.mix(f,m.mix(m.noise(v,2,8),'#050506','#121012'),'#d9cbb4'),rough=m.math('ADD',.055,m.math('MULTIPLY',m.noise(v,1.2,6),.07)),coat=.4,coatr=.03); return m.m
def build(view):
    world('#0b0806',.25)
    box('bar',(40,9,.6),(0,1.5,-.3),marble(),.06)
    # front brass inlay, one line only
    box('inlay',(40,.035,.004),(0,-1.55,.0015),brass('inlay','#d8ab5c',.18))
    # walnut wall with reeds (flutes) and a dark niche
    W=wood('walnut','#1a0c06','#5a3018',.5,.38,'z',.35,.16); y=13
    V=[];F=[];n=1100
    for i in range(n+1):
        x=-22+44*i/n; d=abs(sin(x*pi/.62))**.6*.17; V+=[(x,y-d,-6),(x,y-d,16)]
    F=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; obj('wall',V,F,W)
    # sconce: alabaster half cylinders in a brass frame, warm
    gl=emit('alabaster','#ffa65a',2.2)
    sz,sy=(3.7,y-.75) if view=='phone' else (2.75,12.3)
    for sx in ((-2.2,) if view=='phone' else (3.3,)):
        for k,(w,h) in enumerate([(.62,3.4)]):
            lathe('sc',[(0,-h/2),(w/2,-h/2),(w/2,h/2),(0,h/2)],gl,48,loc=(sx,sy,sz))
        for zz in (-1.85,1.85): lathe('cap',spline([(0,-.1),(.42,-.1,1),(.46,0),(.36,.12,1),(0,.12)],4),brass(),48,loc=(sx,sy,sz+zz))
        for dx in (-.42,.42): box('rod',(.05,.05,3.8),(sx+dx,sy-.05,sz),brass(),.01)
        pl=point((sx,sy-1.45,sz),420,'#ffb06c',.6); pl.visible_glossy=False; pl.data.specular_factor=0; area((sx,y-1.7,sz+2.6),(sx,y,12),1.2,250,'#ffa352')
    # back bar: a brass rail shelf with bottles lost in the dark
    box('shelf',(44,1.6,.16),(0,11.2,1.15),W,.03); box('rail',(44,.05,.05),(0,10.35,1.55),brass(),.02)
    rnd=random.Random(4); cols=[('#7a2a08',6),('#c9812a',3),('#2f4a1a',7),('#d9d3c2',.3),('#4a0f12',7),('#b8741c',3)]
    x=-13
    while x<14:
        if view!='phone' and 2.2<x<4.4: x+=2.2
        c,d=rnd.choice(cols); h=rnd.uniform(2.5,3.5); bottle(h,rnd.uniform(.34,.46),glass('bg',c,d),(x,11.3+rnd.uniform(-.2,.2),1.24),cap=brass() if rnd.random()<.5 else plain('k','#0c0a09',.4),label=plain('lb','#4d4030',.8) if rnd.random()<.5 else None,seg=40); x+=rnd.uniform(1.0,1.6)
    area((0,9.5,8.5),(0,11.4,2),10,160,'#ffb877',1,spread=70)
    # tonight: Hanky Panky in a crystal coupe
    gx,gy=(0,0)
    g,l,i=vessel('coupe',glass('crystal',ior=1.52),liquid('hanky','#cf3410',2.9),(gx,gy,0))
    twist('orange',(gx+.33,gy-.2,1.44),2.1,.085,.78,.15,rot=(.25,1.05,.45)); card((gx,gy+.62,1.18),1.05,.62,.5,'#ffb070')
    # light: a tall warm softbox behind right for the edge, narrow cool-white strip left, a low back light through the drink
    nolight(area((3.2,2.6,2.6),(0,0,1.0),.7,130,'#ffd2a0',3.4),('bar','inlay')); nolight(area((-2.7,1.2,2.2),(0,0,1.0),.28,42,'#fff1de',3.2),('bar','inlay'))
    spot((-1.2,5.6,3.6),(gx,gy,1.15),1500,'#ffbf84',15,.5,.25)
    area((1.2,-3.2,4.5),(.25,0,1.4),1.6,60,'#ffdcb8')
    if view=='phone': camera((0,-7.6,1.9),(0,0,.84),62,.36,focus=(0,-.1,1.2))
    else: camera((-1.3,-9.0,2.15),(-.98,0,.98),64,.3,focus=(0,0,1.2))
    return dict(exposure=.1)
