# every drink on the site, one by one: its own glass, colour, ice, foam, bubbles, garnish. Transparent PNG + where it stands.
import sys, json, os, time
from props import *
import kit, fz
from kit import ribbon, peel
D={d['id']:d for d in json.load(open('drinks.json'))}
def s2(c): c=c.lstrip('#'); return [int(c[i:i+2],16)/255 for i in(0,2,4)]
def sc(g,s,h=None):
    h=h or s; return dict(o=[(p[0]*s,p[1]*h)+tuple(p[2:]) for p in g['o']],i=[(p[0]*s,p[1]*h)+tuple(p[2:]) for p in g['i']],level=g['level']*h)
SH=dict(
 coupe=G.coupe,nicknora=G.nick,highball=G.highball,rocks=G.rocks,wine=G.wine,istikan=sc(G.istikan,1.3),orb=sc(G.orb,1.15),beaker=G.beaker,
 shot=dict(o=[(0,.02),(.19,.02),(.215,0),(.23,.02),(.236,.08),(.252,.42),(.28,.86)],i=[(.268,.86),(.238,.42),(.22,.2),(.18,.165),(0,.16)],level=.76),
 flute=dict(o=[(0,.004),(.29,0),(.325,.006),(.328,.016),(.31,.026),(.16,.045),(.055,.08),(.028,.15),(.025,.35),(.028,.56),(.06,.68),(.13,.8),(.205,1.05),(.24,1.4),(.24,1.8),(.218,2.2)],i=[(.208,2.2),(.229,1.8),(.229,1.4),(.194,1.06),(.12,.84),(.05,.745),(0,.73)],level=1.92),
 martini=dict(o=[(0,.004),(.34,0),(.382,.006),(.386,.016),(.37,.026),(.2,.043),(.075,.08),(.034,.15),(.027,.35),(.028,.72),(.04,.8,1),(.565,1.5)],i=[(.553,1.505,1),(.03,.85,1),(0,.845)],level=1.37),
 toddy=dict(o=[(0,.01),(.27,0),(.31,.006),(.313,.02),(.28,.035),(.1,.08),(.06,.13),(.09,.2),(.25,.29),(.33,.43),(.35,.7),(.36,1.3)],i=[(.346,1.3),(.336,.7),(.315,.45),(.23,.33),(.08,.27),(0,.265)],level=1.12),
 flask=dict(o=[(0,.03),(.2,.04),(.42,.18),(.51,.46),(.46,.72),(.3,.92),(.17,1.04),(.145,1.16),(.14,1.44),(.175,1.5)],i=[(.165,1.505),(.128,1.44),(.133,1.16),(.157,1.045),(.29,.905),(.445,.715),(.495,.46),(.41,.195),(.2,.056),(0,.046)],level=.74),
 raki=dict(o=[(0,.02),(.18,.02),(.2,0),(.213,.02),(.216,.06),(.222,.7),(.228,1.42)],i=[(.216,1.42),(.21,.7),(.203,.16),(.17,.115),(0,.11)],level=1.18),
 ryumka=dict(o=[(0,.004),(.2,0),(.232,.006),(.234,.018),(.21,.03),(.08,.06),(.05,.11),(.07,.17),(.17,.25),(.225,.45),(.25,.82)],i=[(.236,.82),(.211,.45),(.155,.27),(.05,.2),(0,.195)],level=.72),
 iceglass=dict(o=[(0,0),(.3,.0),(.325,.03),(.33,.3),(.345,.86),(.335,.89)],i=[(.275,.89),(.262,.84),(.25,.3),(.22,.2),(0,.19)],level=.72),
 snifter=dict(o=[(0,.004),(.31,0),(.35,.006),(.353,.016),(.335,.026),(.19,.043),(.085,.078),(.05,.13),(.047,.2),(.075,.265),(.19,.315),(.36,.44),(.455,.62),(.472,.78),(.43,1.0),(.352,1.2),(.31,1.34)],i=[(.298,1.342),(.34,1.2),(.418,.998),(.459,.78),(.442,.625),(.348,.455),(.18,.335),(.07,.29),(0,.284)],level=.66),
 glencairn=dict(o=[(0,.02),(.2,.02),(.232,0),(.248,.018),(.248,.05),(.215,.105),(.172,.16),(.165,.205),(.2,.265),(.28,.36),(.332,.49),(.33,.6),(.285,.76),(.238,.94),(.222,1.08),(.226,1.2)],i=[(.214,1.202),(.21,1.08),(.226,.94),(.272,.76),(.317,.6),(.318,.495),(.266,.372),(.18,.29),(.08,.258),(0,.254)],level=.68),
 hurricane=dict(o=[(0,.01),(.3,0),(.345,.008),(.35,.02),(.33,.035),(.17,.062),(.075,.1),(.058,.15),(.075,.2),(.17,.26),(.285,.38),(.335,.55),(.325,.74),(.272,.98),(.25,1.16),(.265,1.36),(.325,1.62),(.375,1.8),(.39,1.92)],i=[(.377,1.922),(.362,1.8),(.312,1.62),(.252,1.36),(.237,1.16),(.259,.98),(.312,.74),(.322,.55),(.273,.39),(.16,.28),(.06,.235),(0,.23)],level=1.62),
 beer=dict(o=[(0,.03),(.2,.03),(.235,0),(.262,.012),(.268,.05),(.258,.14),(.262,.3),(.292,.8),(.335,1.35),(.362,1.72),(.366,1.86)],i=[(.354,1.862),(.349,1.72),(.321,1.35),(.277,.8),(.246,.34),(.215,.22),(.15,.18),(0,.175)],level=1.66),
 julep=dict(o=[(0,.02),(.25,.02),(.272,0),(.288,.01),(.29,.035),(.283,.06),(.296,.2),(.35,.7),(.378,.96),(.385,1.04)],i=[(.372,1.042),(.364,.96),(.336,.7),(.283,.2),(.262,.06),(0,.05)],level=.92),
 mug=dict(o=[(0,.0),(.3,.0),(.35,.03),(.38,.12),(.395,.5),(.38,.9),(.385,.93)],i=[(.372,.935),(.367,.9),(.38,.5),(.365,.13),(.3,.03),(0,.03)],level=.82),
 ochoko=dict(o=[(0,.02),(.15,.02),(.165,0),(.18,.02),(.2,.05),(.3,.2),(.335,.44)],i=[(.322,.442),(.285,.21),(.18,.075),(0,.06)],level=.36),
 terracotta=dict(o=[(0,.02),(.2,.02),(.235,.0),(.262,.02),(.265,.05),(.262,.075),(.31,.17),(.365,.36),(.385,.58),(.378,.76),(.392,.85),(.396,.88)],i=[(.366,.885),(.352,.76),(.357,.58),(.337,.37),(.28,.19),(.2,.10),(0,.09)],level=.765),
 kylix=dict(o=[(0,.0),(.28,.0),(.31,.02),(.29,.045),(.12,.09),(.06,.16),(.06,.3),(.1,.38),(.4,.46),(.6,.62),(.65,.8)],i=[(.625,.805),(.575,.64),(.385,.5),(.1,.43),(0,.425)],level=.72),
 fincan=dict(o=[(0,.12),(.12,.12),(.17,.15),(.27,.27),(.318,.42),(.345,.60),(.372,.70)],i=[(.358,.702),(.331,.60),(.304,.42),(.255,.285),(.155,.17),(0,.15)],level=.635),
 teacup=dict(o=[(0,.13),(.2,.13),(.235,.09),(.26,.12),(.25,.16),(.36,.26),(.47,.45),(.52,.65),(.565,.77)],i=[(.545,.775),(.503,.65),(.452,.455),(.34,.275),(.2,.19),(0,.18)],level=.665),
 coconut=dict(o=[(0,.03),(.2,.05),(.45,.2),(.585,.5),(.55,.8),(.5,.9)],i=[(.41,.905),(.47,.78),(.495,.5),(.37,.26),(.15,.14),(0,.13)],level=.78),
 kuksa=dict(o=[(0,.0),(.2,.0),(.3,.03),(.45,.2),(.5,.42),(.49,.56)],i=[(.44,.565),(.45,.42),(.4,.23),(.25,.09),(0,.08)],level=.47),
 pineapple=dict(o=[(0,.0),(.25,.0),(.38,.1),(.5,.45),(.51,.85),(.44,1.25)],i=[(.36,1.26),(.4,1.0),(.4,.6),(.3,.4),(0,.36)],level=1.13),
 tiki=dict(o=[(0,.0),(.3,.0),(.335,.02),(.35,.1),(.35,.7),(.345,1.3),(.35,1.52)],i=[(.31,1.52),(.3,1.3),(.3,.4),(.27,.12),(0,.1)],level=1.36),
 masu=None)
CREMA={'pour-espresso','pour-turkish','espresso-martini','carajillo','freddo-espresso','kahve-fali','dark-matter','caffe-corretto','cafe-bombon'}
CLEAR={'coupe','nicknora','highball','rocks','wine','istikan','orb','beaker','shot','flute','martini','toddy','flask','raki','ryumka','iceglass','snifter','glencairn','hurricane','beer'}
DENS=.85; CRUSH=False; HAZE=False; FADE=None; MILK=.30
# poured to be seen in two colours, as their recipes say: what sinks, what floats (bottom, top, where the change begins and ends)
FADES={'tequila-sunrise':('#b8141f','#f2952c',.02,.52),'dark-n-stormy':('#e9bd72','#5c260c',.42,.96),'white-russian':('#2e140a','#f0dcc0',.50,.74),'bramble':('#efe8dc','#6b0f34',.30,1.0),'queens-park-swizzle':('#efd9a4','#a63a18',.66,1.0)}
def drinkmat(c,L,op,cream,world_):
    """absorption solved so that the site's own colour comes out at this glass's mean path"""
    up=lambda m:m.ramp(m.math('DIVIDE',m.math('SUBTRACT',m.sep(m.co())[2],FADE[4]),FADE[5]),[(FADE[2],0),((FADE[2]+FADE[3])/2,.5),(FADE[3],1)])
    if op and not HAZE and (cream or sum(w*x for w,x in zip((.3,.59,.11),s2(c)))>.42):
        g=sum(s2(c))/3; c='#%02x%02x%02x'%tuple(int(255*max(0,min(1,g+(x-g)*1.35))) for x in s2(c)) # the film's curve washes a pale drink out
        m=M('milk'); m.p(col=m.mix(up(m),FADE[0],FADE[1]) if FADE else c,rough=.18,sss=.9,sssr=(1,.8,.6),ssss=.12,coat=.6,coatr=.03,em=m.mix(up(m),FADE[0],FADE[1]) if FADE else c,ems=MILK); return m.m
    T=lambda c:[-math.log(max(.006,min(.97,x**2.25*max(max(s2(c)),.3)**-.95)))/L for x in s2(c)]
    fine=HAZE and not CRUSH; v=s2(c)
    if fine: c='#%02x%02x%02x'%tuple(int(255*max(0,min(1,max(v)+(x-max(v))*1.25))) for x in v); v=s2(c) # a cloudy sparkling drink is seen by its own colour, not as a grey mist
    t=T(c); d=max(max(t),.02,*(max(T(x)) for x in(FADE or())[:2]))*((.6 if CRUSH else .95/DENS**.8) if HAZE else 1 if op else DENS)
    m=M('drink').p(col='#ffffff',trans=1,rough=0,ior=1.345); hue=lambda t:tuple(max(0,1-a/d) for a in t)+(1,); col=hue(t); tint=m.mix(up(m),FADE[0],FADE[1]) if FADE else c
    m.t.links.new(m.math('SUBTRACT',1.345,m.math('MULTIPLY',m.n('ShaderNodeAttribute',attribute_name='cav').outputs['Fac'],.262)),m.b.inputs['IOR']); CRUSH and m.p(rough=m.math('MULTIPLY',m.n('ShaderNodeAttribute',attribute_name='cav').outputs['Fac'],.05)); ab=m.n('ShaderNodeVolumeAbsorption',i={'Density':d}); ab.inputs['Color'].default_value=col
    if FADE: m.set(ab,'Color',m.mix(up(m),hue(T(FADE[0])),hue(T(FADE[1]))))
    if fine: m.vol(m.n('ShaderNodeAddShader',i={0:m.n('ShaderNodeAddShader',i={0:ab.outputs[0],1:m.n('ShaderNodeVolumeScatter',i={'Color':tint,'Density':.1*min(1,max(0,(max(v)-.2)/.3)),'Anisotropy':.6}).outputs[0]}).outputs[0],1:m.n('ShaderNodeEmission',i={'Color':tint,'Strength':1.1*GLOW/L}).outputs[0]}))
    elif op or max(v)-min(v)<.0: sc_=m.n('ShaderNodeVolumeScatter',i={'Color':tint,'Density':1.5 if HAZE else 7,'Anisotropy':.55 if HAZE else .2}); m.vol(m.n('ShaderNodeAddShader',i={0:ab.outputs[0],1:sc_.outputs[0]}))
    else: m.vol(m.n('ShaderNodeAddShader',i={0:ab.outputs[0],1:m.n('ShaderNodeEmission',i={'Color':tint,'Strength':GLOW/L}).outputs[0]}))
    return m.m
