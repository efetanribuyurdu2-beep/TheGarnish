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
 terracotta=dict(o=[(0,.0),(.24,.0),(.27,.03),(.33,.25),(.37,.6),(.36,.88)],i=[(.325,.885),(.335,.6),(.295,.26),(.22,.08),(0,.07)],level=.76),
 kylix=dict(o=[(0,.0),(.28,.0),(.31,.02),(.29,.045),(.12,.09),(.06,.16),(.06,.3),(.1,.38),(.4,.46),(.6,.62),(.65,.8)],i=[(.625,.805),(.575,.64),(.385,.5),(.1,.43),(0,.425)],level=.72),
 fincan=dict(o=[(0,.1),(.12,.1),(.15,.12),(.27,.3),(.315,.6)],i=[(.302,.602),(.255,.31),(.14,.145),(0,.13)],level=.51),
 teacup=dict(o=[(0,.13),(.2,.13),(.235,.09),(.26,.12),(.25,.16),(.36,.26),(.47,.45),(.52,.65),(.565,.77)],i=[(.545,.775),(.503,.65),(.452,.455),(.34,.275),(.2,.19),(0,.18)],level=.665),
 coconut=dict(o=[(0,.03),(.2,.05),(.45,.2),(.585,.5),(.55,.8),(.5,.9)],i=[(.41,.905),(.47,.78),(.495,.5),(.37,.26),(.15,.14),(0,.13)],level=.78),
 kuksa=dict(o=[(0,.0),(.2,.0),(.3,.03),(.45,.2),(.5,.42),(.49,.56)],i=[(.44,.565),(.45,.42),(.4,.23),(.25,.09),(0,.08)],level=.47),
 pineapple=dict(o=[(0,.0),(.25,.0),(.38,.1),(.5,.45),(.51,.85),(.44,1.25)],i=[(.36,1.26),(.4,1.0),(.4,.6),(.3,.4),(0,.36)],level=1.13),
 tiki=dict(o=[(0,.0),(.3,.0),(.335,.02),(.35,.1),(.35,.7),(.345,1.3),(.35,1.52)],i=[(.31,1.52),(.3,1.3),(.3,.4),(.27,.12),(0,.1)],level=1.36),
 masu=None)
CLEAR={'coupe','nicknora','highball','rocks','wine','istikan','orb','beaker','shot','flute','martini','toddy','flask','raki','ryumka','iceglass','snifter','glencairn','hurricane','beer'}
DENS=.85; CRUSH=False; HAZE=False
def drinkmat(c,L,op,cream,world_):
    """absorption solved so that the site's own colour comes out at this glass's mean path"""
    if op and not HAZE and (cream or sum(w*x for w,x in zip((.3,.59,.11),s2(c)))>.42):
        m=M('milk').p(col=c,rough=.18,sss=.9,sssr=(1,.8,.6),ssss=.12,coat=.6,coatr=.03); return m.m
    v=s2(c); mx=max(v); l=[max(.006,min(.97,x**2.25*max(mx,.3)**-.95)) for x in v]; t=[-math.log(x)/L for x in l]; d=max(max(t),.02)*(.6 if HAZE else 1 if op else DENS)
    m=M('drink').p(col='#ffffff',trans=1,rough=0,ior=1.345); col=tuple(max(0,1-a/d) for a in t)+(1,)
    m.t.links.new(m.math('SUBTRACT',1.345,m.math('MULTIPLY',m.n('ShaderNodeAttribute',attribute_name='cav').outputs['Fac'],.262)),m.b.inputs['IOR']); CRUSH and m.p(rough=m.math('MULTIPLY',m.n('ShaderNodeAttribute',attribute_name='cav').outputs['Fac'],.05)); ab=m.n('ShaderNodeVolumeAbsorption',i={'Density':d}); ab.inputs['Color'].default_value=col
    if op or max(v)-min(v)<.0: sc_=m.n('ShaderNodeVolumeScatter',i={'Color':c,'Density':1.5 if HAZE else 7,'Anisotropy':.55 if HAZE else .2}); m.vol(m.n('ShaderNodeAddShader',i={0:ab.outputs[0],1:sc_.outputs[0]}))
    else: m.vol(m.n('ShaderNodeAddShader',i={0:ab.outputs[0],1:m.n('ShaderNodeEmission',i={'Color':c,'Strength':GLOW/L}).outputs[0]}))
    return m.m
