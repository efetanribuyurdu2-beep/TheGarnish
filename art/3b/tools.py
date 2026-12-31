# the bartender's tools for Guided Making: a crystal double jigger, a measuring jug, a cut mixing glass, a shaker in each
# world's own metal (open, to pour into; shut, to shake) and a bar spoon.
#   ../bv/bin/python tools.py <scale> <samples> [jig60 jig30 jug mixing tin-<world> shut-<world> spoon]
import sys, os, json
ARGS=sys.argv[1:]
sys.argv=['live.py','1','1','none']
import live
from live import *
from drink import *
import drink as DR
q=float(ARGS[0]) if ARGS else 1; sm=int(ARGS[1]) if len(ARGS)>1 else 48; what=ARGS[2:]
W9='maison anatolia cosmos jazz sakura alchemist tiki boreal riviera'.split()
SG=lambda *p: list(p)
def dense(P,n):
    """a profile cut into n even steps, for the cuts to have something to bite"""
    L=[0]
    for a,b in zip(P,P[1:]): L.append(L[-1]+math.dist(a[:2],b[:2]))
    out=[]; j=0
    for k in range(n+1):
        t=L[-1]*k/n
        while j<len(L)-2 and L[j+1]<t: j+=1
        f=(t-L[j])/max(1e-9,L[j+1]-L[j]); a,b=P[j],P[j+1]; out.append((a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f))
    return out
T=dict(
 jig60=dict(o=[(0,.66),(.05,.645),(.30,.03),(.318,.004,1),(.336,.006),(.345,.025),(.10,.72),(.082,.79),(.10,.86),(.448,1.70)],i=[(.434,1.704),(.075,.945),(.045,.915),(0,.905)],level=1.62),
 jig30=dict(o=[(0,.86),(.05,.845),(.405,.03),(.425,.004,1),(.443,.006),(.452,.025),(.10,.92),(.082,.99),(.10,1.06),(.352,1.70)],i=[(.338,1.704),(.075,1.145),(.045,1.115),(0,1.105)],level=1.63),
 jug=dict(o=[(0,.02),(.36,.02),(.40,0),(.425,.015),(.43,.05),(.44,.6),(.452,1.46)],i=[(.434,1.463),(.420,.6),(.41,.12),(.37,.075),(0,.07)],level=1.36),
 mixing=dict(o=[(0,.03),(.33,.03),(.385,0),(.42,.02),(.432,.07),(.436,.5),(.436,1.1),(.442,1.52)],i=[(.418,1.524),(.405,1.1),(.40,.5),(.385,.23),(.31,.165),(0,.155)],level=1.38),
 tin=dict(o=[(0,.0),(.24,.0),(.275,.018),(.285,.05),(.325,.55),(.372,1.15),(.386,1.40)],i=[(.370,1.402),(.355,1.15),(.31,.55),(.268,.07),(.23,.03),(0,.03)],level=1.26))
SH.update(T); CLEAR.update({'jig60','jig30','jug','mixing'})
def volz(I,H,f):
    """the height at which a fraction f of what fits under the lip stands"""
    zb=I[-1][1]; n=400; v=[0]
    for k in range(1,n+1): r=inner_r(I,zb+(H-zb)*k/n); v.append(v[-1]+r*r)
    k=next(k for k in range(n+1) if v[k]>=f*v[-1]); return zb+(H-zb)*k/n
def arc(name,r,z,a0,a1,h,mat,d=.0018):
    V=[];F=[];n=40
    for k in range(n+1):
        a=a0+(a1-a0)*k/n
        for dr,dz in((0,-h),(d,0),(0,h)): V.append(((r+dr)*cos(a),(r+dr)*sin(a),z+dz))
    for k in range(n):
        for j in range(2): F.append((k*3+j,(k+1)*3+j,(k+1)*3+j+1,k*3+j+1))
    return obj(name,V,F,mat)