def crackle(name,base,dark,s=9,rough=.3,**k):
    m=M(name); v=m.co(); m.p(col=m.mix(m.ramp(m.noise(v,s,6,.7),[(.35,0),(.7,1)]),dark,base),rough=rough,**k); return m
def decal(m,name,n,z0,z1,turn=0,once=False,out=True):
    """a picture (mo/<name>.png) round a turned vessel n times between z0 and z1: its colour and where it is"""
    s=m.sep(m.co()); a=m.math('DIVIDE',m.math('ADD',m.math('ARCTAN2',s[1],s[0]),pi/2+turn),2*pi); u=m.math('MULTIPLY',a,n); v=m.math('DIVIDE',m.math('SUBTRACT',s[2],z0),z1-z0)
    if once: u=m.math('ADD',u,.5)
    im=bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'mo',name+'.png'),check_existing=True); t=m.n('ShaderNodeTexImage',image=im,interpolation='Cubic',extension='EXTEND' if once else 'REPEAT'); m.set(t,0,m.comb(u,v,0))
    on=m.math('MULTIPLY',m.math('GREATER_THAN',v,0),m.math('LESS_THAN',v,1))
    if once: on=m.math('MULTIPLY',on,m.math('MULTIPLY',m.math('GREATER_THAN',u,0),m.math('LESS_THAN',u,1)))
    nr=m.sep(m.n('ShaderNodeNewGeometry').outputs['True Normal']); on=m.math('MULTIPLY',on,m.math('GREATER_THAN',m.math('ADD',m.math('MULTIPLY',nr[0],s[0]),m.math('MULTIPLY',nr[1],s[1])),0)) if out else on
    return t.outputs[0],m.math('MULTIPLY',t.outputs[1],on)
