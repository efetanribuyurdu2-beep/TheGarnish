from room import *
F=(1.1,1.0)
# the house in its three colours: black marble and honey onyx (noir), azurite and moonlit agate (midnight), rosso levanto and garnet onyx (bordeaux)
PAL='noir'
C=dict(noir=dict(fill='#0a0705',m0='#040405',m1='#0e0c0d',vein='#cdb78e',k=1,wall='#8a5a3a',gain=.55,glow=('#6e2606','#c9661a','#f0a448','#ffdc9c'),deep='#4a1a06',base='#5a2a0c',lamp='#ffb468',brass='#dba956'),
 midnight=dict(fill='#04060f',m0='#030716',m1='#0d2050',vein='#e0c88e',k=1.5,wall='#4a5f98',gain=1.2,glow=('#050a1e','#142a56','#4a6ba4','#d6dff0'),deep='#020820',base='#050e30',wash='#8fa6ea',lamp='#cfe0ff',brass='#e0b868'),
 bordeaux=dict(fill='#0c0406',m0='#12020a',m1='#3c0a18',vein='#ecd6c4',k=1.6,wall='#8e2c3e',gain=1.1,glow=('#22030a','#5e0f1a','#ac3e30','#ffcb98'),deep='#1c0208',base='#36080e',wash='#ff8f8a',lamp='#ffab7c',brass='#dd9f6c'))
def marble():
    """marble in the house's colour, a few long gold-white veins and a net of hair-thin ones"""; q_=C[PAL]
    m=M('marble'); v=m.co(rot=(0,0,.5)); w=m.noise(v,.35,4,.55,.3)
    def vein(scale,thr,seed,st=.35):
        n=m.noise(m.co(rot=(0,0,.7+seed),loc=(seed*3,seed,0),scale=(1,st,1)),scale,9,.6,.9); return m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',n,.5)),[(0,1),(thr,0)])
    big=m.ramp(w,[(.45,0),(.6,1)]); a=m.math('MULTIPLY',vein(.22,.0045,.3),big); b=m.math('MULTIPLY',vein(.6,.0022,1.7),.4); c=m.math('MULTIPLY',vein(1.6,.0016,2.9,.6),.16)
    f=m.math('MULTIPLY',m.math('ADD',a,m.math('ADD',b,c)),q_['k'],clamp=True) if PAL!='noir' else m.math('ADD',a,m.math('ADD',b,c),clamp=True); m.p(col=m.mix(f,m.mix(m.noise(v,2,8) if PAL=='noir' else m.ramp(m.noise(v,.9,10,.7,.8),[(.34,0),(.66,1)]),q_['m0'],q_['m1']),q_['vein']),rough=m.math('ADD',.05,m.math('MULTIPLY',m.noise(v,1.2,6),.05)),coat=.5,coatr=.02); return m.m