def lip(a0,wide,z0,out):
    """a pouring lip: the rim drawn out on one side"""
    def f(r,z,a):
        if z<z0 or r<.2: return r
        d=(a-a0+pi)%(2*pi)-pi; u=max(0,1-(d/wide)**2)**1.5; return r+out*u*((z-z0)/.2)**1.7
    return f
MET=dict(maison=('#e0b059',.13),anatolia=('#c9744a',.2),cosmos=('#5d5a86',.16),jazz=('#d8d3ca',.10),sakura=('#8f1d17',.12),alchemist=('#a87f3c',.27),tiki=('#b98243',.3),boreal=('#dfe9ee',.22),riviera=('#dedad2',.10))
def metal(w,part='body'):
    c,r=MET[w]; m=M('met-'+part); v=m.co(); s=m.sep(v); an=m.math('ARCTAN2',s[1],s[0]); z=s[2]
    if w=='anatolia': # beaten copper, tinned where the hand wears it
        h=m.vor(v,13); m.p(col=m.mix(m.ramp(m.noise(v,3,6),[(.4,0),(.75,.55)]),c,'#6e2c16'),metal=1,rough=.2,nor=m.bump(h,.42,.035))
    elif w=='sakura': # vermilion lacquer
        if part!='body': return brass('gd','#e6bd62',.14,False,.1)
        m.p(col=m.mix(m.ramp(m.noise(v,2.2,4),[(.35,0),(.75,.5)]),'#a3241b','#6d120f'),rough=.16,coat=1,coatr=.02)
    elif w=='cosmos': # titanium, blued by heat: violet at the foot, steel at the shoulder
        m.p(col=m.ramp(m.math('ADD',m.math('DIVIDE',z,2.1),m.math('MULTIPLY',m.math('SUBTRACT',m.noise(v,2.5,3),.5),.14)),[(.0,'#33305e'),(.25,'#5a4a9a'),(.45,'#7c78b8'),(.65,'#8fa2c4'),(1,'#c9cfdd')]),metal=1,rough=r,aniso=.5)
    elif w=='tiki': # bamboo round a steel cup: the canes, their joints
        if part!='body': return brass('cu','#b5713d',.24,False,.4)
        k=m.math('FRACT',m.math('MULTIPLY',m.math('ADD',m.math('DIVIDE',an,2*pi),.5),22)); id_=m.math('FLOOR',m.math('MULTIPLY',m.math('ADD',m.math('DIVIDE',an,2*pi),.5),22))
        cane=m.math('SUBTRACT',1,m.math('POWER',m.math('ABSOLUTE',m.math('SUBTRACT',m.math('MULTIPLY',k,2),1)),3)); nz=m.noise(m.comb(m.math('MULTIPLY',id_,3.7),0,m.math('MULTIPLY',z,1.2)),2.2,4)
        fb=m.noise(m.comb(m.math('MULTIPLY',an,26),0,m.math('MULTIPLY',z,1.1)),3,5); jt=m.math('LESS_THAN',m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',m.math('ADD',m.math('MULTIPLY',z,1.25),m.math('MULTIPLY',id_,.381))),.5)),.013)
        col=m.mix(m.ramp(nz,[(.35,0),(.7,1)]),'#d8b065','#a8772f'); col=m.mix(m.ramp(fb,[(.45,0),(.8,.5)]),col,'#6e4a1d'); col=m.mix(jt,col,'#4a2f12'); col=m.mix(m.ramp(k,[(0,1),(.07,0),(.93,0),(1,1)]),col,'#2a1807')
        m.p(col=col,rough=.34,coat=.35,coatr=.12,nor=m.bump(m.math('ADD',cane,m.math('MULTIPLY',jt,.5)),.6,.02))
    elif w=='boreal': # steel with the cold breathed on it
        fr=m.math('MULTIPLY',m.ramp(m.math('DIVIDE',z,1.4),[(.05,1),(.55,.95),(.82,.1),(.92,0)]),m.ramp(m.noise(v,30,5),[(.3,.65),(.7,1)])) if part=='body' else 0
        if part=='body': m.p(col=m.mix(fr,'#c9d4da','#eaf3f6'),metal=m.math('SUBTRACT',1,m.math('MULTIPLY',fr,.25)),rough=m.math('ADD',.13,m.math('MULTIPLY',fr,.38)),nor=m.bump(m.vor(v,44),.12,.004))
        else: m.p(col='#c9d4da',metal=1,rough=.13)
    elif w=='alchemist': return brass('br',c,.24,True,.75)
    elif w=='jazz': m.p(col='#d9d4ca',metal=1,rough=m.math('ADD',.07,m.math('MULTIPLY',m.ramp(m.noise(v,4,6),[(.45,0),(.8,1)]),.12)))
    elif w=='riviera': m.p(col='#dcd8d0',metal=1,rough=.09)
    else: m.p(col=c,metal=1,rough=r)
    return m.m
def rib(w,o0=None):
    """what a world's smith does to the wall: Maison flutes it, Jazz sets it in facets"""
    if w=='maison': return lambda r,z,a: r-(.011*abs(sin(a*20)) if .10<z<1.12 and r>.2 else 0)
    if w=='jazz': return lambda r,z,a: r*(1-.020*(1-abs(cos(a*6)))) if .06<z<1.30 and r>.2 else r
    return None
def bands(w,mt):
    """rings, enamel, rivets, rope on the body"""
    ro=lambda z: inner_r([p[:2] for p in reversed(spline(T['tin']['o'],10))],z)
    ring=lambda z,h,m_,d=.008,seg=160: lathe('bn',spline([(ro(z-h)-.004,z-h),(ro(z)+d,z-h*.6),(ro(z)+d,z+h*.6),(ro(z+h)-.004,z+h)],4),m_,seg)
    if w=='maison': [ring(z,.012,mt,.010) for z in(1.17,1.21,1.25)]; ring(.07,.022,mt,.010)
    if w=='anatolia':
        for z in(1.10,1.24): ring(z,.011,mt,.010)
        for k in range(26): # tulips tapped into the band with a punch, seen as studs
            a=2*pi*k/26; ball((ro(1.17)*cos(a),ro(1.17)*sin(a),1.17),.017,mt,2)
    if w=='cosmos':
        lm=emit('ln','#a99bff',2.6); ring(.98,.007,lm,.004); ring(.10,.006,lm,.004)
    if w=='jazz':
        bk=plain('ink','#0c0a0a',.25,coat=1,coatr=.05)
        for z in(1.02,1.075,1.13): ring(z,.014,bk,.006)
    if w=='sakura':
        ring(.045,.028,mt,.006); ring(1.33,.03,mt,.006)
    if w=='alchemist':
        for z in(.16,1.12): 
            ring(z,.034,mt,.012)
            for k in range(20): a=2*pi*(k+.5)/20; ball(((ro(z)+.012)*cos(a),(ro(z)+.012)*sin(a),z),.013,mt,2)
    if w=='tiki':
        rp=M('rope'); v=rp.co(); s=rp.sep(v); an=rp.math('ARCTAN2',s[1],s[0]); rp.p(col=rp.mix(rp.ramp(rp.noise(v,24,4),[(.3,0),(.7,1)]),'#cfae7a','#8a6636'),rough=.9,nor=rp.bump(rp.math('SINE',rp.math('ADD',rp.math('MULTIPLY',an,70),rp.math('MULTIPLY',s[2],160))),.7,.012))
        for z in(.20,.235,.27,1.12,1.155,1.19): lathe('rp',[(ro(z)+.002+.020*cos(t*pi/5),z+.0185*sin(t*pi/5)) for t in range(11)],rp.m,160)
    if w=='boreal': ring(1.27,.010,mt,.008); ring(1.31,.010,mt,.008)
    if w=='riviera':
        e=M('en'); v=e.co(); s=e.sep(v); an=e.math('ARCTAN2',s[1],s[0]); u=e.math('MULTIPLY',an,9/ (2*pi)*2); zz=e.math('DIVIDE',e.math('SUBTRACT',s[2],1.06),.085); w1=e.math('LESS_THAN',e.math('ABSOLUTE',e.math('SUBTRACT',zz,e.math('MULTIPLY',e.math('SINE',e.math('MULTIPLY',an,18)),.45))),.17); d1=e.math('GREATER_THAN',e.math('MULTIPLY',e.math('SINE',e.math('ADD',e.math('MULTIPLY',an,18),0)),e.math('MULTIPLY',zz,-1)),.42)
        e.p(col=e.mix(e.math('MAXIMUM',w1,d1),'#f2ecdd','#1f479c'),rough=.14,coat=1,coatr=.03); ring(1.06,.10,e.m,.006); ring(.955,.010,mt,.010); ring(1.165,.010,mt,.010)
def tin(w,shut=False):
    mt=metal(w); m2=metal(w,'trim'); g=T['tin']; o=spline(g['o'],10); i=spline(g['i'],8); (a,b),(c,d)=o[-1],i[0]; rim=[(a+(c-a)*(.5-.5*cos(pi*t/6)),b+.010*sin(pi*t/6)) for t in range(1,6)]; f=rib(w)
    lathe('tin',dense(o,150)+rim+i if f else o+rim+i,mt,480 if f else 192,(lambda r,z,a_,f=f: f(r,z,a_)) if f else None); bands(w,m2)
    if not shut: return
    # the shoulder with its strainer inside, and the cap
    s=[(.360,1.34),(.392,1.36),(.396,1.385),(.392,1.41),(.372,1.50),(.318,1.62),(.246,1.705),(.222,1.745),(.219,1.80)]
    if w=='jazz': s=[(.360,1.34),(.392,1.36),(.396,1.40,1),(.350,1.41,1),(.346,1.50,1),(.300,1.51,1),(.296,1.60,1),(.246,1.61,1),(.242,1.70,1),(.222,1.71),(.219,1.80)]
    lathe('sho',spline(s,8),m2 if w in('sakura','tiki') else metal(w,'trim'),192)
    k=[(.205,1.70),(.236,1.715),(.240,1.74),(.234,1.90),(.215,1.99),(.165,2.055),(.08,2.085),(0,2.09)]
    if w=='maison': k=[(.205,1.70),(.236,1.715),(.240,1.74),(.236,1.88,1),(.196,1.89,1),(.192,1.97,1),(.148,1.98,1),(.143,2.05,1),(.09,2.06),(0,2.085)]
    if w=='jazz': k=[(.205,1.70),(.236,1.715),(.240,1.74),(.236,1.90,1),(.190,1.91,1),(.186,2.00,1),(.12,2.01,1),(.115,2.08,1),(0,2.09)]
    if w=='cosmos': k=[(.205,1.70),(.236,1.715),(.240,1.74),(.240,1.86),(.225,1.96),(.175,2.05),(.095,2.105),(0,2.12)]
    lathe('cap',spline(k,8),m2,160,(lambda r,z,a_: r-(.006*abs(sin(a_*24)) if 1.76<z<1.87 and r>.2 else 0)) if w in('alchemist','riviera') else None)
    if w in('anatolia','alchemist','riviera'): ball((0,0,2.125),.05,m2,4)
    if w=='sakura': lathe('kg',spline([(.236,1.73),(.246,1.745),(.236,1.76)],4),m2,160)
    if w=='boreal': [lathe('kg',spline([(.232,z-.012),(.244,z),(.232,z+.012)],4),m2,160) for z in(1.80,1.85)]
def soft(H,w):
    """polished metal shows only what stands round it: softboxes, a dark between them, the bar's warm lamp"""
    a,b,c=KEY[w]; dim=w in('sakura',); k=.8 if dim else 1
    for x,y,wd,e_,hx in((-2.1,-1.5,1.3,3.2*k,'#fff6ea'),(1.9,-2.3,.5,4.2*k,'#fff1de'),(2.4,.1,.7,2.4*k,a),(-.4,-4.4,1.3,.55*k,b),(-2.2,.9,.5,2.2*k,c)):
        st=plane('card',wd,3.8,(x,y,1.25),emit('strip',hx,e_),(pi/2,0,math.atan2(-x,y))); st.visible_camera=st.visible_diffuse=st.visible_shadow=False
    f=plane('floor',4,4,(0,0,-.02),plain('fl',dict(sakura='#c9a983',boreal='#8fa0a6',riviera='#5a4a38').get(w,'#3a2416'),.5)); f.visible_camera=f.visible_shadow=False
def rim_of(kind):
    S=S_(); g=T[kind]
def clear_tool(kind,part):
    g=T[kind]; H=g['o'][-1][1]; R=g['o'][-1][0]; I=spline(g['i'],8); lv=g['level']; env(.62); gm=glass('g',ior=1.5); o=spline(g['o'],8)
    (a,b),(e,f)=o[-1],I[0]; rim=[(a+(e-a)*(.5-.5*cos(pi*t/6)),b+.007*sin(pi*t/6)) for t in range(1,6)]
    if kind=='mixing':
        ro=lambda z: inner_r([p[:2] for p in reversed(o)],z); N=15; z0,z1=.17,1.06; K=N*2*pi/(2*pi*.436)
        def cut(r,z,a_):
            if not(z0<z<z1) or r<ro(z)-.012: return lp(r,z,a_)
            e_=min(1,(z-z0)/.05,(z1-z)/.05); u=(a_*N/(2*pi)); v=(z-z0)*2.35; g1=abs((u+v)%1-.5)*2; g2=abs((u-v)%1-.5)*2; d=max(max(0,1-(1-g1)/.42),max(0,1-(1-g2)/.42)); return r-.034*d*e_
        lp=lip(pi,.34,1.30,.055); lathe('glass',dense(o,420)+rim+I,gm,900,cut)
        st=[(0,.031)] # a star under the foot
    elif kind=='jug':
        lathe('glass',dense(o,120)+rim+dense(I,120),gm,240,lip(pi,.42,1.18,.13))
        tube('h',[(.44,0,1.22),(.58,0,1.27),(.75,0,1.20),(.78,0,.95),(.74,0,.62),(.60,0,.42),(.43,0,.40)],.045,gm,14)
    else:
        lathe('glass',o+rim+I,gm,192); w=I[-1][1]-.115; gd=brass('gd','#e2b65f',.12,False,.05)
        lathe('wr',spline([(.078,w-.034),(.108,w-.03),(.118,w-.012),(.118,w+.012),(.108,w+.03),(.078,w+.034)],6),gd,144)
        mk=plain('mk','#f4efe4',.45)
        for fr in(.25,.5,.75):
            z=volz(I,H-.035,fr); ou=[p for p in o if p[1]>I[-1][1]-.06]; r=inner_r(ou,z); arc('mk',r+.0012,z,-1.05 if fr!=.5 else -1.25,-.45,.0045,mk)
    if part=='shell': pass
    else: pour(I,lv if kind=='mixing' else H-.045,drinkmat('#f7f3ea',max(.3,inner_r(I,lv)*1.5),False,False,0),men=.012)
    light(dict(gl=kind,w='all',ice='none'),H,lv if kind=='mixing' else H-.045,g,part)
def measure(S,cam,kind):
    g=T[kind]; I=spline(g['i'],8); zb=I[-1][1]; H=g['o'][-1][1]; vol=0; pr=[]; n=40; lv_=min(H-.05,g['level']+.03)
    for k in range(n+1):
        z=zb+(H-zb)*k/n; r=max(.004,inner_r(I,z))
        if k: vol+=pi*r*r*(H-zb)/n
        c=pt(S,cam,0,0,z); e=pt(S,cam,r,0,z); b=pt(S,cam,0,-r,z); pr.append([round(c[1],4),round(e[0]-c[0],4),round(b[1]-c[1],4),round(vol*1000)])
    return dict(p=pr,lv=round((lv_-zb)/(H-zb),3),R=round(g['i'][0][0],3),H=round(H,3),rim=pt(S,cam,0,0,H),clear=kind in CLEAR)
ALL=['jig60','jig30','jug','mixing','spoon']+['tin-'+w for w in W9]+['shut-'+w for w in W9]
def put(k,m): # the other jobs write here too: read it again just before
    J=json.load(open('lv/meta.json')); J['v'][k]=m; json.dump(J,open('lv/meta.json','w'))
if __name__=='__main__':
    os.makedirs('se',exist_ok=True); Q='' if q>=1 else '-q'
    for it in what or ALL:
        kind,_,w=it.partition('-')
        if kind in CLEAR:
            for part in('shell','fill'):
                kit.reset(3); clear_tool(kind,part); S,cam=view(sm,q); go(S,f'{"tq" if Q else "lv"}/{kind}-{part}.png')
            m_=measure(S,cam,kind); put(kind,m_)
            if not Q and kind!='jig30': # empty, on the bar while everything is got ready
                import shutil; n_='se/tool-'+dict(jig60='jigger').get(kind,kind); shutil.copy(f'lv/{kind}-shell.png',n_+'.png'); json.dump(dict(w=S.render.resolution_x,h=S.render.resolution_y,u=PX*q,bx=.5,by=1-pt(S,cam,0,0,0)[1],H=m_['H']),open(n_+'.json','w'))
        elif kind=='tin':
            kit.reset(3); env(1.5); tin(w); light(dict(w=w,gl='julep_',ice='none'),1.4,1,None); soft(1.4,w); S,cam=view(sm,q); go(S,f'{"tq" if Q else "lv"}/tin-{w}-shell.png'); w=='maison' and put('tin',measure(S,cam,'tin'))
        elif kind=='shut':
            kit.reset(3); env(1.5); tin(w,True); light(dict(w=w,gl='julep_',ice='none'),2.1,1,None); soft(2.1,w); win=(-.62,.62,-.14,2.34); S,cam=view(sm,q,win); o_=f'{"tq" if Q else "se"}/shaker-{w}.png'; go(S,o_); f=pt(S,cam,0,0,0)
            json.dump(dict(w=S.render.resolution_x,h=S.render.resolution_y,u=PX*q,bx=f[0],by=1-f[1],H=2.12),open(o_[:-4]+'.json','w'))
        elif kind=='spoon':
            kit.reset(3); env(1.4); mt=brass('sp','#dcd6cb',.12,False,.1); V=[];F=[]; n=520; L=2.75 # a twisted square rod
            for k in range(n+1):
                z=.30+L*k/n; tw=1 if .7<z<2.5 else 0; ph=(min(max(z,.7),2.5)-.7)*26; r=.0225
                for j in range(12):
                    a=2*pi*j/12; rr=r*(1+.22*cos(3*a))if tw else r*.95; V.append((rr*cos(a+ph),rr*sin(a+ph),z))
            for k in range(n):
                for j in range(12): F.append((k*12+j,k*12+(j+1)%12,(k+1)*12+(j+1)%12,(k+1)*12+j))
            obj('rod',V,F,mt); ball((0,0,3.08),.062,mt,4); b=ball((0,0,.17),.1,mt,4); b.scale=(.92,.34,1.62); light(dict(w='all',gl='julep_',ice='none'),2.4,1,None); soft(2.4,'maison')
            win=(-.16,.16,-.04,3.20); S,cam=view(sm,q,win); go(S,f'{"tq" if Q else "lv"}/spoon.png')