def gilt(o,name,n,z0,z1,col='#e2b04e',turn=0,once=False):
    """gold leaf fired onto clear glass: a skin a hair outside it, gold where the picture is, nothing elsewhere"""
    m=M('gilt'); c,a=decal(m,name,n,z0,z1,turn,once,False); m.p(col=col,metal=.62,rough=.34,em='#d9962e',ems=.16,nor=m.bump(m.noise(m.co(),60,3),.12,.004)); t=m.n('ShaderNodeBsdfTransparent'); x=m.n('ShaderNodeMixShader',i={0:a,1:t.outputs[0],2:m.b.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface'])
    P=sorted([p for p in o if z0-.03<p[1]<z1+.03],key=lambda p:p[1]); k=lathe('gilt',[(r+.0025,z) for r,z in P],m.m,160); k.visible_shadow=False; return k
def body(shape,g):
    """opaque vessels"""
    if g: o=spline(g['o'],10); i=spline(g['i'],8); (a,b),(c,d)=o[-1],i[0]; rim=[(a+(c-a)*(.5-.5*cos(pi*t/6)),b+.012*sin(pi*t/6)) for t in range(1,6)]
    mod=None; seg=160
    if shape=='mug':
        mt=M('cu'); v=mt.co(); ham=mt.vor(mt.co((1,1,1.12)),8.2); age=mt.ramp(mt.noise(v,2.6,6,.7),[(.42,0),(.78,.6)]); z=mt.sep(v)[2]; ins=mt.math('GREATER_THAN',.374,mt.math('SQRT',mt.math('ADD',mt.math('MULTIPLY',mt.sep(v)[0],mt.sep(v)[0]),mt.math('MULTIPLY',mt.sep(v)[1],mt.sep(v)[1]))))
        mt.p(col=mt.mix(age,'#f0a07a','#a5512e'),metal=1,rough=mt.math('ADD',.11,mt.math('MULTIPLY',age,.16)),nor=mt.bump(mt.math('MULTIPLY',mt.math('MULTIPLY',ham,ham),mt.ramp(mt.math('DIVIDE',z,.95),[(.04,0),(.12,1),(.88,1),(.95,0)])),.5,.032)); mt=mt.m
        br=brass('br','#e6b45c',.15,False,.2); tube('h',[(.375,0,.765),(.52,0,.815),(.66,0,.76),(.715,0,.60),(.66,0,.42),(.52,0,.30),(.375,0,.245)],.031,br,taper=lambda t:1.12-.30*sin(pi*t))
        for z_ in(.765,.245): o_=ball((.392,0,z_),.052,br,3); o_.scale=(.35,1,1)
        lathe('rm',[(.379+.012*cos(q*pi/7),.936+.012*sin(q*pi/7)) for q in range(15)],br,160)
    elif shape=='julep':
        # silver, its beaded bands, frosted by the ice inside: the breath thins out towards the rim and the foot
        m=M('ag'); v=m.co(); z=m.sep(v)[2]; fr=m.math('MULTIPLY',m.ramp(m.math('ADD',m.math('DIVIDE',z,1.04),m.math('MULTIPLY',m.math('SUBTRACT',m.noise(v,5,5),.5),.16)),[(.1,.1),(.24,1),(.72,1),(.86,.05)]),m.ramp(m.noise(v,34,4),[(.3,.7),(.7,1)]))
        dr=m.ramp(m.vor(v,46),[(.0,1),(.16,.75),(.24,0)]); m.p(col=m.mix(fr,'#d6d2cb','#e6eaec'),metal=m.math('SUBTRACT',1,m.math('MULTIPLY',fr,.12)),rough=m.math('ADD',.09,m.math('MULTIPLY',fr,m.math('SUBTRACT',.24,m.math('MULTIPLY',dr,.2)))),nor=m.bump(m.math('MULTIPLY',dr,fr),.35,.006)); mt=m.m
        sv=brass('sv','#d9d4cb',.14,False,.2)
        for z_,r_ in((.955,.379),(.085,.286)):
            for dz in(-.026,.026): lathe('bd',[(r_-.004,z_+dz-.008),(r_+.006,z_+dz),(r_-.004,z_+dz+.008)],sv,128)
            for q in range(74): a_=2*pi*q/74; ball((r_*cos(a_),r_*sin(a_),z_),.0145,sv,2)
    elif shape=='ochoko':
        # white porcelain, a sea of waves in cobalt between two rings, a gold-mended rim
        m=M('po'); c,a=decal(m,'seigaiha',9,.075,.315); z=m.sep(m.co())[2]; w=m.mix(m.ramp(m.math('DIVIDE',z,.44),[(0,0),(.135,0),(.14,1),(.17,1),(.175,0),(.71,0),(.715,1),(.745,1),(.75,0),(.80,0),(.803,1),(.812,1),(.815,0)],'CONSTANT'),'#f3efe6','#21397a')
        m.p(col=m.mix(a,w,m.mix(m.ramp(m.noise(m.co(),9,4),[(.35,0),(.7,.35)]),c,'#e9e6e0')),rough=.16,coat=1,coatr=.03,sss=.12,ssss=.03); mt=m.m; R=g['i'][0][0]; lathe('rm',spline([(a_-.003,b_-.012),(a_+.004,b_),(a_-.007,b_+.011),(c_-.001,b_)] if 0 else [(R+.010,.428),(R+.0165,.44),(R+.006,.4545),(R-.002,.443)],5),brass('gd','#e0b25c',.16,False,.15),144)
    elif shape=='terracotta':
        # turned clay, its rings under the fingers, and a band of tin glaze with lemons painted on it
        m=M('tc'); v=m.co(); s_=m.sep(v); c,a=decal(m,'majolica',5,.30,.70); clay=m.mix(m.ramp(m.noise(v,7,6,.7),[(.35,0),(.7,1)]),'#a9502a','#cb7444'); clay=m.mix(m.ramp(m.vor(v,60),[(0,.55),(.12,0)]),clay,'#7c3216')
        turn=m.math('SINE',m.math('ADD',m.math('MULTIPLY',s_[2],210),m.math('MULTIPLY',m.noise(v,3,2),3))); up=m.math('GREATER_THAN',s_[2],.845); gz=m.math('MAXIMUM',a,up); glz=m.mix(up,m.mix(m.ramp(m.noise(v,14,4),[(.4,0),(.8,.22)]),c,'#fff8e8'),'#1f4296')
        m.p(col=m.mix(gz,clay,glz),rough=m.math('SUBTRACT',.82,m.math('MULTIPLY',gz,.68)),coat=m.math('MULTIPLY',gz,1),coatr=.04,nor=m.bump(m.math('ADD',m.math('MULTIPLY',turn,m.math('SUBTRACT',.5,m.math('MULTIPLY',gz,.42))),m.math('MULTIPLY',gz,2.4)),.35,.006)); mt=m.m
    elif shape=='kylix':
        m=M('ky'); c,a=decal(m,'kylix',9,.515,.765); sl=m.noise(m.co(),6,5,.6); m.p(col=m.mix(a,m.mix(sl,'#0b0808','#1d1310'),m.mix(m.ramp(m.noise(m.co(),13,4),[(.35,0),(.75,1)]),'#d9743a','#b9562a')),rough=m.math('ADD',.20,m.math('MULTIPLY',a,.28)),coat=.6,coatr=.08,nor=m.bump(m.math('SUBTRACT',1,a),.2,.004)); mt=m.m
        rd=plain('kr','#c8642c',.4); lathe('kr',[(.0615+.006*cos(q*pi/5),.165+.010*sin(q*pi/5)) for q in range(11)],rd,96)
        for sg in(-1,1): tube('h',[(sg*.56,0,.62),(sg*.78,-.1,.68),(sg*.92,-.06,.80),(sg*.92,.06,.80),(sg*.78,.1,.68),(sg*.56,.02,.62)],.032,plain('kh','#0d0a09',.28))
    elif shape=='fincan':
        # Kutahya porcelain, painted with tulips and carnations, in a pierced brass zarf
        m=M('porc'); c,a=decal(m,'iznik',7,.415,.680); m.p(col=m.mix(a,'#f6f0e2',m.mix(m.ramp(m.noise(m.co(),16,4),[(.4,0),(.8,.18)]),c,'#ffffff')),rough=.14,coat=1,coatr=.02,sss=.12,sssr=(1,.8,.6),ssss=.03,nor=m.bump(a,.12,.004)); mt=m.m
        gd=brass('gd','#e0b25c',.16,False,.15); R=g['i'][0][0]; lathe('rm',spline([(a_-.0025,b_-.018),(a_+.006,b_),(a_-.007,b_+.012),(R-.001,b_)] if 0 else [(R+.0095,.682),(R+.0205,.70),(R+.007,.714),(R-.002,.702)],5),gd,144)
        zf=brass('zarf','#d9a44c',.2,False,.55); T=[(.150,.115),(.205,.165),(.262,.235),(.302,.315),(.326,.40)]; zr=lambda z:inner_r(spline(T,8),z)
        lathe('zft',spline([(0,.0),(.205,.0),(.238,.012),(.240,.026),(.215,.040),(.12,.052),(.062,.070),(.050,.088),(.085,.100),(.150,.112),(.156,.120),(.150,.128),(.06,.122),(0,.118)],7),zf,160)
        for z_ in(.128,.402): lathe('zr',[(zr(z_)+.013*cos(q*pi/6)+.003,z_+.011*sin(q*pi/6)) for q in range(13)],zf,160)
        for z_ in(.232,): lathe('zr',[(zr(z_)+.007*cos(q*pi/5)+.004,z_+.007*sin(q*pi/5)) for q in range(11)],zf,160)
        N=18
        for q in range(N):
            for d_ in(-1,1):
                P=[]; 
                for k in range(15): t=k/14; z_=.128+(.402-.128)*t; a_=2*pi*q/N+d_*t*2*pi/N*1.5; r_=zr(z_)+.010; P.append((r_*cos(a_),r_*sin(a_),z_))
                tube('zw',P,.0066,zf,4)
            a_=2*pi*(q+.5)/N; r_=zr(.402)+.012; P=[]
            for k in range(9): b_=pi*k/8; w_=pi/N*.98*cos(b_); P.append((r_*cos(a_+w_),r_*sin(a_+w_),.405+.040*sin(b_)))
            tube('zs',P,.0068,zf,4); ball((r_*cos(a_),r_*sin(a_),.454),.0105,zf,2)
            for z_ in(.215,.31): ball(((zr(z_)+.014)*cos(a_+(0 if z_<.3 else pi/N)),(zr(z_)+.014)*sin(a_+(0 if z_<.3 else pi/N)),z_),.0105,zf,2)
        lathe('zin',[(zr(.13+k*.03)-.004,.13+k*.03) for k in range(9)],plain('zi','#3a1410',.6),96)
    elif shape=='teacup':
        # ivory porcelain of 1927: a black band with gold suns, the bee on its side, gold where lips and fingers go
        m=M('porc'); c,a=decal(m,'deco',13,.560,.735); e,f=decal(m,'bee',8.2,.285,.545,0,True); iv=m.mix(a,'#f2e8d2','#120f0e'); au=m.math('MAXIMUM',m.math('MULTIPLY',a,m.math('GREATER_THAN',m.sep(c)[0],.4)),f); m.p(col=m.mix(au,iv,'#e3b254'),metal=au,rough=m.math('ADD',.13,m.math('MULTIPLY',au,.08)),coat=m.math('SUBTRACT',1,m.math('MULTIPLY',au,.7)),coatr=.02,sss=m.math('MULTIPLY',m.math('SUBTRACT',1,m.math('MAXIMUM',a,au)),.15),sssr=(1,.7,.4),ssss=.03); mt=m.m
        gd=brass('gd','#e0b25c',.16,False,.15); R=g['i'][0][0]; (a_,b_),(c_,d_)=o[-1],i[0]; lathe('rm',spline([(a_-.004,b_-.018),(a_+.007,b_),(a_-.008,b_+.016),(c_-.001,b_)],5),gd,144)
        tube('hd',[(.46,0,.71),(.66,0,.79),(.80,0,.64),(.68,0,.45),(.40,0,.43)],.035,gd,taper=lambda t:1.1-.3*sin(pi*t))
        n=M('sau'); s_=n.sep(n.co()); r_=n.math('SQRT',n.math('ADD',n.math('MULTIPLY',s_[0],s_[0]),n.math('MULTIPLY',s_[1],s_[1]))); an=n.math('ARCTAN2',s_[1],s_[0]); q=n.math('DIVIDE',r_,.85); ring=n.ramp(q,[(0,0),(.70,0),(.705,1),(.925,1),(.93,0)],'CONSTANT'); ray=n.math('GREATER_THAN',n.math('COSINE',n.math('MULTIPLY',an,36)),.35); gl=n.math('MAXIMUM',n.math('MULTIPLY',n.ramp(q,[(0,0),(.745,0),(.75,1),(.885,1),(.89,0)],'CONSTANT'),ray),n.ramp(q,[(0,0),(.66,0),(.665,1),(.68,1),(.685,0)],'CONSTANT'))
        n.p(col=n.mix(gl,n.mix(ring,'#f2e8d2','#120f0e'),'#e3b254'),metal=gl,rough=.15,coat=.8,coatr=.02); lathe('sau',spline([(0,.03),(.3,.03),(.38,.045),(.62,.1),(.82,.155),(.835,.165),(.82,.17),(.6,.12),(.36,.07),(.28,.055),(0,.055)],8),n.m,192); lathe('sr',spline([(.80,.150),(.838,.163),(.815,.176)],5),gd,192)
    elif shape=='coconut':
        m=M('coco'); v=m.co(scale=(1,1,.35)); n=m.noise(v,22,6,.75,1.2); m.p(col=m.ramp(n,[(.3,'#1f1209'),(.55,'#51331b'),(.8,'#8d6a42')]),rough=m.math('ADD',.42,m.math('MULTIPLY',n,.3)),coat=.35,coatr=.25,nor=m.bump(n,.7,.02)); mt=m.m; fl=M('fl').p(col='#f4efe2',rough=.45,sss=.5,ssss=.1).m
        lathe('fl',spline([(.505,.9),(.47,.925),(.41,.91),(.465,.78),(.49,.5),(.36,.27),(.15,.15),(0,.14)],8),fl,120); lathe('ring',spline([(.3,.0),(.36,.03),(.3,.1),(.24,.05),(.3,0)],6),wood('rw','#4a2d14','#8a5e32',1.5,.6),80); mod=lambda r,z,a:r*(1+max(0,min(1,(.86-z)/.25))*(.012*sin(a*3)+.006*noise.noise(Vector((cos(a)*9,sin(a)*9,z*3))))); i=[]; rim=[(.488,.912),(.46,.916)]
    elif shape=='kuksa':
        # birch burl, hollowed with a knife: reindeer and stars burnt round it, a reindeer-hide thong through the handle
        m=M('ku'); v=m.co(); w=m.noise(m.co((1.1,2.2,2.2)),1.5,4,.55,2.6); fine=m.noise(m.co((3,26,26)),2,4,.7,.6); eye=m.vor(v,5.5); f_=m.math('ADD',m.math('MULTIPLY',w,.72),m.math('MULTIPLY',fine,.2)); col=m.ramp(m.math('ADD',f_,m.math('MULTIPLY',m.ramp(eye,[(0,1),(.16,0)]),-.16)),[(.26,'#7a4a24'),(.44,'#b17c46'),(.62,'#d9ab70')]); c,a=decal(m,'kuksa',4.6,.185,.475); a=m.math('MULTIPLY',a,m.math('GREATER_THAN',m.math('SUBTRACT',.53,m.math('SQRT',m.math('ADD',m.math('MULTIPLY',m.sep(v)[0],m.sep(v)[0]),m.math('MULTIPLY',m.sep(v)[1],m.sep(v)[1])))),0))
        burn=m.math('MULTIPLY',a,m.ramp(m.noise(v,22,3),[(.25,.72),(.6,1)])); facet=m.vor(m.co((1,1,1.4)),7.5); m.p(col=m.mix(burn,col,'#24120a'),rough=m.math('ADD',.36,m.math('MULTIPLY',burn,.4)),coat=.35,coatr=.2,nor=m.bump(m.math('SUBTRACT',m.math('MULTIPLY',facet,.35),m.math('MULTIPLY',burn,.5)),.3,.012)); mt=m.m
        h_=uvmesh('hd',lambda u,q:((lambda t,a_:(.44+.52*t+.02*cos(a_),(.115+.045*sin(pi*min(1,t*1.15))-.075*max(0,t-.8)/.2)*cos(a_),.455-.10*t*t+(.045-.012*t)*sin(a_)))(q,2*pi*u)),40,40,mt); fixn(h_); obj('hc',[(.96+.02*0,0,.355)]+[(.96+.02*cos(2*pi*k/40),.085*cos(2*pi*k/40),.355+.033*sin(2*pi*k/40)) for k in range(40)],[(0,k+1,(k+1)%40+1) for k in range(40)],mt)
        co_=lathe('ho',[(0,-.2),(.042,-.2),(.042,.2),(0,.2)],plain('dk','#1b100a'),30,loc=(.82,0,.41)); mo_=h_.modifiers.new('h','BOOLEAN'); mo_.operation='DIFFERENCE'; mo_.solver='EXACT'; mo_.object=co_; me_=fz.real(h_); h_.modifiers.clear(); h_.data=me_; bpy.data.objects.remove(co_)
        th=plain('thong','#5a2c18',.7); tube('tg',[(.82,.0,.46),(.80,-.10,.44),(.86,-.17,.34),(.95,-.19,.18),(.99,-.17,.05),(.95,-.20,.015),(.87,-.24,.012),(.80,-.27,.012)],.0125,th); tube('tg',[(.82,.0,.35),(.85,-.08,.33),(.92,-.15,.27),(.985,-.19,.13),(1.03,-.21,.03),(1.0,-.26,.013),(.93,-.31,.012)],.0125,th); ball((.915,-.172,.262),.026,plain('ant','#e9dcc0',.4,sss=.2,ssss=.03),3)
        mod=lambda r,z,a:r*(1+.02*sin(a*2+1)+.01*noise.noise(Vector((cos(a)*4,sin(a)*4,z*4))))
    elif shape=='pineapple':
        m=M('pine'); s=m.sep(m.co()); an=m.math('MULTIPLY',m.math('ARCTAN2',s[1],s[0]),13/(2*pi)); u=m.math('ADD',an,m.math('MULTIPLY',s[2],5.2)); w=m.math('SUBTRACT',an,m.math('MULTIPLY',s[2],5.2))
        def tr_(x): return m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',x),.5))
        e=m.math('MAXIMUM',tr_(u),tr_(w)); m.p(col=m.ramp(e,[(.05,'#5a3410'),(.12,'#d9962a'),(.38,'#c4821f'),(.46,'#4c4a14'),(.5,'#2c2a0c')]),rough=.55,nor=m.bump(m.ramp(e,[(0,1),(.3,.75),(.5,0)]),.9,.06)); mt=m.m; mod=lambda r,z,a:r*(1+.0*z)
        lathe('fl',spline([(.45,1.24),(.42,1.275),(.36,1.262),(.4,1.0),(.38,.6),(0,.4)],8),plain('yl','#f0c443',.4,sss=.5,ssss=.08),120)
    elif shape=='tiki':
        gl=M('glz'); v=gl.co(); at=gl.n('ShaderNodeAttribute',attribute_name='cv').outputs['Fac']; up=gl.n('ShaderNodeAttribute',attribute_name='up').outputs['Fac']; run=gl.math('ADD',gl.math('DIVIDE',gl.sep(v)[2],1.52),gl.math('MULTIPLY',gl.math('SUBTRACT',gl.noise(gl.co((1,1,.22)),6,5,.62),.5),.62)); base=gl.mix(gl.ramp(run,[(.12,0),(.34,1)]),gl.mix(gl.noise(v,7,5),'#5a2c12','#8a4a1e'),gl.mix(gl.ramp(run,[(.45,0),(.95,1)]),'#1f7a63','#46b08a'))
        fl_=gl.ramp(gl.noise(v,42,4,.7),[(.58,0),(.70,.5)]); base=gl.mix(fl_,base,'#cfe3b4'); gl.p(col=gl.mix(gl.ramp(at,[(.30,0),(.8,1)]),gl.mix(gl.math('MULTIPLY',gl.ramp(up,[(.25,0),(.85,1)]),gl.ramp(gl.noise(v,11,4),[(.25,.45),(.65,1)])),base,'#c98d45'),'#0b221c'),rough=.13,coat=1,coatr=.03,nor=gl.bump(gl.noise(v,9,3),.12,.01)); mt=gl.m; seg=420
        g2=[(0,0),(.3,0),(.335,.02)]+[(.35,.05+1.44*k/150) for k in range(151)]+[(.352,1.51)]; o=[(r,z) for r,z in g2]; H=1.52; rim=[(.345,1.53),(.33,1.535),(.315,1.53)]
        def bx(x,z,cx,cz,w,h,e=.018): 
            d=max(abs(x-cx)-w,abs(z-cz)-h); return 1/(1+exp(d/e*2)) if d/e<40 else 0
        def face(x,z):
            X=abs(x); f=0
            f+=1.0*bx(X,z+.25*X,.32,1.17,.24,.045)          # brow
            f-=1.0*bx(X,z,.36,.97,.17,.075); f+=1.5*bx(X,z,.36,.97,.09,.022)
            f+=1.3*bx(x,z,0,.86,.085+.10*max(0,(1.0-z)),.17)   # nose
            f-=1.3*bx(x,z,0,.46,.60,.135); tooth=1 if abs((x*6.2)%1-.5)<.38 else 0; f+=1.7*bx(x,z,0,.46,.56,.098)*tooth*(0 if abs(z-.46)<.016 else 1)
            f+=.7*bx(x,z,0,1.40,3.3,.025); f+=.7*bx(x,z,0,.16,3.3,.025); f+=(.5 if ((x*3)%1<.5) else -.3)*bx(x,z,0,1.32,3.3,.035,.008)
            f+=(.45 if ((x*2.2+z*2)%1<.5) else -.2)*(bx(X,z,1.5,.75,.55,.45))
            return f
        mod=lambda r,z,a:r+.038*face((((a+pi/2+pi)%(2*pi))-pi),z) if r>.34 and .08<z<1.46 else r
    elif shape=='masu':
        # hinoki boards locked at the corners, finger by finger, the bar's mark burnt into the front
        X=wood('hx','#cfa268','#f1d9ac',1.15,.5,'x',.12,.35,.7); Y=wood('hy','#c99a60','#ecd09f',1.15,.5,'y',.12,.35,.7); w=.42; h=.62; t=.058; K=5; e=.0016
        box('b',(2*w-.01,2*w-.01,.05),(0,0,.045),X,.004)
        for k in(-1,1): box('s',(2*(w-t),t,h),(0,k*(w-t/2),h/2),X,.0035); box('s',(t,2*(w-t),h),(k*(w-t/2),0,h/2),Y,.0035)
        for p in(-1,1):
            for q in(-1,1):
                for k in range(K): z=h*(k+.5)/K; box('f',(t+(.0 if k%2 else .006),t+(.006 if k%2 else .0),h/K-e),(p*(w-t/2-(0 if k%2 else .003)),q*(w-t/2-(.003 if k%2 else 0)),z),Y if k%2 else X,.003)
        m=M('brand'); im=bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'mo','hana.png'),check_existing=True); tx=m.n('ShaderNodeTexImage',image=im,interpolation='Cubic',extension='CLIP'); m.set(tx,0,m.co((1/.36,1/.36,1),loc=(.5,.5,0))); m.p(col='#2a140a',rough=.9); tr=m.n('ShaderNodeBsdfTransparent'); mx=m.n('ShaderNodeMixShader',i={0:m.math('MULTIPLY',tx.outputs[1],m.ramp(m.noise(m.co(),30,4),[(.25,.6),(.55,.95)])),1:tr.outputs[0],2:m.b.outputs[0]}); m.t.links.new(mx.outputs[0],m.out.inputs['Surface']); b_=plane('brand',.4,.4,(0,-w-.0015,.30),m.m,(pi/2,0,0)); b_.visible_shadow=False
        return
    ob=lathe('body',o+rim+i,mt,seg,mod=mod)
    if shape=='tiki':
        at=ob.data.attributes.new('cv','FLOAT','POINT'); at.data.foreach_set('value',[max(0,min(1,(.352-sqrt(v.co.x**2+v.co.y**2))/.045)) if .08<v.co.z<1.46 and sqrt(v.co.x**2+v.co.y**2)>.31 else 0 for v in ob.data.vertices]); a2=ob.data.attributes.new('up','FLOAT','POINT'); a2.data.foreach_set('value',[max(0,min(1,(sqrt(v.co.x**2+v.co.y**2)-.356)/.040)) if .08<v.co.z<1.46 else (1 if v.co.z>1.49 else 0) for v in ob.data.vertices])
