from props import *
def velvet(c='#4a0714',hi='#c23a44'):
    m=M('velvet'); v=m.co(scale=(1,1,.25)); n=m.noise(v,3,6,.6); lw=m.n('ShaderNodeLayerWeight',i={'Blend':.35}).outputs['Facing']
    m.p(col=m.mix(m.math('MULTIPLY',m.math('POWER',lw,2.2),.55),m.mix(n,c,'#2a030b'),hi),rough=.85,sheen=1,sheenr=.35,sheent='#ff8a80',nor=m.bump(m.noise(m.co(),90,3),.25,.004)); return m.m
def build(view):
    ph=view=='phone'; world('#080403',.2)
    # curtain
    Y=9; V=[];F=[]; nx=900; nz=24
    for j in range(nz+1):
        z=-3+18*j/nz
        for i in range(nx+1):
            x=-17+34*i/nx; f=x*1.55+.55*sin(x*.63)+.35*sin(x*1.7+1); amp=.52+.2*sin(x*.9+2); y=Y+amp*sin(f*2+.08*sin(z*.7))+.12*sin(f*5+z*.12); V.append((x+.18*sin(f*4),y,z))
    F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(nz) for i in range(nx)]; obj('cur',V,F,velvet())
    # round table, tobacco lacquer, thin brass edge
    tw=wood('tw','#160a05','#4a2712',.8,.3,'x',.5,.06); lathe('table',spline([(0,-.18),(3.2,-.18,1),(3.3,-.1),(3.28,0),(3.1,.0,1),(0,0)],6),tw,160,loc=(.2,.9,0)); lathe('edge',spline([(3.29,-.17),(3.36,-.09),(3.31,-.01)],6),brass('b','#b8863c',.25),160,loc=(.2,.9,0))
    # lamp: pleated cherry shade on brass
    lx,ly=(1.28,2.2) if ph else (1.62,2.3); b=brass('lb','#b98a45',.24); lathe('ls',spline([(0,0),(.52,0,1),(.54,.06),(.3,.14),(.09,.3),(.06,.6),(.1,.78),(.06,.95),(.05,1.75),(0,1.76)],8),b,64,loc=(lx,ly,0))
    sh=M('shade'); sh.p(col='#8a2a20',rough=.8,sss=.2); tr=sh.n('ShaderNodeBsdfTranslucent',i={0:'#ff7236'}); mx=sh.n('ShaderNodeMixShader',i={0:.62,1:sh.b.outputs[0],2:tr.outputs[0]}); sh.t.links.new(mx.outputs[0],sh.out.inputs['Surface'])
    lathe('shade',spline([(.98,1.62),(.84,1.95),(.66,2.3),(.46,2.62)],10),sh.m,360,loc=(lx,ly,0),mod=lambda r,z,a:r*(1+.022*abs(sin(a*30)))); lathe('trim',[(.98,1.6),(1.0,1.62),(.99,1.67),(.97,1.66)],b,120,loc=(lx,ly,0)); point((lx,ly,2.05),150,'#ffb878',.14); lathe('bulb',spline([(0,-.16),(.1,-.1),(.12,.02),(.05,.16),(0,.17)],6),emit('bu','#ffc98a',30),24,loc=(lx,ly,2.05))
    # a microphone on the little stage, in one beam
    mx_,my=(-1.55,6.4) if ph else (-.2,6.4); ch=M('chrome').p(col='#b9b3a6',metal=1,rough=.18).m; tube('st',[(mx_,my,-3),(mx_,my,1.0)],.035,ch); 
    lathe('mic',spline([(0,-.55),(.2,-.53),(.3,-.36),(.32,0),(.3,.36),(.18,.54),(0,.57)],8),ch,60,loc=(mx_,my-.05,1.6),mod=lambda r,z,a:r*(1-.10*(abs(sin(z*22))<.35)))
    for a in range(4): tube('rib',[(mx_+.33*cos(a*pi/4),my-.05+.33*sin(a*pi/4),1.3),(mx_+.36*cos(a*pi/4),my-.05+.36*sin(a*pi/4),1.6),(mx_+.33*cos(a*pi/4),my-.05+.33*sin(a*pi/4),1.9)],.02,ch)
    spot((mx_+4,my-3.5,12),(mx_,my+1.5,1.6),16000,'#ffd9a6',17,.35,.25)
    hz=M('haze'); hz.vol(hz.n('ShaderNodeVolumeScatter',i={'Color':'#ffffff','Density':.012,'Anisotropy':.55})); hz.t.links.remove(hz.out.inputs['Surface'].links[0]); box('hz',(34,8.0,16),(0,6.2,6),hz.m)
    # tonight: Bee's Knees, in a teacup, as they had to
    pc=M('porc').p(col='#e9dcc2',rough=.25,coat=1,coatr=.04,sss=.25,sssr=(1,.7,.4),ssss=.12).m; gd=brass('gd','#e0b25c',.14,False,.1)
    cup=spline([(0,.04),(.2,.04),(.235,0),(.26,.03),(.25,.07),(.36,.17),(.47,.36),(.52,.56),(.565,.68)],8)+[(.562,.69),(.552,.692),(.545,.688)]+spline([(.545,.685),(.503,.56),(.452,.365),(.34,.185),(.2,.1),(0,.09)],8)
    lathe('cup',cup,pc,144,loc=(0,0,.09)); lathe('rim',spline([(.563,.655),(.571,.685),(.557,.7),(.543,.688)],5),gd,144,loc=(0,0,.09))
    tube('hd',[(.46,0,.62),(.66,0,.7),(.80,0,.55),(.68,0,.36),(.40,0,.34)],.035,pc,taper=lambda t:1.1-.3*sin(pi*t)); 
    lathe('sau',spline([(0,.03),(.3,.03),(.38,.045),(.62,.1),(.82,.155),(.835,.165),(.82,.17),(.6,.12),(.36,.07),(.28,.055),(0,.055)],8),pc,160,loc=(0,0,.0)); lathe('srim',spline([(.80,.150),(.838,.163),(.815,.176)],5),gd,160)
    ci=spline([(0,.09),(.2,.1),(.34,.185),(.452,.365),(.503,.56),(.545,.685)],8); pour(ci,.575,liquid('bees','#f0b436',1.4,.25,'#ffe08a'),(0,0,.09),men=.012); twist('lemon',(-.10,-.1,.70),1.3,.075,.5,.12,rot=(1.35,.1,.8))
    # a key with its tag: the door
    kx,ky=(-1.05,-.35) if ph else (1.35,-.25); 
    area((-9,4,9),(0,9,3),3,1500,'#ff8a70',3); area((7,4,9),(2,9,3),2,900,'#ffb48a',3); area((-3.2,2.5,3.2),(0,0,.5),.8,95,'#ffb27a',2.4); area((2.8,-3.4,3.6),(0,0,.5),1.6,20,'#ffc89a'); spot((.6,5,4),(0,0,.5),160,'#ff9a6a',22,.6,.3)
    if ph: camera((-.1,-7.8,2.6),(-.03,0,.92),58,.34,focus=(0,-.4,.7))
    else: camera((-1.5,-8.2,3.0),(-1.08,.2,1.0),54,.32,focus=(0,-.4,.7))
    return dict(exposure=.1)
