from props import *
def build(view):
    ph=view=='phone'; world('#0b0d0c',.3)
    w=wood('oak','#23120a','#6d4524',.8,.5,'x',.12,.25,1.6); box('bench',(40,8,.6),(0,1,-.3),w,.05)
    dk=wood('case','#0d0704','#2e1a0d',.7,.5,'x',.2,.2); b=brass('ab','#b98a3e',.28,True,.9)
    # the cabinet: three shelves of jars, each with a paper label; the hour's light comes from a high window on the left
    Y=7.5; box('back',(30,.2,14),(0,Y+1.4,5),dk); rnd=random.Random(5)
    cols=[('#7a3b0c',2.6),('#35541c',3),('#a8801f',1.6),('#5b1420',3),('#1f3f4a',2.4),('#c9c1a4',.4)]
    pap=M('pap'); pap.p(col=pap.mix(pap.noise(pap.co(),4,8),'#7c6a45','#a99565'),rough=.9)
    for lv,z in enumerate((1.3,4.3,7.3)):
        box('sh',(30,1.5,.14),(0,Y+.6,z),dk,.02); box('lip',(30,.05,.05),(0,Y-.15,z+.32),b,.015)
        x=-9.5
        while x<9.5:
            c,d=rnd.choice(cols); hh=rnd.uniform(1.15,1.9); r=rnd.uniform(.36,.5); g=glass('jg',c,d)
            if rnd.random()<.45:
                o=spline([(0,.02),(r*.95,0),(r,.05),(r,hh*.8),(r*.75,hh*.93),(r*.72,hh)],5); lathe('jar',o+[(max(0,a-.03),max(z0,.06)) for a,z0 in reversed(o)],g,48,loc=(x,Y+.5,z+.07)); lathe('lid',spline([(0,hh-.02),(r*.8,hh-.02,1),(r*.82,hh+.08),(r*.3,hh+.16),(.09,hh+.24),(.13,hh+.36),(0,hh+.43)],4),b if rnd.random()<.5 else g,40,loc=(x,Y+.5,z+.07))
                lathe('lb',[(r+.006,hh*.22),(r+.008,hh*.24),(r+.008,hh*.6),(r+.006,hh*.62)],pap.m,48,loc=(x,Y+.5,z+.07))
            else: bottle(hh+.6,r*.8,g,(x,Y+.5,z+.07),neck=.1,cap=plain('cork','#8d6a42',.9),label=pap.m,seg=40)
            x+=rnd.uniform(1.0,1.45)
    # balance: brass column, beam at a slight lean, two pans on chains
    bx,by=(-.75,3.0) if ph else (-1.0,3.0); lathe('base',spline([(0,0),(.62,0,1),(.64,.07),(.5,.14),(.16,.2),(.08,.4),(.06,.9),(.1,1.0),(.06,1.1),(.05,2.6),(.09,2.7),(.04,2.8),(0,2.95)],8),b,64,loc=(bx,by,0))
    lean=.07; Lb=1.05; tube('beam',[(bx-Lb,by,2.66-Lb*lean),(bx-.4,by,2.76),(bx,by,2.72),(bx+.4,by,2.8),(bx+Lb,by,2.66+Lb*lean)],.032,b)
    for s in(-1,1):
        px=bx+s*Lb; pz=2.66+s*Lb*lean; 
        for a in range(3): tube('ch',[(px,by,pz),(px+.42*cos(a*2.09+.4),by+.42*sin(a*2.09+.4),pz-1.35)],.008,b,res=3)
        lathe('pan',spline([(0,-.1),(.25,-.075),(.44,0),(.45,.01),(.25,-.055),(0,-.08)],8),b,72,loc=(px,by,pz-1.35))
    # a retort flask with amber, on its iron ring; and a graduated cylinder whose marks are true (10 ml apart)
    fx,fy=(1.5,2.9) if ph else (1.45,2.3); fl=spline([(0,0),(.3,.02),(.62,.35),(.64,.65),(.42,1.02),(.17,1.22),(.13,1.5),(.13,2.1),(.17,2.16)],8); fi=[(max(0,r-.028),max(z,.03)) for r,z in reversed(fl)]
    lathe('flask',fl+fi,glass('fg'),96,loc=(fx,fy,.5)); pour(sorted(fi,key=lambda p:p[1]),.62,liquid('amb','#d07a14',1.6),(fx,fy,.5))
    lathe('ring',spline([(.42,.0),(.48,.03),(.42,.06),(.38,.03),(.42,0)],4),plain('iron','#1a1816',.5,metal=1),64,loc=(fx,fy,.5))
    for a in range(3): t=a*2.09+.5; tube('leg',[(fx+.42*cos(t),fy+.42*sin(t),.53),(fx+.6*cos(t),fy+.6*sin(t),0)],.03,plain('iron','#1a1816',.5,metal=1))
    if False:
        cx,cy=(.98,.55) if ph else (.92,.75); r=.15; H=1.5; cy_=spline([(0,.02),(.27,0),(.28,.03),(.16,.07),(r,.12),(r,H*.6),(r,H),(r+.02,H+.03)],6); lathe('cyl',cy_+[(max(0,a-.016) if z>.1 else 0,max(z,.12)) for a,z in reversed(cy_)],glass('cg'),72,loc=(cx,cy,0)); 
        ci=[(0,.12),(r-.016,.13),(r-.016,H)]; pour(ci,.13+.52,liquid('lime','#d8e27a',.8),(cx,cy,0),men=.012)
        ink=plain('ink','#f0ead8',.6)
        for k in range(1,11):
            z=.12+k*.125; wd=1.0 if k%5==0 else .55; n=10; V=[(r*1.006*cos(-pi/2-wd/2+wd*i/n),r*1.006*sin(-pi/2-wd/2+wd*i/n),z+q) for q in(-.004,.004) for i in range(n+1)]; o=obj('mk',V,[(i,i+1,n+2+i,n+1+i) for i in range(n)],ink); o.location=(cx,cy,0)
    card((fx,fy+.75,1.0),1.1,1.0,.55,'#ffe3b0')
    # tonight: Last Word
    vessel('coupe',glass('gl'),liquid('lw','#9cc41c',2.0,.12,'#eaf5a0'),(0,0,0)); cherry((.06,-.05,1.05),.115,(.40,-.1,.55)); card((0,.62,1.16),1.0,.6,.6,'#fff0c0')
    area((-6,3.5,7),(0,.5,1),1.8,640,'#e6e4d4',2.6); area((-5.5,3.5,8),(-2,Y,4),2,900,'#cfdcd2',3); area((3.0,1.8,2.2),(0,0,1),.3,48,'#ffca8a',3); spot((1.3,5.2,3.4),(0,0,1.15),650,'#ffd9a0',16,.5,.25); area((4,3,6),(2,Y,3),2,220,'#ffb060'); area((0,-4,5),(0,0,.6),2.5,16,'#e8e4d0')
    if ph: camera((0,-8.1,2.0),(0,0,.92),60,.36,focus=(0,-.1,1.1))
    else: camera((-1.4,-8.5,2.4),(-1.0,.1,1.05),56,.4,focus=(0,-.1,1.1))
    return dict(exposure=.15)