def bean(l,mt):
    """a roasted bean, flat side up, with the crease that wanders down its middle"""
    def fn(u,v):
        a=2*pi*u; b=pi*(v-.5); x=cos(b)*cos(a); y=cos(b)*sin(a); z=sin(b); c=.10*sin(x*2.6); g=exp(-((y-c)/.085)**2)*max(0,1-abs(x)**5) if z>0 else 0
        z=z*.42+.10*(1-y*y)-.40*g if z>0 else z*.62; return(x*l,y*l*.72,z*l*.72)
    o=fixn(uvmesh('bean',fn,72,56,mt)); return o
def rosemat():
    m=M('rp'); s=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); u=m.math('ABSOLUTE',m.math('SUBTRACT',s[0],.5)); vn=m.n('ShaderNodeTexNoise',i={'Vector':m.comb(m.math('MULTIPLY',m.math('SUBTRACT',s[0],.5),34),m.math('MULTIPLY',s[1],2.2),0),'Scale':1.4,'Detail':3}).outputs[0]
    col=m.ramp(m.math('ADD',s[1],m.math('MULTIPLY',vn,.10)),[(.05,'#f6dcb4'),(.22,'#e0677a'),(.50,'#c42a48'),(1,'#a3163a')]); m.p(col=col,rough=.52,sheen=.7,sheenr=.4,sss=.18,sssr=(1,.12,.18),ssss=.03,nor=m.bump(vn,.22,.006)); tr=m.n('ShaderNodeBsdfTranslucent',i={0:'#e0405e'}); mx=m.n('ShaderNodeMixShader',i={0:.30,1:m.b.outputs[0],2:tr.outputs[0]}); m.t.links.new(mx.outputs[0],m.out.inputs['Surface']); return m.m
def rosepetal(l,mt,seed=0):
    """broad, cupped, its lip curling back, as it lies on a drink"""
    p=seed*1.7
    def fn(u,v):
        x=u*2-1; t=.07+.93*v; w=l*.64*(sin(pi*min(1,t*.80))**.62)*(1-.10*max(0,t-.8)/.2); top=1-.10*x*x-.05*exp(-(x/.16)**2); y=l*(t*top-.45); r=max(0,t-.66)/.34
        z=l*(.34*x*x*(.35+.65*sin(pi*min(1,t*.9)))+.16*(t-.45)**2-.075*r*r*(1-.3*x*x)+.022*sin(x*6+p)*t*t); return(x*w*(1-.06*r),y,z)
    o=uvmesh('rp',fn,36,36,mt); return o
def shisofn(L,W):
    def fn(u,v):
        x=u*2-1; b=W/2*(max(0,sin(pi*min(1,v**.74)))**.74)*(1-.12*v); tt=(v*17+.15)%1; saw=(1+.115*(tt**.75)*(1-max(0,tt-.88)/.12)-.05) if .04<v<.98 else 1; a=.62*v; y=L*v*sin(a)/max(a,1e-4); z=-L*v*(1-cos(a))/max(a,1e-4); ax=abs(x)
        return(x*max(b,.004)*(1+(saw-1)*ax**3), y+.10*W*ax**2*sin(pi*v), z+ax*b*.20+.028*W*ax**3*sin(v*21+(0 if x>0 else 1.7))*sin(pi*v))
    return fn
def sprigleaf(base,v,l,w,mt,**k):
    v=Vector(v).normalized(); xa=v.cross(Vector((0,0,1))).normalized(); za=xa.cross(v); o=leaf(l,w,mt,**k); o.matrix_world=Matrix.Translation(Vector(base))@Matrix((xa,v,za)).transposed().to_4x4(); return o
def mint(base,dirv,s,seed,mt):
    r=random.Random(seed); d=Vector(dirv).normalized(); tube('ms',[base,Vector(base)+d*.25*s,Vector(base)+d*.5*s],.013,plain('msg','#5b7a34'))
    for k in range(6): # pairs, each a quarter turn on from the last, big and drooping below, small and upright at the tip
        p=Vector(base)+d*(.08+.078*k)*s
        for q in(0,1):
            a=k*pi/2+q*pi+r.uniform(-.3,.3); e=.98-.155*k; l=(.44-.045*k)*s*r.uniform(.9,1.08); sprigleaf(p,Vector((cos(a),sin(a),0))*e+d*(.30+.24*k),l,l*r.uniform(.80,.92),mt,bend=r.uniform(.75,1.15) if k<4 else .5,fold=.30,serr=.20,wave=.05,ph=r.random()*6,peak=.4)
def drape(kind,I,O,H,lv,ph,f=1,op=False):
    rd=Vector((cos(ph),sin(ph),0)); tg=Vector((-sin(ph),cos(ph),0)); z0=max(lv-.03,H-.34*f); ro=max(p[0] for p in O if p[1]>H-.02); ri=inner_r(I,H-.02)
    P=[(max(.02,inner_r(I,z0)-.10*f),z0-.02)]+[(inner_r(I,z0+(H-z0)*q)-.026,z0+(H-z0)*q) for q in(.35,.75)]+[(ri-.012,H+.012),((ri+ro)/2,H+.032),(ro+.03,H+.006),(ro+.05,H-.07*f)]
    pts=[rd*a+Vector((0,0,b)) for a,b in P]; c=.062*f; ax=rd*(ro+.05+c)
    for q in range(1,19): a=q*pi*2*1.6/18; pts.append(ax-rd*c*cos(a)*(1-.012*q)+tg*c*sin(a)*.95+Vector((0,0,H-.07*f-.030*f*q)))
    N=110; out=[]; m=len(pts)
    for i in range(N):
        t=i/(N-1)*(m-1); k=min(int(t),m-2); u=t-k; p=[pts[max(0,min(m-1,k+j))] for j in(-1,0,1,2)]; out.append(.5*(2*p[1]+(p[2]-p[0])*u+(2*p[0]-5*p[1]+4*p[2]-p[3])*u*u+(3*p[1]-p[0]-3*p[2]+p[3])*u**3))
    def up(i,t): return tg if t<.34 else (tg*(1-(t-.34)/.12)+Vector((0,0,1))*((t-.34)/.12) if t<.46 else Vector((0,0,1)))+rd*.15
    ribbon('twist',out,.115*f,.018,peel(kind),up,lambda t:max(.12,min(1,sin(pi*min(1,max(0,t)))**.4)))
def lean(R,H,I,lv,over=.3,y=-.07,deep=.45,left=-1):
    """a pick stands in the drink and leans on the lip: from the bottom end to the end outside"""
    x=sqrt(max(.01,R*R-y*y)); B=Vector((x,y,H+.014)); zb=max(I[-1][1]+.05,lv-deep); A=Vector((max(-R*.5,-inner_r(I,zb)*.55),y*.4,zb)); return A,B+(B-A).normalized()*over*R
def pick(p0,p1,mat=None): tube('pick',[p0,p1],.009,mat or brass('pk','#d9ab58',.15,False,.1))
def ball(p,r,mat,sub=3,sq=1): 
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r,location=p); o=bpy.context.object; o.data.materials.append(mat); o.scale=(1,1,sq)
    for f in o.data.polygons: f.use_smooth=True
    return o