def crackle(name,base,dark,s=9,rough=.3,**k):
    m=M(name); v=m.co(); m.p(col=m.mix(m.ramp(m.noise(v,s,6,.7),[(.35,0),(.7,1)]),dark,base),rough=rough,**k); return m
def body(shape,g):
    """opaque vessels"""
    if g: o=spline(g['o'],10); i=spline(g['i'],8); (a,b),(c,d)=o[-1],i[0]; rim=[(a+(c-a)*(.5-.5*cos(pi*t/6)),b+.012*sin(pi*t/6)) for t in range(1,6)]
    mod=None; seg=160
    if shape=='mug':
        mt=M('cu'); v=mt.co(); mt.p(col=mt.mix(mt.ramp(mt.noise(v,3,6),[(.4,0),(.75,.5)]),'#d9794a','#7a3318'),metal=1,rough=.2,nor=mt.bump(mt.vor(v,9),.25,.03)); mt=mt.m
        tube('h',[(.36,0,.76),(.6,0,.8),(.72,0,.62),(.66,0,.36),(.38,0,.22)],.035,mt)
    elif shape=='julep':
        # silver, its beaded bands, frosted by the ice inside: the breath thins out towards the rim and the foot
        m=M('ag'); v=m.co(); z=m.sep(v)[2]; fr=m.math('MULTIPLY',m.ramp(m.math('ADD',m.math('DIVIDE',z,1.04),m.math('MULTIPLY',m.math('SUBTRACT',m.noise(v,5,5),.5),.16)),[(.1,.1),(.24,1),(.72,1),(.86,.05)]),m.ramp(m.noise(v,34,4),[(.3,.7),(.7,1)]))
        dr=m.ramp(m.vor(v,46),[(.0,1),(.16,.75),(.24,0)]); m.p(col=m.mix(fr,'#d6d2cb','#e6eaec'),metal=m.math('SUBTRACT',1,m.math('MULTIPLY',fr,.12)),rough=m.math('ADD',.09,m.math('MULTIPLY',fr,m.math('SUBTRACT',.24,m.math('MULTIPLY',dr,.2)))),nor=m.bump(m.math('MULTIPLY',dr,fr),.35,.006)); mt=m.m
        sv=brass('sv','#d9d4cb',.14,False,.2)
        for z_,r_ in((.955,.379),(.085,.286)):
            for dz in(-.026,.026): lathe('bd',[(r_-.004,z_+dz-.008),(r_+.006,z_+dz),(r_-.004,z_+dz+.008)],sv,128)
            for q in range(74): a_=2*pi*q/74; ball((r_*cos(a_),r_*sin(a_),z_),.0145,sv,2)
    elif shape=='ochoko':
        m=M('po'); z=m.sep(m.co())[2]; m.p(col=m.ramp(m.math('DIVIDE',z,.44),[(0,'#f1ece2'),(.60,'#f1ece2'),(.62,'#27407e'),(.68,'#27407e'),(.70,'#f1ece2'),(.80,'#f1ece2'),(.815,'#27407e'),(.84,'#27407e'),(.86,'#f1ece2')],'CONSTANT'),rough=.2,coat=1,coatr=.03,sss=.2,ssss=.05); mt=m.m
    elif shape=='terracotta':
        m=crackle('tc','#c4683c','#9a4524',7,.85); m.p(nor=m.bump(m.noise(m.co(),30,4),.25,.01)); mt=m.m; mod=lambda r,z,a:r*(1+.008*sin(z*70))
    elif shape=='kylix':
        m=M('ky'); s=m.sep(m.co()); an=m.math('ARCTAN2',s[1],s[0]); band=m.math('MULTIPLY',m.math('GREATER_THAN',s[2],.62),m.math('LESS_THAN',s[2],.745)); key=m.math('GREATER_THAN',m.math('SINE',m.math('MULTIPLY',an,34)),0); q=m.math('MULTIPLY',band,m.math('MAXIMUM',key,m.math('GREATER_THAN',m.math('ABSOLUTE',m.math('SUBTRACT',s[2],.682)),.045)))
        m.p(col=m.mix(q,'#0d0a09','#c8642c'),rough=.28,coat=.5,coatr=.1); mt=m.m
        for sg in(-1,1): tube('h',[(sg*.56,0,.62),(sg*.78,-.1,.68),(sg*.92,-.06,.80),(sg*.92,.06,.80),(sg*.78,.1,.68),(sg*.56,.02,.62)],.032,plain('kh','#0d0a09',.28))
    elif shape in('fincan','teacup'):
        mt=M('porc').p(col='#ece2cd',rough=.22,coat=1,coatr=.03,sss=.25,sssr=(1,.7,.4),ssss=.1).m; gd=brass('gd','#e0b25c',.16,False,.15); R=g['i'][0][0]; lathe('rm',spline([(a-.002,b-.03),(a+.007,b),(a-.008,b+.016),(c-.001,b)],5),gd,144)
        if shape=='fincan':
            zf=brass('zarf','#d5a04a',.22,False,.6); lathe('zf',spline([(0,.0),(.2,.0),(.235,.02),(.2,.05),(.07,.08),(.07,.1),(.16,.12),(.285,.3),(.325,.47),(.335,.48),(.318,.485),(.27,.31),(.14,.135),(0,.12)],9),zf,240,mod=lambda r,z,a:r*(1+(.035*abs(sin(a*8+z*9))*abs(sin(a*8-z*9))**.5 if .13<z<.46 else 0)))
            tube('h',[(.3,0,.42),(.46,0,.46),(.52,0,.34),(.4,0,.22),(.24,0,.22)],.02,zf)
        else:
            tube('hd',[(.46,0,.71),(.66,0,.79),(.80,0,.64),(.68,0,.45),(.40,0,.43)],.035,mt,taper=lambda t:1.1-.3*sin(pi*t)); lathe('sau',spline([(0,.03),(.3,.03),(.38,.045),(.62,.1),(.82,.155),(.835,.165),(.82,.17),(.6,.12),(.36,.07),(.28,.055),(0,.055)],8),mt,160); lathe('sr',spline([(.80,.150),(.838,.163),(.815,.176)],5),gd,160)
    elif shape=='coconut':
        m=M('coco'); v=m.co(scale=(1,1,.35)); n=m.noise(v,22,6,.75,1.2); m.p(col=m.ramp(n,[(.3,'#1f1209'),(.55,'#51331b'),(.8,'#8d6a42')]),rough=.9,nor=m.bump(n,.9,.03)); mt=m.m; fl=M('fl').p(col='#f4efe2',rough=.45,sss=.5,ssss=.1).m
        lathe('fl',spline([(.505,.9),(.47,.925),(.41,.91),(.465,.78),(.49,.5),(.36,.27),(.15,.15),(0,.14)],8),fl,120); lathe('ring',spline([(.3,.0),(.36,.03),(.3,.1),(.24,.05),(.3,0)],6),wood('rw','#4a2d14','#8a5e32',1.5,.6),80); mod=lambda r,z,a:r*(1+.012*sin(a*3)+.006*noise.noise(Vector((cos(a)*9,sin(a)*9,z*3))))
    elif shape=='kuksa':
        mt=wood('ku','#7a4f28','#d2a468',1.6,.5,'x',.25,.3,.8); 
        V=[]; box('hd',(.52,.2,.075),(.68,0,.44),mt,.035); lathe('ho',[(.0,-.045),(.045,-.045),(.045,.045),(0,.045)],plain('dk','#1b100a'),30,loc=(.83,0,.44)); mod=lambda r,z,a:r*(1+.02*sin(a*2+1)+.01*noise.noise(Vector((cos(a)*4,sin(a)*4,z*4))))
    elif shape=='pineapple':
        m=M('pine'); s=m.sep(m.co()); an=m.math('MULTIPLY',m.math('ARCTAN2',s[1],s[0]),13/(2*pi)); u=m.math('ADD',an,m.math('MULTIPLY',s[2],5.2)); w=m.math('SUBTRACT',an,m.math('MULTIPLY',s[2],5.2))
        def tr_(x): return m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',x),.5))
        e=m.math('MAXIMUM',tr_(u),tr_(w)); m.p(col=m.ramp(e,[(.05,'#5a3410'),(.12,'#d9962a'),(.38,'#c4821f'),(.46,'#4c4a14'),(.5,'#2c2a0c')]),rough=.55,nor=m.bump(m.ramp(e,[(0,1),(.3,.75),(.5,0)]),.9,.06)); mt=m.m; mod=lambda r,z,a:r*(1+.0*z)
        lathe('fl',spline([(.45,1.24),(.42,1.275),(.36,1.262),(.4,1.0),(.38,.6),(0,.4)],8),plain('yl','#f0c443',.4,sss=.5,ssss=.08),120)
    elif shape=='tiki':
        gl=M('glz'); v=gl.co(); at=gl.n('ShaderNodeAttribute',attribute_name='cv').outputs['Fac']; gl.p(col=gl.mix(gl.ramp(at,[(.35,0),(.75,1)]),gl.mix(gl.noise(v,5,5),'#1d5a4a','#2f8a6a'),'#0a1f1a'),rough=.16,coat=1,coatr=.03); mt=gl.m; seg=420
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
        mt=wood('hi','#cfa46a','#f0d6a4',1.2,.55,'x',.1,.4,.6); w=.42; h=.62; t=.05
        box('b',(2*w,2*w,.05),(0,0,.03),mt,.006)
        for k in(0,1):
            box('s',(2*w,t,h),(0,(-1)**k*(w-t/2),h/2),mt,.006); box('s',(t,2*w-2*t-.004,h),((-1)**k*(w-t/2),0,h/2),mt,.006)
        return
    ob=lathe('body',o+rim+i,mt,seg,mod=mod)
    if shape=='tiki':
        at=ob.data.attributes.new('cv','FLOAT','POINT'); at.data.foreach_set('value',[max(0,min(1,(.352-sqrt(v.co.x**2+v.co.y**2))/.045)) if .08<v.co.z<1.46 and sqrt(v.co.x**2+v.co.y**2)>.31 else 0 for v in ob.data.vertices])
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
        mt=leafmat('mint','#2f7a2a','#6fb545','#c9e88a',.42,7,.32,.9) if k=='mint' else leafmat('bas','#235a1c','#4f9a38','#a8d86a',.3,6,.25); b=top-.16 if iced else lv-.2
        if k=='mint': x=R*.22; q=1 if iced else .72; b+=.06; mint((x,-.06,b),(.10,-.24,1),1.12*q,3,mt); mint((x-.13,.05,b),(-.30,.05,1),1.0*q,5,mt); mint((x+.13,.04,b),(.42,.05,1),.96*q,6,mt); mint((x+.01,.12,b),(.02,.25,1),1.05*q,8,mt)
        else:
            for a,l in((.2,.42),(1.9,.38),(3.6,.34),(5.0,.36)): sprigleaf((R*.2,-.03,b+.13),(cos(a),sin(a),.7),l,l*.62,mt,bend=.9,fold=.3)
    elif k=='shiso':
        mt=leafmat('shi','#2f6f35','#69a94c','#b9dc84',.5,8,.3); sprigleaf((R*.1,-.02,top-.14),(.42,-.22,1),.66,.58,mt,bend=.6,fold=.3,serr=.32,wave=.1)
    elif k in('rosemary','spruce'):
        IN=I or [(R-.05,H),(R-.05,0)]; b=Vector((-R*.25 if R<.5 else R*.35,.0,max(IN[-1][1]+.06,(top-.22 if iced else lv-.4)))); d=(Vector((R*.93,-R*.28,H+.03))-b).normalized(); L=(Vector((R*.93,-R*.28,H+.03))-b).length+(.52 if k=='rosemary' else .42); mt=plain('ndl','#5d8f5e' if k=='rosemary' else '#3f7a4c',.55); tube('st',[b,b+d*L*.5,b+d*L+Vector((.06,0,0))],.014,plain('sg','#6b5a34'))
        V=[];F=[]
        for q in range(150):
            t=.30+.70*q/150; p=b+d*L*t; a=q*2.4; s1=d.cross(Vector((0,1,0))).normalized(); s2_=d.cross(s1); v=(s1*cos(a)+s2_*sin(a)+d*(.8 if k=='rosemary' else .55)).normalized(); l=(.17 if k=='rosemary' else .14)*(1.15-.6*t); w=v.cross(Vector((.3,.8,.1))).normalized()*.010; n=v.cross(w).normalized()*.004; b0=len(V); V+=[p-w,p+w,p+v*l*.8+w*.7,p+v*l,p+v*l*.8-w*.7,p+v*l*.5+n*1.6]; F+=[(b0,b0+1,b0+5),(b0+1,b0+2,b0+5),(b0+2,b0+3,b0+5),(b0+3,b0+4,b0+5),(b0+4,b0,b0+5)]
        obj('ndls',V,F,mt)
    elif k=='pineapple-leaf':
        mt=leafmat('pl','#1f4a22','#4f8a3c','#9cc45a',.45,3,.2)
        for a,l in((-.45,.95),(.05,1.12),(.5,.9)): sprigleaf((R*.1+a*.10,.10,top-.16),(.25+a*.8,.05,1),l,.17,mt,bend=.35,fold=.5)
        m=M('pw'); s=m.sep(m.co()); n=m.noise(m.co(scale=(1,1,5)),7,5); m.p(col=m.mix(m.math('GREATER_THAN',s[2],.17),m.mix(n,'#f3c637','#fbe487'),'#8a5a1c'),rough=.35,sss=.5,sssr=(1,.8,.3),ssss=.08,coat=.3)
        V=[(0,-.035,-.2),(-.2,-.035,.2),(.2,-.035,.2),(0,.035,-.2),(-.2,.035,.2),(.2,.035,.2),(0,-.035,.235),(0,.035,.235)]; o=fixn(obj('w',V,[(0,2,6,1),(3,4,7,5),(0,1,4,3),(1,6,7,4),(6,2,5,7),(2,0,3,5)],m.m,False)); o.modifiers.new('b','BEVEL').width=.012; o.location=(R*.94,-R*.3,H+.03); o.rotation_euler=(0,.16,-.30)
    elif k=='cherry':
        if opaque or iced or foam: cherry((R*.1,-Ri*.42,top+.09),.1,(.2,-.04,.34))
        else: zb=I[-1][1]+.115; cherry((.03,-.02,zb),.1,(R*.96-.03,-.1,H+.03-zb))
    elif k=='olive':
        m=plain('ol','#8a8f2e',.25,sss=.3,ssss=.05,coat=.6,coatr=.05); a,b=lean(R,H,I,lv); pick(a,b)
        for t in(.26,.44): p=a.lerp(b,t); ball(p,.085,m,4,.85); ball(p+Vector((.0,-.075,.02)),.022,plain('pm','#c0301c',.3))
    elif k=='evil-eye':
        a,b=lean(R,H,I or [(R,H),(R,.1)],lv,.45); pick(a,b); p=b+(b-a).normalized()*.1; m=M('naz'); s=m.sep(m.co()); q=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',s[0],s[0]),m.math('MULTIPLY',s[2],s[2]))); m.p(col=m.ramp(m.math('DIVIDE',q,.13),[(0,'#0a0f1e'),(.24,'#4aa3dc'),(.44,'#f4f4f0'),(.66,'#12389a')],'CONSTANT'),rough=.05,coat=1); ball(p,.13,m.m,4)
    elif k in('grapes','blackberry','lingonberry'):
        a,b=lean(R,H,I or [(R,H),(R,.1)],lv,.35)
        if k=='grapes':
            m=M('gr').p(col='#5a1c3a',rough=.25,sss=.5,sssr=(1,.2,.3),ssss=.08,coat=.3).m; tube('gs',[(R*.80,-.05,H-.10),(R*.93,-.06,H+.03),(R*1.03,-.08,H+.02),(R*1.1,-.12,H-.3)],.012,plain('gst','#6b5a2a'))
            for q in range(15): t=q/15; ball((R*1.02+rnd.uniform(-.11,.11)*(1-t*.7),-.14+rnd.uniform(-.07,.07)*(1-t),H+.02-.42*t),.066,m)
        elif k=='blackberry':
            m=M('bb').p(col='#1c0714',rough=.18,sss=.3,sssr=(1,.1,.3),ssss=.05,coat=.6).m; pick(a,b)
            for t in(.5,.68):
                p=a.lerp(b,t)
                for q in range(46): h=1-2*(q+.5)/46; an=q*2.4; rr=sqrt(1-h*h); ball(p+Vector((rr*cos(an)*.075,rr*sin(an)*.075,h*.095)),.026,m,2)
        else:
            m=M('lb').p(col='#a30c18',rough=.15,sss=.4,sssr=(1,.1,.1),ssss=.06,coat=.5).m
            for q in range(6): an=q*1.1; ball((Ri*.35*cos(an)+.05,-Ri*.35+Ri*.3*sin(an),top+.03+(.03 if q%3==0 else 0)),.05,m)
    elif k=='pomegranate':
        m=M('pg').p(col='#b80f1e',rough=.08,sss=.6,sssr=(1,.1,.1),ssss=.08,coat=.8).m
        for q in range(11): an=q*2.4; r=Ri*.62*sqrt((q+.5)/11); o=ball((r*cos(an),r*sin(an)-.03,top+.02),.036,m,2,1.35); o.rotation_euler=(rnd.random()*3,rnd.random()*3,0)
    elif k in('nutmeg','sumac','pistachio'):
        c,n,r={'nutmeg':('#6b3a1a',120,.007),'sumac':('#7a1420',150,.008),'pistachio':('#8fa548',70,.018)}[k]; mt=plain('sp',c,.8); V=[];F=[]
        for q in range(n):
            a=rnd.uniform(0,2*pi); rr=Ri*.8*rnd.random()**.7; s=r*rnd.uniform(.5,1.4); p=Vector((rr*cos(a),rr*sin(a),lv+.004)); b0=len(V); V+=[p+Vector((s,0,0)),p+Vector((-s*.6,s*.8,0)),p+Vector((-s*.5,-s*.8,0)),p+Vector((0,0,s))]; F+=[(b0,b0+1,b0+3),(b0+1,b0+2,b0+3),(b0+2,b0,b0+3)]
        obj('sp',V,F,mt,False)
    elif k=='coffee-beans':
        m=plain('cf','#2a140a',.35,coat=.3)
        for q in range(3):
            a=q*2.094+.4; p=(Ri*.24*cos(a),Ri*.24*sin(a)-.02,top+.02); o=ball(p,.062,m,4); o.scale=(1.25,.85,.5); o.rotation_euler=(0,0,a); g_=tube('gv',[(p[0]-.07*cos(a),p[1]-.07*sin(a),p[2]+.026),(p[0],p[1],p[2]+.034),(p[0]+.07*cos(a),p[1]+.07*sin(a),p[2]+.026)],.006,plain('gvv','#0c0502',.8))
    elif k in('rose-petal','cherry-blossom'):
        if k=='rose-petal':
            m=M('rp').p(col='#b3173a',rough=.5,sheen=.4,sss=.2,sssr=(1,.1,.2),ssss=.04).m
            for a,p in((.3,(.06,-.1)),(2.4,(-.12,.02))): uvmesh('rp',lambda u,v:((u*2-1)*.13*sin(pi*min(1,.12+v*.75))**.6,.24*v-.1,.07*((u*2-1)**2)+.05*v*v),10,12,m,(p[0]*Ri/.4,p[1],top+.012),(.05,0,a))
        else: blossom((Ri*.1,-.04,top+.02),(.12,.1,.3),petalmat(),plain('sf','#e8b7a0'),plain('an','#e0a13a'),.2,.25,2)
    elif k=='star-anise':
        m=plain('sa','#5a2c14',.55); p=Vector((Ri*.05,-Ri*.2,top+.02))
        for q in range(8):
            a=q*pi/4; o=ball(p+Vector((.085*cos(a),.085*sin(a),0)),.05,m,3); o.scale=(1.5,.55,.5); o.rotation_euler=(0,-.2,a); s=ball(p+Vector((.09*cos(a),.09*sin(a),.022)),.016,plain('sd','#c07a35',.15),2)
        ball(p,.03,m,2)
    elif k in('salt-rim','sugar-rim'):
        mt=plain('sl','#fbf8f0',.5,em='#fff3e0',ems=.28); V=[];F=[]
        for q in range(2800):
            a=rnd.uniform(0,2*pi); z=H-.06*rnd.random()**1.4+.008; p=Vector(((R+.004)*cos(a),(R+.004)*sin(a),z)) if z<H else Vector(((R-.012*rnd.random())*cos(a),(R-.012*rnd.random())*sin(a),H+.006)); s=rnd.uniform(.0035,.0075); b0=len(V)
            for v in((1,1,1),(-1,-1,1),(-1,1,-1),(1,-1,-1)): V.append(p+Vector([x*s for x in v]))
            F+=[(b0,b0+1,b0+2),(b0,b0+3,b0+1),(b0,b0+2,b0+3),(b0+1,b0+3,b0+2)]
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
    rnd=random.Random(hash(d['id'])%9999 if 0 else sum(map(ord,d['id']))); sh=d['gl']; g=SH[sh]; clear=sh in CLEAR; env(.62 if clear else 4.2 if sh in('mug','fincan') else 3.4 if sh=='julep' else 1.7)
    if g: H=g['o'][-1][1]; R=g['o'][-1][0]; I=spline(g['i'],8); lv=g['level']
    else: H=.62; R=.37; lv=.54; I=None
    lv=lv-(.13 if d['ice']=='sphere' and part=='all' and sh=='rocks' else 0); Ri=inner_r(I,lv) if I else .36; c=col or d['col']
    if clear:
        gm=glass('g',ior=1.5)
        if sh=='ryumka': m=M('fr'); z=m.sep(m.co())[2]; m.p(col='#f4fbff',trans=1,ior=1.45,rough=m.math('MULTIPLY',m.ramp(m.math('DIVIDE',z,.86),[(.25,.1),(.5,1),(.86,1),(.95,.15)]),.42),nor=m.bump(m.noise(m.co(),40,4),.2,.006)); gm=m.m
        if sh=='iceglass': gm=ice_mat(1.2,'ig')
        o=spline(g['o'],8); i=I; (a,b),(e,f)=o[-1],i[0]; rim=[(a+(e-a)*(.5-.5*cos(pi*t/6)),b+.007*sin(pi*t/6)) for t in range(1,6)]; lathe('glass',o+rim+i,gm,144)
        if sh=='toddy': tube('h',[(.345,0,1.12),(.58,0,1.14),(.66,0,.86),(.56,0,.58),(.335,0,.56)],.034,gm)
        if sh=='beaker':
            w=plain('mk','#efe9da',.6)
            for q in range(5): lathe('mk',[(.4215,.25+.15*q-.004),(.4225,.25+.15*q),(.4215,.25+.15*q+.004)],w,144).data.polygons.foreach_get
            for o_ in [o for o in S_().objects if o.name.startswith('mk')]:
                bm=bmesh.new(); bm.from_mesh(o_.data); kill=[v for v in bm.verts if not(-2.35<math.atan2(v.co.y,v.co.x)<-1.75)]; bmesh.ops.delete(bm,geom=kill,context='VERTS'); bm.to_mesh(o_.data); bm.free()
        if sh=='flask': lathe('ck',spline([(.24,0),(.33,.0),(.35,.05),(.31,.1),(.24,.09),(.24,0)],5),plain('cork','#a5794a',.9),80)
    else: body(sh,g)
    if part=='shell': return light(d,H,lv,g,'shell')
    global DENS,CRUSH,HAZE; HAZE=bool(d['op'] and d['fiz'] and not d['cream']); CRUSH=d['ice']=='crushed' and part=='all'; DENS=dict(cube=1.55,sphere=1.35,collins=2.3,crushed=2.7).get(d['ice'] if part=='all' else '',1.0); ly=d.get('ly') if part=='all' else None; ice=d['ice'] if part=='all' else 'none'; foam=part=='all' and (d['foam']); cream=d['cream'] or (d['op'] and d['m']!='x' and not d.get('fiz') and False)
    L=max(.3,Ri*1.5); sol=0
    if not I:
        box('mq',(.72,.72,lv-.06),(0,0,.06+(lv-.06)/2),drinkmat(c,.6,d['op'],cream,0),0)
    elif ly:
        tot=sum(x['ml'] for x in ly); z0=I[-1][1]; vol=lambda z:z; z=z0
        for n,x in enumerate(ly):
            z1=z+(lv-z0)*x['ml']/tot; cr=max(s2(x['color']))>.75 and max(s2(x['color']))-min(s2(x['color']))<.25 or 'cream' in x.get('id','')
            pour(I,z1,drinkmat(x['color'],L,cr,cr,0),bottom=None if n==0 else z+.002,men=.012 if n==len(ly)-1 else .001,name='ly'); z=z1
    else:
        opq=d['op'] or not clear; lf=lv-(.12*(H/1.4)**.5*d.get('fh',1) if foam else 0)
        pour(I,lf,drinkmat(c,L,d['op'],cream or (d['op'] and not d['fiz']),0) if clear else (M('sf').p(col=c,rough=.05,coat=1,coatr=.02,sss=.3,ssss=.05).m),men=.02 if not foam else .002)
        if foam:
            f=M('foam'); v=f.co(); fc=[min(1,.80+.2*x) for x in s2(c)]; hx='#%02x%02x%02x'%tuple(int(255*(x*.55+y*.45)) for x,y in zip((.97,.95,.90),fc)); f.p(em=hx,ems=.30,col=hx,rough=.65,sss=.6,sssr=(1,.8,.6),ssss=.05,nor=f.bump(f.vor(v,70),.3,.005)); pour(I,lv,f.m,men=.012,bottom=lf+.004,name='foam'); sol=lv+.012
    # ice
    if I and clear or ice!='none' and I:
        zb=I[-1][1]; rb=lambda z:inner_r(I,max(zb+.02,min(z,H-.02)))
        dp=lv-zb; obs=[]; liq=[o for o in bpy.context.scene.objects if o.name.split('.')[0] in('liquid','ly','foam')]; sd=sum(map(ord,d['id'])); seen=max(zb,lv-.55) if not clear else zb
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
            w=rb(lv*.8); hh=min(dp,1.0 if clear else .5)+.24; n=int(min(230,max(14,3.14*w*w*hh*.62/.00150))); z0=zb if dp<1.05 and clear else max(zb,lv-(1.05 if clear else .5))
            for q in range(n):
                o=fz.pebble('ice',rnd.uniform(.085,.14),sd*3+q); a=rnd.uniform(0,6.28); rr=(w-.12)*sqrt(rnd.random()); o.location=(rr*cos(a),rr*sin(a),z0+.15+q*(3.4/n)); o['s']=(.13,.13,.13); obs.append(o)
        if obs:
            if ice in('cube','crushed'):
                fz.settle_in(obs,I,lv,H,rnd,55); keep=[]
                for o in obs:
                    c=o.matrix_world.translation; lim=lv+(s*.42 if ice=='cube' else .20+R*.18*(1-(c.x**2+c.y**2)/max(.01,R*R)))
                    if c.z>lim or c.z<seen-.2 or sqrt(c.x**2+c.y**2)>R: bpy.data.objects.remove(o)
                    else: keep.append(o)
                obs=keep
            sol=max((max((o.matrix_world@v.co).z for v in o.data.vertices) for o in obs),default=lv)
            if ice!='crushed':
                bpy.context.view_layer.update(); ck=fz.crack_mat(); sk=fz.streak_mat()
                for q,o in enumerate(obs): fz.heart(o,o['s'],sd+q*5,None,(ck,1 if random.Random(sd+q*37).random()<.45 else 0)); fz.air(o,o['s'],sd+q*5,sk)
            else:
                pass
            fz.displace(liq,obs,I,lv)
    if d['fiz'] and part=='all' and clear and not d['op']:
        bm=glass('bb',ior=1.0/1.345+.0); V=[]
        for q in range(70):
            z=rnd.uniform(I[-1][1]+.05,lv-.02); r=inner_r(I,z)*.985-rnd.random()**3*.16; a=rnd.uniform(-pi,0); o=ball((r*cos(a),r*sin(a),z),rnd.uniform(.005,.013),bm,1)
    if part=='all':
        if d['g']=='edible-glitter' and clear:
            gm=M('glit').p(col='#f1ecff',metal=1,rough=.12,em='#e8dcff',ems=.9).m; V=[];F=[]
            for q in range(170):
                z=rnd.uniform(I[-1][1]+.04,lv-.02); r=inner_r(I,z)*.94*sqrt(rnd.random()); a=rnd.uniform(0,6.28); p=Vector((r*cos(a),r*sin(a),z)); s=rnd.uniform(.005,.012); u=Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized(); w=u.cross(Vector((.3,.5,.8))).normalized(); b0=len(V); V+=[p+u*s,p+w*s,p-u*s,p-w*s]; F.append((b0,b0+1,b0+2,b0+3))
            obj('glit',V,F,gm,False)
        elif d['g'] not in('none','edible-glitter'):
            before=set(bpy.context.scene.objects); garnish(d['g'],R,Ri,H,lv,sol,rnd,not clear,I,g['o'] if g else None,foam)
            if not(d['g']=='cherry' and clear and not sol): laid(d['g'],before)
        if sh in('tiki','pineapple','coconut') : 
            st=M('straw'); z=st.sep(st.co())[2]; tube('straw',[(-R*.35,.05,lv-.1),(-R*.75,.12,H+.62)],.035,plain('bam','#d9b36a',.5))
    light(d,H,lv,g,part)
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
    if d['gl']=='julep': # silver shows only what stands around it: softboxes left and right, a dim one behind the camera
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
FAR=float(os.environ.get('FAR','3.4')); FLO=float(os.environ.get('FLO','.62')); FNS=float(os.environ.get('FNS','3.4')); FS=float(os.environ.get('FS','.5')); SL=float(os.environ.get('SL','4')); FN=float(os.environ.get('FN','1.8')); GLOW=float(os.environ.get('GLOW','.25')); BY=float(os.environ.get('BY','1.25')); BN=float(os.environ.get('BN','.2'))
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