def build(ph_):
    q_=C[PAL]; world(q_['fill'],.3); g=brass('gold',q_['brass'],.16,False,.2); gs=brass('goldsoft','#b98a44',.3,False,.3)
    box('bar',(40,10.8,.6),(0,-.2,-.3),marble(),.05); box('inlay',(40,.03,.004),(0,-1.55,.0015),brass('inl','#d8ab5c',.18))
    # the back bar: a stepped Deco arch of brass over an old mirror, three glass shelves, the cellar's own bottles lit from behind
    Y=38; u=pick(.5,.70); v0=pick(.545,.60); w=pick(9.6,10.6); h=pick(12.6,9.4); p,A=arch(u,v0,w,h,Y); cx,z0=p.x,p.z
    wood_=ph.tex('rosewood_veneer1',5,tint=q_['wall'],gain=q_['gain'],rough=.55,coat=.6 if PAL=='noir' else 1,coatr=.12 if PAL=='noir' else .06,sat=1. if PAL=='noir' else .1,rot=(0,0,0)); 
    wall_with(A,Y,wood_,deep=1.3,inner=gs)
    # flutes beside the arch
    for s in(-1,1):
        for k in range(26): x=cx+s*(w/2+.95+k*.42); lathe('fl',[(.19,-9),(.19,14)],wood_,20,loc=(x,Y+.02,0))
    for j,(o,t) in enumerate(((.10,.12),(.42,.07),(.70,.05))):
        pts=[(x+(o if x>cx+1e-3 else -o if x<cx-1e-3 else 0)*(1 if z<=z0+h-w/2 else abs(x-cx)/(w/2)),Y-.10-.05*j,z+(0 if z<=z0+h-w/2 else o*(z-(z0+h-w/2))/(w/2))) for x,z in A]; tube('arc',pts,t,g,res=6)
    # honey onyx, lit from behind
    on=M('onyx'); c=on.co(rot=(0,.35,0)); n=on.noise(c,.32,9,.62,1.6); f=on.noise(on.co(rot=(0,.35,0),scale=(1,1,2.6)),1.1,8,.65,.8); q=on.math('ADD',on.math('MULTIPLY',n,.65),on.math('MULTIPLY',f,.35)); ve=on.ramp(on.math('ABSOLUTE',on.math('SUBTRACT',on.noise(c,.5,9,.6,1.2),.5)),[(0,1),(.02,0)])
    on.p(col=q_['base'],em=on.mix(on.math('MULTIPLY',ve,.6),on.ramp(q,list(zip((.3,.45,.58,.72),q_['glow']))),q_['deep']),ems=.82,rough=.12,coat=.5,coatr=.05); plane('onyx',w+.4,h+.4,(cx,Y+1.28,z0+h/2),on.m,(pi/2,0,0))
    # a sunburst in the head of the arch
    cz=z0+h-w/2
    for k in range(13):
        a=pi*k/12; q=box('ray',(.045,.05,w/2*.92),(cx+cos(a)*w/4*1.02,Y+1.1,cz+sin(a)*w/4*1.02),g,.01); q.rotation_euler=(0,pi/2-a,0)
    lathe('hub',[(0,0),(.55,0),(.62,.06),(.5,.12),(0,.14)],g,60,loc=(cx,Y+1.05,cz)).rotation_euler=(pi/2,0,0)
    sg=glass('sg','#cfe8dc',.05); rnd=random.Random(4)
    ids=['cognac','gin','bourbon','sweet-vermouth','campari','cointreau','rye','maraschino','aged-rum','dry-vermouth','scotch','amaretto','calvados','champagne','benedictine','elderflower','fernet','aperol','cherry-liqueur','green-chartreuse']
    import bottles; ids=[i for i in ids if i in bottles.IN]; k=0; sb=.86
    for j in range(pick(3,2)):
        z=z0+.12+j*2.95; box('sh',(w-.15,.95,.09),(cx,Y+.62,z),sg,.012); box('rl',(w-.1,.03,.05),(cx,Y+.13,z+.02),g,.008)
        if j<2 or 1:
            x=cx-w/2+.55
            while x<cx+w/2-.4:
                if j==9: x+=.5; continue
                sprite(ids[k%len(ids)],(x,Y+.6+rnd.uniform(-.08,.08),z+.05),sb*rnd.uniform(.95,1.02),1.5); k+=1; x+=rnd.uniform(.86,1.0)
        area((cx,Y+1.2,z+.25),(cx,Y+.4,z+3),w*.8,26,q_['lamp'],.15)
    area((cx,Y+.9,z0+h-w/2+.2),(cx,Y+.8,z0),w*.5,55,'#ffc078',.4)
    # alabaster lamps on the flutes, a line of light each side
    al=emit('alab','#ffb673',5)
    for s in(-1,1):
        x=cx+s*(w/2+pick(1.5,2.4)); zz=at(u,pick(.24,.24),Y).z; lathe('sc',[(0,-1.7),(.26,-1.7),(.26,1.7),(0,1.7)],al,32,loc=(x,Y-.35,zz))
        for q in(-1.8,1.8): lathe('cap',spline([(0,-.12),(.36,-.12,1),(.4,0),(.3,.12,1),(0,.14)],4),g,48,loc=(x,Y-.35,zz+q))
        point((x,Y-1.1,zz),150,'#ffae68',.5).visible_glossy=False
    if PAL!='noir': # the lacquer washed from below, or its colour is lost in the dark
        for s in(-1,1):
            a_=area((cx+s*(w/2+pick(3,7)),Y-3.2,z0-1.5),(cx+s*(w/2+pick(3,7)),Y,z0+5),pick(5,10),pick(150,300),q_['wash'],1); a_.visible_glossy=False
    # on the bar, far back: champagne on ice in brass, a clock that has stopped at ten past one, candles
    if ph_: stand('brass_candleholders',1.75,4.6,h=2.4,rot=.3) if 0 else None
    bx,by=(-1.98,4.4) if ph_ else (2.95,4.4)
    lathe('bucket',spline([(0,.02),(.42,.02),(.46,0),(.48,.06),(.6,1.05),(.63,1.1),(.66,1.14),(.62,1.16),(.57,1.1),(.44,.1),(0,.08)],6),brass('bk','#d9b062',.14,False,.1),96,loc=(bx,by,0))
    for a in(0,pi): tube('ear',[(bx+.6*cos(a),by,.95),(bx+.8*cos(a),by,.9),(bx+.8*cos(a),by,.7),(bx+.57*cos(a),by,.68)],.035,g)
    shelfbottle('champagne' if 'champagne' in bottles.IN else ids[0],(bx+.02,by,.28),.86,.4)
    import fz
    for q in range(16): a=q*2.4; r=.38*sqrt((q%7+1)/8); o=box('ic',(.24,.24,.24),(bx+r*cos(a),by+r*sin(a),1.06+.05*(q%3)),ice_mat(.2),.04,(q,q*1.3,q*.7))
    if not ph_: 
        e=stand('mantel_clock_01',-3.6,4.4,w=1.9,rot=.3)
    # the chandelier's lamps, far above, only as light in the mirror and the marble
    ch=put('Chandelier_03',pick(.86,.17),pick(.12,.30),pick(20,24),h=pick(4.2,5.4)); 
    c=ch.matrix_world.translation; sz=[ch['k']*s for s in ch['size']]
    cc=[(c.x+sz[0]*.44*cos(a*2*pi/12),c.y+sz[1]*.44*sin(a*2*pi/12),c.z+sz[2]*.50) for a in range(12)]; glow(ch,'glass',emit('bulb','#ffd6a0',12)); point((c.x,c.y-1,c.z+sz[2]*1.1),900,'#ffbe7c',.8).visible_glossy=False; point((c.x,c.y,c.z+sz[2]*.4),500,'#ffbe7c',.5).visible_glossy=False
    spot((-1.2,5.6,5.6),(0,0,.4),260,'#ffbf84',40,.8,.4); area((2.5,-3.2,4.5),(.6,1.5,.5),1.6,34,'#ffdcb8'); area((-4.5,-.5,6),(-1,4.4,1.0),2.0,150,'#ffcf9a').visible_glossy=False; area((3.2,.5,5),(3.4,4.4,.9),1.6,120,'#ffdcb0')
    return dict(exposure=.15)