def garnish(k,R,Ri,H,lv,sol,rnd,opaque,I,O,foam):
    """R rim radius, Ri radius at the surface, H rim height, lv surface, sol: something (ice, foam) holds things up"""
    top=max(fz.ground(R*.15,0) or lv,lv) if I else lv; iced=bool(sol) and not foam; before=set(bpy.context.scene.objects)
    if k.endswith('twist'):
        drape({'lemon':'lemon','orange':'orange','grapefruit':'orange'}[k.split('-')[0]],I or [(R-.05,H),(R-.05,0)],O or [(R+.05,0),(R+.05,H)],H,lv,-.62,min(1.12,max(.72,R/.4)))
    elif k in('lime-wheel','lemon-wheel','orange-slice'):
        kd={'lime-wheel':'lime','lemon-wheel':'lemon','orange-slice':'orange'}[k]; r={'lime':.2,'lemon':.23,'orange':.28}[kd]*(1 if R>.25 else .8)
        a=-.42; w=wheel(kd,r,.05,(0,0,0),(0,0,0)); c=box('slit',(.034,r*1.04,.2),(0,-r*.5,0),plain('wh2','#f8efcf',.4,sss=.3,ssss=.04)); m=w.modifiers.new('c','BOOLEAN'); m.operation='DIFFERENCE'; m.solver='EXACT'; m.object=c; me=fz.real(w); w.modifiers.clear(); w.data=me; bpy.data.objects.remove(c)
        w.location=((R-.008)*cos(a),(R-.008)*sin(a),H+r*.06); w.rotation_euler=(pi/2,0,a+.0); w.rotation_euler=(Matrix.Rotation(a+.12,4,'Z')@Matrix.Rotation(.10,4,'Y')@Matrix.Rotation(pi/2,4,'X')).to_euler()
    elif k=='mint' or k=='basil':
        mt=leafmat('mint','#2f7a2a','#6fb545','#c9e88a',.42,7,.32,.9) if k=='mint' else leafmat('bas','#1f5f1a','#3f8f2e','#a5d768',.26,6,.28,1.5); b=top-.16 if iced else lv-.2
        if k=='mint': x=R*.22; q=1 if iced else .72; b+=.06; mint((x,-.06,b),(.10,-.24,1),1.12*q,3,mt); mint((x-.13,.05,b),(-.30,.05,1),1.0*q,5,mt); mint((x+.13,.04,b),(.42,.05,1),.96*q,6,mt); mint((x+.01,.12,b),(.02,.25,1),1.05*q,8,mt)
        else:
            q=1 if R>.3 else .8; p=Vector((R*.10,-.02,b+(.17 if iced else .22))); tube('bs',[p+Vector((-.03,.02,-.22)),p+Vector((-.01,.0,-.08)),p+Vector((0,.01,.09*q))],.015,plain('bsg','#7d9a4a'))
            for v,l,w,bd,h in(((.16,.42,1),.46,.70,.55,.03),((-.86,.10,.62),.42,.70,.95,.0),((.90,-.02,.58),.41,.70,.95,.01),((-.30,-.80,.62),.32,.74,1.35,.03),((.42,-.62,.80),.26,.72,1.1,.06),((-.32,.18,1),.25,.60,.45,.09),((.10,-.10,1),.15,.55,.3,.10)): sprigleaf(p+Vector((0,0,h*q)),v,l*q,l*w*q,mt,bend=bd,fold=-.16,wave=.035,ph=l*40,peak=.45)
    elif k=='shiso':
        mt=leafmat('shi','#2c6a30','#5fa246','#b4da80',.42,7,.32,.5); q=1 if H>.8 else .86; o=uvmesh('shi',shisofn(.60*q,.54*q),24,272,mt); v=Vector((.24,.46,1)).normalized(); xa=v.cross(Vector((0,0,1))).normalized(); o.matrix_world=Matrix.Translation(Vector((R*.10,.05,top-.055*q)))@Matrix((xa,v,xa.cross(v))).transposed().to_4x4()@Matrix.Rotation(-.22,4,'Y')
    elif k=='rosemary':
        IN=I or [(R-.05,H),(R-.05,0)]; b=Vector((-R*.25 if R<.5 else R*.35,.0,max(IN[-1][1]+.06,(top-.22 if iced else lv-.4)))); e_=Vector((R*.93,-R*.28,H+.03)); d=(e_-b).normalized(); L=(e_-b).length+.56; t0=((e_-b).length-.05)/L; mt=M('ndl'); bf=mt.n('ShaderNodeNewGeometry').outputs['Backfacing']; uv=mt.sep(mt.n('ShaderNodeTexCoord').outputs['UV']); mid=mt.ramp(mt.math('ABSOLUTE',mt.math('SUBTRACT',uv[0],.5)),[(0,1),(.12,0)]); mt.p(col=mt.mix(bf,mt.mix(mt.math('MULTIPLY',mid,.55),mt.mix(mt.noise(mt.co(),9,3),'#456b3f','#6f9360'),'#a9bf8c'),'#b9c4a4'),rough=.5,coat=.12,sss=.08,ssss=.02)
        sg=wood('sg','#5d4a2c','#8c7a4e',3,.7); P=[b+d*L*t+Vector((0,0,.07*t*t-.02)) for t in(0,.25,.5,.75,.97)]; tube('st',P,.015,sg,taper=lambda t:1.1-.6*t); s1=d.cross(Vector((0,1,0))).normalized(); s2_=d.cross(s1); n=34
        for q in range(n):
            t=t0+(1-t0)*(q/(n-1))**.92; p=b+d*L*t+Vector((0,0,.07*t*t-.02)); o_=max(0,1-(q/(n-1))**3); l=(.20-.075*(q/(n-1))**2)*rnd.uniform(.88,1.1)
            for z in range(3 if q%2 else 2): a=q*2.399+z*2*pi/(3 if q%2 else 2)+rnd.uniform(-.2,.2); v=((s1*cos(a)+s2_*sin(a))*(.30+.72*o_)+d*(.95-.15*o_)+Vector((0,0,.12))).normalized(); w=v.cross(d).normalized(); u=w.cross(v); lf=uvmesh('ndl',lambda x,y,l=l:((x*2-1)*.0125*sin(pi*min(1,.10+.86*y))**.5,l*y,.05*l*sin(pi*y)*1.2+abs(x*2-1)*-.006),4,9,mt.m); lf.matrix_world=Matrix.Translation(p)@Matrix((w,v,u)).transposed().to_4x4()
    elif k=='spruce':
        IN=I or [(R-.05,H),(R-.05,0)]; b=Vector((-R*.25 if R<.5 else R*.35,.0,max(IN[-1][1]+.06,(top-.22 if iced else lv-.4)))); d=(Vector((R*.93,-R*.28,H+.03))-b).normalized(); L=(Vector((R*.93,-R*.28,H+.03))-b).length+(.52 if k=='rosemary' else .42); mt=plain('ndl','#5d8f5e' if k=='rosemary' else '#3f7a4c',.55); tube('st',[b,b+d*L*.5,b+d*L+Vector((.06,0,0))],.014,plain('sg','#6b5a34'))
        V=[];F=[]
        for q in range(150):
            t=.30+.70*q/150; p=b+d*L*t; a=q*2.4; s1=d.cross(Vector((0,1,0))).normalized(); s2_=d.cross(s1); v=(s1*cos(a)+s2_*sin(a)+d*(.8 if k=='rosemary' else .55)).normalized(); l=(.17 if k=='rosemary' else .14)*(1.15-.6*t); w=v.cross(Vector((.3,.8,.1))).normalized()*.010; n=v.cross(w).normalized()*.004; b0=len(V); V+=[p-w,p+w,p+v*l*.8+w*.7,p+v*l,p+v*l*.8-w*.7,p+v*l*.5+n*1.6]; F+=[(b0,b0+1,b0+5),(b0+1,b0+2,b0+5),(b0+2,b0+3,b0+5),(b0+3,b0+4,b0+5),(b0+4,b0,b0+5)]
        obj('ndls',V,F,mt)
    elif k=='pineapple-leaf':
        mt=leafmat('pl','#1f4a22','#4f8a3c','#9cc45a',.45,3,.2)
        for a,l in((-.45,.95),(.05,1.12),(.5,.9)): sprigleaf((R*.1+a*.10,.10,top-.16),(.25+a*.8,.05,1),l,.17,mt,bend=.35,fold=.5)
        # a wedge cut from the ring: fibres run from the core to the skin, and the skin is left on
        m=M('pw'); v=m.co(); s_=m.sep(v); z_=m.math('ADD',s_[2],.24); an=m.math('ARCTAN2',s_[0],z_); rr=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',s_[0],s_[0]),m.math('MULTIPLY',z_,z_))); fb=m.noise(m.comb(m.math('MULTIPLY',an,17),m.math('MULTIPLY',rr,2.4),s_[1]),1.6,4,.6,.4); eye=m.ramp(m.vor(m.comb(m.math('MULTIPLY',an,1.4),0,rr),6.5),[(.0,1),(.35,0)])
        m.p(col=m.mix(m.math('MULTIPLY',eye,.45),m.mix(m.ramp(rr,[(.08,.85),(.22,0)]),m.ramp(fb,[(.3,'#e9a81a'),(.5,'#f8cd3c'),(.7,'#fde58a')]),'#fdf0b8'),'#e79a16'),rough=.30,sss=.55,sssr=(1,.75,.25),ssss=.06,coat=.55,coatr=.12,nor=m.bump(fb,.55,.014))
        sk=M('sk'); s2q=sk.sep(sk.co()); sk.p(col=sk.ramp(sk.vor(sk.co((1,1,1)),13),[(0,'#c9922e'),(.4,'#7d6a22'),(.8,'#3d3a14')]),rough=.7,nor=sk.bump(sk.vor(sk.co(),13),-.9,.02)); A_=.46; T_=.042
        def sect(name,r0,r1,mt_,bump=0,na=26):
            V=[];F=[]; 
            for side in(-1,1):
                for q in range(na+1):
                    a=-A_+2*A_*q/na
                    for rr_ in(r0,r1): r2=rr_+(bump*abs(sin(a*17)) if rr_==r1 else 0); V.append((r2*sin(a),side*(T_+(.007 if bump else 0)*abs(sin(a*17))),r2*cos(a)-.24))
            n=2*(na+1)
            for q in range(na): c=2*q; F+=[(c,c+1,c+3,c+2),(n+c,n+c+2,n+c+3,n+c+1),(c+1,n+c+1,n+c+3,c+3),(c,c+2,n+c+2,n+c)]
            F+=[(0,n,n+1,1),(2*na,2*na+1,n+2*na+1,n+2*na)]; o=fixn(obj(name,V,F,mt_,False)); b_=o.modifiers.new('b','BEVEL'); b_.width=.009; b_.segments=3; b_.limit_method='ANGLE'; return o
        for o in(sect('w',.07,.455,m.m),sect('wk',.452,.482,sk.m,.012)): o.location=(R*.94,-R*.3,H+.045); o.rotation_euler=(0,.16,-.30)
    elif k=='cherry':
        if opaque or iced or foam: cherry((R*.1,-Ri*.42,top+.09),.1,(.2,-.04,.34))
        else: zb=I[-1][1]+.115; cherry((.03,-.02,zb),.1,(R*.96-.03,-.1,H+.03-zb))
    elif k=='olive':
        m=plain('ol','#8a8f2e',.25,sss=.3,ssss=.05,coat=.6,coatr=.05); a,b=lean(R,H,I,lv); pick(a,b)
        for t in(.26,.44): p=a.lerp(b,t); ball(p,.085,m,4,.85); ball(p+Vector((.0,-.075,.02)),.022,plain('pm','#c0301c',.3))
    elif k=='evil-eye':
        a,b=lean(R,H,I or [(R,H),(R,.1)],lv,.2); pick(a,b); tube('naz-pick',[a,b],.017,plain('naz-gold','#d9a441',.2,metal=1)); p=b+(b-a).normalized()*.11; m=M('naz'); s=m.sep(m.co()); q=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',s[0],s[0]),m.math('MULTIPLY',s[2],s[2]))); m.p(col=m.ramp(m.math('DIVIDE',q,.15),[(0,'#0a0f1e'),(.24,'#4aa3dc'),(.44,'#f4f4f0'),(.66,'#12389a')],'CONSTANT'),rough=.05,coat=1); ball(p,.15,m.m,4)
    elif k in('grapes','blackberry','lingonberry'):
        a,b=lean(R,H,I or [(R,H),(R,.1)],lv,.35)
        if k=='grapes':
            m=M('gr').p(col='#5a1c3a',rough=.25,sss=.5,sssr=(1,.2,.3),ssss=.08,coat=.3).m; tube('gs',[(R*.80,-.05,H-.10),(R*.93,-.06,H+.03),(R*1.03,-.08,H+.02),(R*1.1,-.12,H-.3)],.012,plain('gst','#6b5a2a'))
            for q in range(15): t=q/15; ball((R*1.02+rnd.uniform(-.11,.11)*(1-t*.7),-.14+rnd.uniform(-.07,.07)*(1-t),H+.02-.42*t),.066,m)
        elif k=='blackberry':
            m=M('bb').p(col='#2b0a26',rough=.16,sss=.35,sssr=(1,.15,.4),ssss=.05,coat=.7).m; gr=plain('sep','#7c9a3c',.6,sss=.2,ssss=.02)
            seat=[(Vector((-R*.30,-R*.42,max(fz.ground(-R*.30,-R*.42) or lv,lv)+.075)),.5,1.0),(Vector((R*.08,-R*.52,max(fz.ground(R*.08,-R*.52) or lv,lv)+.07)),-.6,.9)] if iced else [(a.lerp(b,t),0,1) for t in(.5,.68)]
            if not iced: pick(a,b)
            for p,tl,k_ in seat:
                ax=Vector((sin(tl)*.9,-.35,cos(tl)*.7)).normalized() if iced else Vector((0,0,1)); u_=ax.orthogonal().normalized(); w_=ax.cross(u_)
                for q in range(46): h=1-2*(q+.5)/46; an=q*2.4; rr=sqrt(1-h*h); ball(p+(u_*rr*cos(an)*.078+w_*rr*sin(an)*.078+ax*h*.098)*k_,.027*k_*rnd.uniform(.9,1.1),m,2)
                if iced:
                    for q in range(6): e=u_*cos(q*pi/3)+w_*sin(q*pi/3); tube('sep',[p+ax*.105*k_,p+ax*.125*k_+e*.03,p+ax*.10*k_+e*.075],.011,gr,taper=lambda t:1-.8*t)
        else:
            m=M('lb').p(col='#a30c18',rough=.15,sss=.4,sssr=(1,.1,.1),ssss=.06,coat=.5).m
            for q in range(6): an=q*1.1; ball((Ri*.35*cos(an)+.05,-Ri*.35+Ri*.3*sin(an),top+.03+(.03 if q%3==0 else 0)),.05,m)
    elif k=='pomegranate':
        m=M('pg').p(col='#b80f1e',rough=.08,sss=.6,sssr=(1,.1,.1),ssss=.08,coat=.8).m
        for q in range(11): an=q*2.4; r=Ri*.62*sqrt((q+.5)/11); o=ball((r*cos(an),r*sin(an)-.03,top+.02),.036,m,2,1.35); o.rotation_euler=(rnd.random()*3,rnd.random()*3,0)
    elif k in('nutmeg','sumac','pistachio'):
        c,n,r={'nutmeg':('#6b3a1a',120,.007),'sumac':('#7a1420',150,.008),'pistachio':('#9db24e',300,.0105)}[k]; mt=plain('sp',c,.8) if k!='pistachio' else (lambda m:m.p(col=m.ramp(m.noise(m.co(),16,3),[(.35,'#6f8a2e'),(.5,'#a9bd58'),(.66,'#d8d79a'),(.75,'#8a5a5e')]),rough=.75).m)(M('sp')); V=[];F=[]
        for q in range(n):
            a=rnd.uniform(0,2*pi); rr=Ri*(.8 if k!='pistachio' else .62)*rnd.random()**.7; s=r*rnd.uniform(.5,1.4); p=Vector((rr*cos(a),rr*sin(a),lv+.004)); b0=len(V); V+=[p+Vector((s,0,0)),p+Vector((-s*.6,s*.8,0)),p+Vector((-s*.5,-s*.8,0)),p+Vector((0,0,s))]; F+=[(b0,b0+1,b0+3),(b0+1,b0+2,b0+3),(b0+2,b0,b0+3)]
        obj('sp',V,F,mt,False)
    elif k=='coffee-beans':
        m=M('cf'); v=m.co(); m.p(col=m.mix(m.ramp(m.noise(v,18,4),[(.35,0),(.75,1)]),'#3f1e0e','#754526'),rough=.36,coat=.3,coatr=.25,nor=m.bump(m.noise(v,60,3),.25,.004)); q_=min(1.12,max(.72,Ri/.40))
        for q in range(3):
            a=q*2.094+.55; o=bean(.108*q_,m.m); o.location=(Ri*.02+.118*q_*cos(a),.118*q_*sin(a)-.02,top+.03); o.rotation_euler=(Matrix.Rotation(.34,4,'X')@Matrix.Rotation(a+.12,4,'Z')).to_euler()
    elif k in('rose-petal','cherry-blossom'):
        if k=='rose-petal':
            q_=min(1.05,max(.62,Ri/.40)); m=rosemat()
            for q,(a,p,s_) in enumerate(((.5,(.10,-.12),1),(2.75,(-.13,-.02),.88),(4.6,(.04,.14),.8))[:3 if Ri>.3 else 2]): rosepetal(.235*q_*s_,m,q).location=(p[0]*q_,p[1]*q_,top+.012); bpy.context.scene.objects[-1].rotation_euler=(Matrix.Rotation(.24,4,'X')@Matrix.Rotation(a,4,'Z')).to_euler()
        else: blossom((Ri*.1,-.02,top+.05),(.62,.06,.3),petalmat(),plain('sf','#e8b7a0'),plain('an','#e0a13a'),.2,.25,2)
    elif k=='star-anise':
        m=M('sa'); v=m.co(); bf=m.n('ShaderNodeNewGeometry').outputs['Backfacing']; w=m.noise(m.co((3,1,1)),14,5,.65); m.p(col=m.mix(bf,m.ramp(w,[(.3,'#4a2410'),(.7,'#8a4d24')]),'#b9743a'),rough=.6,nor=m.bump(w,.5,.01)); sd=plain('sd','#8a3d12',.12,coat=.8,coatr=.05); q_=min(1.1,max(.66,Ri/.36)); T=Matrix.Translation(Vector((Ri*.05,-Ri*.12,top+.05)))@Matrix.Rotation(.62,4,'X')@Matrix.Rotation(.2,4,'Z')
        for q in range(8):
            a=q*pi/4; e=rnd.uniform(.88,1.1)
            def fn(u,v,e=e):
                h=.044*sin(pi*min(1,.06+.90*v))**.7; ph=(u*2-1)*(2.35 if .2<v<.9 else 2.75); return((.018+.15*v)*e,h*.62*sin(ph),-h*1.05*cos(ph)+.030*v*v+.012)
            o=uvmesh('pod',fn,18,26,m.m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.005; o.scale=(q_,)*3; o.matrix_world=T@Matrix.Rotation(a,4,'Z')@Matrix.Scale(q_,4)
            o=ball((0,0,0),.017,sd,3); o.matrix_world=T@Matrix.Rotation(a,4,'Z')@Matrix.Translation(Vector((.098*e*q_,0,.016*q_)))@Matrix.Diagonal((1.5*q_,.9*q_,.8*q_,1))
        o=ball((0,0,0),.022,m.m,3); o.matrix_world=T@Matrix.Translation(Vector((0,0,.012)))
    elif k in('salt-rim','sugar-rim'):
        # crystals pressed on by hand: thick here, thin there, some fallen over the edge
        sg=k=='sugar-rim'; mt=plain('sl','#fdfbf6' if not sg else '#fffaf0',.28,em='#fff3e0',ems=.10,coat=.6,coatr=.1); V=[];F=[]; ph=[rnd.uniform(0,6.28) for _ in range(4)]
        for q in range(9000):
            a=rnd.uniform(0,2*pi); th=.5+.22*sin(a*3+ph[0])+.16*sin(a*7+ph[1])+.12*sin(a*13+ph[2]); d_=.026+.062*max(0,th); t_=rnd.random()
            if rnd.random()>.35+.9*th: continue
            if t_<.62: z=H-d_*rnd.random()**1.7+.006; rr=R+.003+rnd.random()*.006
            else: z=H+.004+rnd.random()*.010*(.6+th); rr=R-.016*rnd.random()+.004
            p=Vector((rr*cos(a),rr*sin(a),z)); s_=rnd.uniform(.0022,.0052)*(.8 if sg else 1.1); M3=Euler((rnd.uniform(0,3),rnd.uniform(0,3),rnd.uniform(0,3))).to_matrix(); b0=len(V)
            for x in((1,1,1),(1,1,-1),(1,-1,1),(1,-1,-1),(-1,1,1),(-1,1,-1),(-1,-1,1),(-1,-1,-1)): V.append(p+M3@(Vector(x)*s_))
            F+=[(b0,b0+1,b0+3,b0+2),(b0+4,b0+6,b0+7,b0+5),(b0,b0+4,b0+5,b0+1),(b0+2,b0+3,b0+7,b0+6),(b0,b0+2,b0+6,b0+4),(b0+1,b0+5,b0+7,b0+3)]
        obj('salt',V,F,mt,False)
def laid(k,before):
    if k not in('cherry','lingonberry','pomegranate','coffee-beans','rose-petal','cherry-blossom','star-anise'): return
    new=[o for o in bpy.context.scene.objects if o not in before and o.type=='MESH']; cu=[o for o in bpy.context.scene.objects if o not in before and o.type=='CURVE']; z=[o.location.z for o in new]
    if k in('lingonberry','pomegranate'):
        for o in new: fz.lay([o],.008)
    elif new: 
        fz.lay(new,.012); dz=new[0].location.z-z[0]
        for o in cu: o.location.z+=dz
def build(d,part='all',col=None):
    """part: all = the finished drink; shell = the empty vessel; fill = the vessel full of plain bright liquid, for the live bar"""
    rnd=random.Random(hash(d['id'])%9999 if 0 else sum(map(ord,d['id']))); sh=d['gl']; g=SH[sh]; clear=sh in CLEAR; env(.62 if clear else 4.2 if sh=='fincan' else 3.4 if sh=='julep' else 2.2 if sh=='mug' else 1.7)
    if g: H=g['o'][-1][1]; R=g['o'][-1][0]; I=spline(g['i'],8); lv=g['level']
    else: H=.62; R=.37; lv=.54; I=None
    lv=lv-(.13 if d['ice']=='sphere' and part=='all' and sh=='rocks' else 0); Ri=inner_r(I,lv) if I else .36; c=col or d['col']
    if clear:
        gm=glass('g',ior=1.5)
        if sh=='ryumka': m=M('fr'); z=m.sep(m.co())[2]; m.p(col='#f4fbff',trans=1,ior=1.45,rough=m.math('MULTIPLY',m.ramp(m.math('DIVIDE',z,.86),[(.25,.1),(.5,1),(.86,1),(.95,.15)]),.42),nor=m.bump(m.noise(m.co(),40,4),.2,.006)); gm=m.m
        cut=None
        if sh=='iceglass': gm,cut=icecup()
        o=spline(g['o'],8); i=I; (a,b),(e,f)=o[-1],i[0]; rim=[(a+(e-a)*(.5-.5*cos(pi*t/6)),b+.007*sin(pi*t/6)) for t in range(1,6)]; lathe('glass',o+rim+i,gm,144 if not cut else 240,mod=cut)
        if sh=='istikan': gilt(o,'lale',11,.80,1.235)
        if sh=='toddy': tube('h',[(.345,0,1.12),(.58,0,1.14),(.66,0,.86),(.56,0,.58),(.335,0,.56)],.034,gm)
        if sh=='beaker':
            w=plain('mk','#efe9da',.6)
            for q in range(5): lathe('mk',[(.4215,.25+.15*q-.004),(.4225,.25+.15*q),(.4215,.25+.15*q+.004)],w,144).data.polygons.foreach_get
            for o_ in [o for o in S_().objects if o.name.startswith('mk')]:
                bm=bmesh.new(); bm.from_mesh(o_.data); kill=[v for v in bm.verts if not(-2.35<math.atan2(v.co.y,v.co.x)<-1.75)]; bmesh.ops.delete(bm,geom=kill,context='VERTS'); bm.to_mesh(o_.data); bm.free()
        if sh=='flask': lathe('ck',spline([(.24,0),(.33,.0),(.35,.05),(.31,.1),(.24,.09),(.24,0)],5),plain('cork','#a5794a',.9),80)
    else: body(sh,g)
    if part=='shell': return light(d,H,lv,g,'shell')
    if d['m']=='blend' and d['op'] and clear: d={**d,'ice':'none'} # the ice is in the drink
    global DENS,CRUSH,HAZE,FADE; HAZE=bool(d['op'] and (d['fiz'] or d['ice']=='crushed') and not d['cream']); CRUSH=d['ice']=='crushed' and part=='all'; DENS=dict(cube=1.55,sphere=1.35,collins=2.3,crushed=2.7).get(d['ice'] if part=='all' else '',1.0); ly=d.get('ly') if part=='all' else None; ice=d['ice'] if part=='all' else 'none'; cre=part=='all' and d['id'] in CREMA; foam=part=='all' and (d['foam'] or cre); cream=d['cream'] or (d['op'] and d['m']!='x' and not d.get('fiz') and False)
    L=max(.3,Ri*1.5); sol=0
    if not I:
        box('mq',(.72,.72,lv-.06),(0,0,.06+(lv-.06)/2),drinkmat(c,.6,d['op'],cream,0),0)
    elif ly:
        tot=sum(x['ml'] for x in ly); z0=I[-1][1]; vol=lambda z:z; z=z0
        for n,x in enumerate(ly):
            z1=z+(lv-z0)*x['ml']/tot; cr=x['op'] if 'op' in x else max(s2(x['color']))>.75 and max(s2(x['color']))-min(s2(x['color']))<.25 or 'cream' in x.get('id','')
            pour(I,z1,drinkmat(x['color'],L,cr,cr,0),bottom=None if n==0 else z+.002,men=.012 if n==len(ly)-1 else .001,name='ly'); z=z1
    else:
        opq=d['op'] or not clear; lf=lv-(.12*(H/1.4)**.5*(d.get('fh',1) if not cre else .62) if foam else 0)
        FADE=(*FADES[d['id']],I[-1][1],lf-I[-1][1]) if part=='all' and d['id'] in FADES else None
        pour(I,lf,drinkmat(c,L,d['op'],cream or (d['op'] and not d['fiz']),0) if clear else (M('sf').p(col=c,rough=.05,coat=1,coatr=.02,sss=.3,ssss=.05).m),men=.02 if not foam else .002); FADE=None
        if foam:
            f=M('foam'); v=f.co(); fc=[min(1,.80+.2*x) for x in s2(c)]; hx='#%02x%02x%02x'%tuple(int(255*(x*.6+y*.4)) for x,y in zip((1.0,.935,.80),fc)); ht=lv-lf-.004
            if cre:
                tone=f.mix(f.ramp(f.noise(v,5.5,5,.62,1.2),[(.34,0),(.62,1)]),'#c08a4e','#e2bd86'); tone=f.mix(f.ramp(f.vor(v,44),[(0,.55),(.10,0)]),tone,'#8a5527')
                f.p(em=tone,ems=.16,col=tone,rough=.65,sss=.6,sssr=(1,.8,.6),ssss=.05,nor=f.bump(f.vor(v,70),.3,.005)); pour(I,lv,f.m,men=.012,bottom=lf+.004,name='foam')
            else:
                # froth: fine as silk on a sour, coarse on a beer; the bubbles grow where it rests on the drink, and there it lets the drink through
                beer=d['fiz']; up=f.math('DIVIDE',f.math('SUBTRACT',f.sep(v)[2],lf+.004),ht); low=f.ramp(f.math('ADD',up,f.math('MULTIPLY',f.math('SUBTRACT',f.noise(v,9,4,.6),.5),.5)),[(0,1),(.42 if beer else .30,0)])
                big=f.vor(v,20 if beer else 30,feature='DISTANCE_TO_EDGE'); fine=f.vor(v,52 if beer else 80,feature='DISTANCE_TO_EDGE'); wall=lambda x,w:f.ramp(x,[(0,1),(w,0)])
                see=f.math('MAXIMUM',f.math('MULTIPLY',wall(big,.10),f.math('MULTIPLY',low,1)),f.math('MULTIPLY',wall(fine,.09),.7 if beer else .42))
                br=s2(c); k=max(br); br='#%02x%02x%02x'%tuple(int(255*min(1,(.45+.4*k)*(x/k*.7+.3))) for x in br)
                tone=f.mix(see,hx,br); tone=f.mix(f.ramp(up,[(0,.5),(.14,0)]),tone,br)
                f.p(em=tone,ems=.8,col=tone,rough=.55,sss=.5,sssr=(1,.85,.65),ssss=.05,nor=f.bump(f.math('ADD',f.vor(v,60 if beer else 90),f.math('MULTIPLY',f.noise(v,7,3,.5),1.2 if beer else .5)),.45,.012 if beer else .006)); fo=pour(I,lv,f.m,men=.012,bottom=lf+.004,name='foam')
                if beer: # the head stands a little over itself
                    rl=inner_r(I,lv)
                    for q in fo.data.vertices:
                        r_=math.hypot(q.co.x,q.co.y)
                        if q.co.z>lv-.001: q.co.z+=.05*max(0,1-(r_/rl)**2)
            sol=lv+.012
    # ice
    if I and clear or ice!='none' and I:
        zb=I[-1][1]; rb=lambda z:inner_r(I,max(zb+.02,min(z,H-.02)))
        dp=lv-zb; obs=[]; liq=[o for o in bpy.context.scene.objects if o.name.split('.')[0] in('liquid','ly','foam')]; sd=sum(map(ord,d['id'])); seen=max(zb,lv-.55) if not clear else max(zb,lv+.12) if d["op"] and d["cream"] and ice=="crushed" else zb
        if ice=='cube':
            w=min(rb(z) for z in(lv,lv-dp*.35)); s=min(.40,w*(1.12 if w<.36 else .92)); n=max(1,int(dp/(s*.62)*(1 if w<.36 else 2.1))+4)
            if w<.26: s=w*1.15; n=max(1,int(dp/(s*.9))+1)
            if sh=='hurricane': s=.31; n=19
            for q in range(n):
                k=rnd.uniform(.84,1.06)*s; z=(k,k*rnd.uniform(.86,1),k*rnd.uniform(.78,.98)); o=fz.clear('ice',z,sd+q*13); o.location=(rnd.uniform(-.06,.06),rnd.uniform(-.06,.06),zb+.3+q*s*1.25); o.rotation_euler=(rnd.uniform(-.5,.5),rnd.uniform(-.5,.5),rnd.uniform(0,3)); o['s']=z; obs.append(o)
        elif ice=='sphere':
            r=min(.31,rb(lv*.6)*.80); o=fz.carved('ice',r,sd); o['s']=(1.5*r,1.5*r,1.5*r); o.location=(.02,.01,zb+r+.014); obs=[o]
        elif ice=='collins':
            r=rb(lv*.5); q=r*1.2; o=fz.lump('ice',(q,q*.94,dp+.13),sd,14,.01,.012,25,1); o['s']=(q,q,dp*.8); o.location=(.02,0,zb+(dp+.13)/2+.01); o.rotation_euler=(.02,.03,.55); obs=[o]
        elif ice=='crushed':
            w=rb(lv*.8); hh=min(dp,1.0 if clear else .5)+.24; n=int(min(230 if clear else 330,max(14,3.14*w*w*hh*.62/(.00150 if clear else .00068)))); z0=zb if dp<1.05 and clear else max(zb,lv-(1.05 if clear else .5))
            for q in range(n):
                o=fz.pebble('ice',rnd.uniform(.085,.14) if clear else rnd.uniform(.062,.112),sd*3+q); a=rnd.uniform(0,6.28); rr=(w-.12)*sqrt(rnd.random()); o.location=(rr*cos(a),rr*sin(a),z0+.15+q*(3.4/n)); o['s']=(.13,.13,.13); obs.append(o)
        if obs:
            if ice in('cube','crushed'):
                fl_=lv-.44; fz.settle_in(obs,I if clear or ice=='cube' or fl_<zb else [p for p in I if p[1]>fl_]+[(inner_r(I,fl_)*.98,fl_),(0,fl_)],lv,H,rnd,55); keep=[]
                for o in obs:
                    c=o.matrix_world.translation; lim=lv+(s*.42 if ice=='cube' else .20+R*.18*(1-(c.x**2+c.y**2)/max(.01,R*R)))
                    if c.z>lim or c.z<seen-.2 or sqrt(c.x**2+c.y**2)>R: bpy.data.objects.remove(o)
                    else: keep.append(o)
                obs=keep
            sol=max((max((o.matrix_world@v.co).z for v in o.data.vertices) for o in obs),default=lv)
            if ice!='crushed':
                bpy.context.view_layer.update(); ck=fz.crack_mat(); sk=fz.streak_mat()
                for q,o in enumerate(obs): fz.heart(o,o['s'],sd+q*5,None,(ck,1 if random.Random(sd+q*37).random()<.45 else 0)); fz.air(o,o['s'],sd+q*5,sk)
            elif SNOW: fz.snow(obs,sd,SNOW)
            fz.displace(liq,obs,I,lv)
    if d['fiz'] and part=='all' and clear and not d['op']:
        bm=glass('bb',ior=1.0/1.345+.0); V=[]
        for q in range(70):
            z=rnd.uniform(I[-1][1]+.05,lv-.02); r=inner_r(I,z)*.985-rnd.random()**3*.16; a=rnd.uniform(-pi,0); o=ball((r*cos(a),r*sin(a),z),rnd.uniform(.005,.013),bm,1)
    if part=='all' and I and d['id'] in MUDDLE: muddle(MUDDLE[d['id']],I,lv,rnd,'swizzle' in d['id'])
    if sh=='masu' and part=='all':
        bpy.context.view_layer.update(); T=Matrix.Rotation(-.36,4,'Z')
        for o in list(bpy.context.scene.objects): o.matrix_world=T@o.matrix_world
    if part=='all':
        if d['g']=='edible-glitter' and clear:
            gm=M('glit').p(col='#f1ecff',metal=1,rough=.12,em='#e8dcff',ems=.9).m; V=[];F=[]
            for q in range(170):
                z=rnd.uniform(I[-1][1]+.04,lv-.02); r=inner_r(I,z)*.94*sqrt(rnd.random()); a=rnd.uniform(0,6.28); p=Vector((r*cos(a),r*sin(a),z)); s=rnd.uniform(.005,.012); u=Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized(); w=u.cross(Vector((.3,.5,.8))).normalized(); b0=len(V); V+=[p+u*s,p+w*s,p-u*s,p-w*s]; F.append((b0,b0+1,b0+2,b0+3))
            obj('glit',V,F,gm,False)
        elif d['g'] not in('none','edible-glitter'):
            before=set(bpy.context.scene.objects); garnish(d['g'],R,Ri,H,lv,sol,rnd,not clear,I,g['o'] if g else None,foam)
            if not(d['g']=='cherry' and clear and not sol): laid(d['g'],before)
            if clear and GAR: lamp(H,[o for o in bpy.context.scene.objects if o not in before and o.name.split('.')[0] not in('pick','salt')])
        if sh in('tiki','pineapple','coconut') : 
            st=M('straw'); z=st.sep(st.co())[2]; tube('straw',[(-R*.35,.05,lv-.1),(-R*.75,.12,H+.62)],.035,plain('bam','#d9b36a',.5))
    light(d,H,lv,g,part)
MUDDLE={'mojito':'mint','nojito':'mint','queens-park-swizzle':'mint','chartreuse-swizzle':'mint','limonana':'mint','mint-lemonade':'mint','caipirinha':'lime','basilico-smash':'basil','gin-basil-smash':'basil'}
def icecup():
    """a glass carved out of a block of ice: broad knife cuts, rime climbing from the foot, white where it froze last"""
    m=M('ig'); v=m.co(); z=m.math('DIVIDE',m.sep(v)[2],.89); m.p(col='#fbfeff',trans=1,ior=1.31,rough=m.ramp(m.noise(v,4,5,.6),[(.45,.0),(.8,.12)]),nor=m.bump(m.noise(v,4,3,.5),.25,.014))
    up=m.ramp(z,[(0,1),(.10,.95),(.22,.60),(.46,.10),(.82,.05),(.95,.25),(1,.8)]); f=m.math('MULTIPLY',up,m.ramp(m.math('ADD',m.math('MULTIPLY',m.noise(v,7,6,.7,.8),.72),m.math('MULTIPLY',m.noise(m.co((9,9,1.1)),6,3),.28)),[(.30,.0),(.55,.45),(.85,1)])); f=m.math('MINIMUM',m.math('MULTIPLY',f,.62),.55)
    d=m.n('ShaderNodeBsdfDiffuse',i={0:'#eef8fb'}); t=m.n('ShaderNodeBsdfTranslucent',i={0:'#ffffff'}); a=m.n('ShaderNodeMixShader',i={0:.5,1:d.outputs[0],2:t.outputs[0]}); a=m.n('ShaderNodeAddShader',i={0:a.outputs[0],1:m.n('ShaderNodeEmission',i={0:'#dff4ff',1:.34}).outputs[0]}); x=m.n('ShaderNodeMixShader',i={0:f,1:m.b.outputs[0],2:a.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface'])
    K=9
    def cut(r,z,a):
        if r<.29 or z>.885: return r*(1+.012*sin(a*5+1)*(z>.85))
        w=2*pi/K; q=(a+.13*sin(z*4))%w-w/2; flat=cos(w/2)/cos(q); k=max(0,min(1,(z-.02)/.1))*max(0,min(1,(.885-z)/.06)); step=1-.035*abs(sin(z*8+int((a+.13*sin(z*4))/w)*1.7)); return r*(1+(flat*step-1)*k)
    return m.m,cut
def muddle(k,I,lv,rnd,sw):
    """what was pressed in the glass stays in it: leaves and limes caught between the ice and the wall"""
    zb=I[-1][1]; mt=leafmat('mud','#3a8a30','#6cb544','#cfe98e',.42,7,.42,.5) if k!='lime' else None; new=[]
    for q in range(9 if k=='mint' else 6 if k=='basil' else 5):
        a=-pi/2+(q*.77%1*2-1)*1.15+rnd.uniform(-.1,.1); z=zb+.13+(lv-zb-.40)*((q*.618+.1)%1)**(1.5 if sw else 1.05); r=inner_r(I,z)-.022; o_=Vector((cos(a),sin(a),0)); t=Vector((-sin(a),cos(a),0)); b=rnd.uniform(0,6.28); u=t*cos(b)+Vector((0,0,1))*sin(b); v=o_.cross(u)
        if k=='lime': old=set(bpy.context.scene.objects); o=wheel('lime',.165,.045,(0,0,0),(0,0,0)); o.matrix_world=Matrix.Translation(o_*(sqrt(max(.01,(r-.012)**2-.165**2)))+Vector((0,0,z+.08)))@Matrix((u,v,o_)).transposed().to_4x4(); new+=[x for x in bpy.context.scene.objects if x not in old]; continue
        l=rnd.uniform(.20,.28) if k=='mint' else rnd.uniform(.24,.31); lf=leaf(l,l*.66,mt,bend=.0,fold=-.05,serr=.18 if k=='mint' else 0,wave=.03,ph=q,peak=.42)
        for p in lf.data.vertices: # laid against the round of the wall
            x,y,h=p.co; y-=l*.45; w=u*x+v*y; zz=z+w.z; rr=inner_r(I,max(zb+.01,min(lv,zz)))-.024+h*.6; a2=a+w.dot(t)/r; p.co=Vector((rr*cos(a2),rr*sin(a2),zz))
        lf.matrix_world=Matrix(); new.append(lf)
    lamp((zb+lv)/2,new,1.5)
def lamp(H,obs,k_=1):
    """the light a bartender's hand catches: it reaches the garnish alone, never the glass"""
    c=bpy.data.collections.new('gar')
    for o in obs: c.objects.link(o)
    for p,q,k,s_ in(((1.5,-3.0,H+2.2),(0,0,H),GAR*k_,1.5),((-2.2,-1.4,H+1.0),(0,0,H),GAR*.42*k_,1.2)): l=area(p,q,s_,k,'#fff4e6'); l.light_linking.receiver_collection=c; l.light_linking.blocker_collection=c
def env(k):
    world('#30261c',1); t=bpy.context.scene.world.node_tree; tc=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); rp=t.nodes.new('ShaderNodeValToRGB'); t.links.new(tc.outputs['Generated'],sp.inputs[0]); mp=t.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-1; t.links.new(sp.outputs[2],mp.inputs[0]); t.links.new(mp.outputs[0],rp.inputs[0])
    e=rp.color_ramp.elements; e[0].color=lin('#3a2c20'); e[1].color=lin('#d9bd9c'); e[0].position=.36; t.links.new(rp.outputs[0],t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value=k
def S_(): return bpy.context.scene
KEY=dict(all=('#ffe0bd','#fff3e4','#ffd2a0'),maison=('#ffd2a0','#fff1de','#ffbf84'),anatolia=('#ffc796','#dfe4ff','#ffb27a'),cosmos=('#d4dcff','#e6e2ff','#c9c4ff'),jazz=('#ffb88a','#ffd9b8','#ff9a6a'),sakura=('#fff0ea','#ffe8e4','#ffe6d2'),alchemist=('#ffe2ae','#eaf0d0','#fff0c0'),tiki=('#ffb27a','#cdbcff','#ffc890'),boreal=('#cfe9f4','#c8efe6','#ffe2b8'),riviera=('#ffe3b8','#dfe6ff','#fff0c8'))
def light(d,H,lv,g,part='all'):
    a,b,c=KEY[d['w']]; s=max(.75,H/1.45); zc=H*.68
    area((2.9*s,2.4*s,2.4*s),(0,0,zc),.6*s,120*s*s,a,3.2*s); area((-2.6*s,1.1*s,2.1*s),(0,0,zc),.3*s,48*s*s,b,3.0*s); area((1.2*s,-3.4*s,4.2*s),(0,0,zc),1.6*s,(95 if d['gl'] not in CLEAR else 70)*s*s,a); spot((-.9,5*s,3.4*s),(0,0,zc),700*s*s,c,18,.5,.25)
    if d['gl'] in CLEAR and g:
        for x,w_,e_ in((-1.25,.5,2.6),(1.35,.34,1.8)):
            st=plane('card',w_,H*1.5,(x,.35,H*.62),emit('strip','#fff4e4',e_),(pi/2,0,pi/2*(1 if x<0 else -1)+(.5 if x<0 else -.5))); st.visible_camera=st.visible_diffuse=st.visible_shadow=st.visible_volume_scatter=False
    if d['gl'] in('julep','mug'): # silver and copper show only what stands around it: softboxes left and right, a dim one behind the camera
        for x,y,w_,e_,hx in((-2.1,-1.5,1.5,3.4,'#fff6ea'),(1.9,-2.3,.55,4.2,'#fff1de'),(2.4,.1,.7,2.2,a),(-.5,-4.2,1.5,.75,'#e6ecf2')):
            st=plane('card',w_,3.4,(x,y,1.2),emit('strip',hx,e_),(pi/2,0,math.atan2(-x,y)+0)); st.visible_camera=st.visible_diffuse=st.visible_shadow=False
    if d['gl'] in CLEAR and g and part!='shell':
        zb=g['i'][-1][1]; Rm=max(p[0] for p in g['i']); h=lv-zb; backlight(Rm,zb,lv,FAR*FS if d['ice']=='sphere' else FAR if d['ice'] not in('none','crushed') else FN,BY if d['ice'] not in('none','crushed') else BN,'#fff0dc') if part=='all' else card((0,Rm+.22,zb+h*.52),Rm*2.1,h*1.34,.9,'#fff3e0')
        if 'nofloor' in X_: return
        if d['ice']=='sphere': # a lamp over the bar, for the knife's flat strokes to catch
            for x_,y_,w_,h_,e_ in((-.55,.25,.9,.5,SL),(.75,.75,.5,.7,SL*.7),(.1,1.5,1.6,.35,SL*.8)): st=plane('card',w_,h_,(x_,y_,H+1.5),emit('top','#fff2e0',e_),(pi,0,.2)); st.visible_camera=st.visible_diffuse=st.visible_shadow=st.visible_transmission=st.visible_volume_scatter=False
        fl=M('fl'); fy=fl.sep(fl.co())[1]; FE=FLO if d['ice'] in('sphere','cube','collins') and part=='all' else .10; e_=fl.n('ShaderNodeEmission',i={0:a if FE==.10 else '#ffe9d0',1:.10 if FE==.10 else fl.math('ADD',.10,fl.math('MULTIPLY',fl.math('MULTIPLY',FE,fl.ramp(fl.noise(fl.co(),FNS,2,.55),[(.36,.10),(.47,.62),(.56,1),(.66,.34)])),fl.ramp(fl.math('DIVIDE',fy,2.5),[(0,.12),(.2,.55),(.45,1),(1,.8)])))}); fl.t.links.new(e_.outputs[0],fl.out.inputs['Surface'])
        f=plane('floor',5,5,(0,0,-.012),fl.m); f.visible_camera=f.visible_diffuse=f.visible_glossy=f.visible_shadow=False
def calm(a,b):
    from PIL import Image, ImageFilter, ImageChops
    im=Image.open(a).convert('RGBA'); r,g,bl,al=im.split(); m=al.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2)); e=al.point(lambda v:255 if v>14 else 0).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1)); hard=ImageChops.difference(al.filter(ImageFilter.GaussianBlur(1.6)),m).point(lambda v:0 if v<26 else 255).filter(ImageFilter.MaxFilter(3)); e=ImageChops.subtract(e,hard)
    Image.merge('RGBA',(r,g,bl,Image.composite(m,al,e))).save(b); os.remove(a)
def shoot(d,out,w=520,samples=40,part='all',col=None):
    kit.reset(3); build(d,part,col); S=S_(); sh=d['gl']; g=SH[sh]; H=g['o'][-1][1] if g else .62
    ext=.56 if d['g'] in('orange-slice','lemon-wheel') else .62 if d['g'] in('mint','basil','rosemary','spruce','pineapple-leaf','shiso') else .34; 
    if sh in('tiki','pineapple','coconut'): ext=max(ext,.72)
    if part!='all': ext=.1
    z0,z1=-.17,H+ext; h=z1-z0; wu=2.0 if sh in('teacup','kylix','mug','kuksa','coconut') else 1.9; wu=2.5 if sh=='kylix' and d['g'] in('rosemary','spruce') else wu; wu=max(wu if part=='all' else 1.8,0); asp=h/wu; dist=11; to=(0.05,0,(z0+z1)/2)
    if part=='all':
        bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); X=.9; Z=H+.05
        for o in S.objects:
            if o.type not in('MESH','CURVE') or o.name.split('.')[0] in('card','fl','wall','floor','strip'): continue
            if W_: print('BB',o.name,[round(o.matrix_world.translation.x,2)],[round(q,2) for q in o.dimensions])
            for q in o.evaluated_get(dg).bound_box: v=o.matrix_world@Vector(q); X=max(X,abs(v.x-.05)+.05); Z=max(Z,v.z+.06+max(0,v.y)*.2)
        z1=min(Z,H+1.3); h=z1-z0; wu=2*min(X,1.6); asp=h/wu; w=int(w*wu/1.9); to=(0.05,0,(z0+z1)/2)
    cam=camera((0.05,-dist,to[2]+2.74),to,100,8); cam.data.dof.use_dof=False; import math as mt
    dd=(cam.location-Vector(to)).length; ppw=w; hp=int(w*asp); big=max(w,hp); units=wu if w>=hp else h; cam.data.lens=36*dd/units
    S.render.film_transparent=True; S.cycles.film_transparent_glass=True; S.cycles.film_transparent_roughness=.1
    S.render.image_settings.color_mode='RGBA'
    import kit as K; r=K.render
    S.render.engine='CYCLES'; c=S.cycles; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_prefilter='ACCURATE'; c.max_bounces=13; c.transmission_bounces=12; c.glossy_bounces=4; c.diffuse_bounces=3; c.volume_bounces=1; c.transparent_max_bounces=14; c.caustics_reflective=False; c.caustics_refractive=True; c.blur_glossy=1; c.sample_clamp_indirect=6; c.use_guiding=False
    if d['ice']=='crushed' and part=='all' and sh in CLEAR: c.max_bounces=44; c.transmission_bounces=44
    S.render.resolution_x=w; S.render.resolution_y=hp; S.render.resolution_percentage=100; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.12; S.render.image_settings.file_format='PNG'; S.render.filepath=out+'.tmp.png'
    t=time.time(); bpy.ops.render.render(write_still=True); calm(out+'.tmp.png',out)
    from bpy_extras.object_utils import world_to_camera_view as wv; p=wv(S,cam,Vector((0,0,0)))
    json.dump(dict(w=w,h=hp,u=w/wu,bx=p.x,by=p.y,H=H),open(out[:-4]+'.json','w')); print('DRINK',d['id'],round(time.time()-t,1),flush=True)
W_=bool(os.environ.get('BB'))
FAR=float(os.environ.get('FAR','3.4')); FLO=float(os.environ.get('FLO','.62')); FNS=float(os.environ.get('FNS','3.4')); FS=float(os.environ.get('FS','.5')); SL=float(os.environ.get('SL','4')); FN=float(os.environ.get('FN','1.8')); GAR=float(os.environ.get('GAR','70')); SNOW=float(os.environ.get('SNOW','.44')); GLOW=float(os.environ.get('GLOW','.25')); BY=float(os.environ.get('BY','1.25')); BN=float(os.environ.get('BN','.2'))
X_=os.environ.get('XX','')
T0=os.path.getmtime('fz.py') if os.path.exists('fz.py') else 0
if __name__=='__main__':
    os.makedirs('dr',exist_ok=True); w=int(sys.argv[1]); sm=int(sys.argv[2]); ids=sys.argv[3:]
    if ids[0].startswith('part='):
        k,n=ids[0][5:].split('/'); HOT='vesper diamant white-lady nar-sumak-sour gul-raki-highball kizilcik-sour nebula supernova orion bees-knees aviation sazerac hanami-sour yozakura yuzu-whisky-sour last-word elixir-of-life night-tincture mai-tai pina-colada zombie aurora midnight-sun taiga limoncello-spritz kir-royal aegean-garden negroni daiquiri martini old-fashioned margarita mojito'.split(); ids=[i for q,i in enumerate(HOT+[x for x in D if x not in HOT]) if q%int(n)==int(k)]
    for i in ids:
        o=f'dr/{i}.png'
        if w>=400 and os.path.exists(o) and os.path.getmtime(o)>T0 and '-f' not in sys.argv: continue
        try: shoot(D[i],o if w>=400 else f'dr/{i}-q.png',w,sm)
        except Exception as e: import traceback; print('FAIL',i,repr(e),traceback.format_exc()[-300:],flush=True)
