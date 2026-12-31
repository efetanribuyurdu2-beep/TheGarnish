# the secret of the week: a bottle wrapped so nobody can read its label, tied and sealed with the world's wax. python secret.py <width> <samples> [worlds…] → se/secret-<w>.png + .json (pack.py, site.py → p/)
import sys, os
from drink import *
from kit import *
import drink as DR
H=3.05
SH['wrap']=dict(o=[(0,0),(.45,H)],i=[(0,.1),(.4,H)],level=.5)
# paper or cloth: kind, colours, cord, wax, how deep the folds go
WR=dict(
 maison=dict(k='tissue',a='#0d0c0e',b='#1d1a1c',cord='#d9a84e',wax='#7d1020',f='Bodoni',fold=.9,metalcord=True),
 anatolia=dict(k='yazma',a='#8c1a1f',b='#a8292a',cord='#e4b95c',wax='#174d5a',fold=1.1),
 cosmos=dict(k='foil',a='#aeb2d8',b='#6f6bb4',cord='#1b1740',wax='#5a37d6',fold=1.0),
 jazz=dict(k='kraft',a='#8a5f36',b='#a9794a',cord='#d8c39a',wax='#7a0f16',fold=1.25),
 sakura=dict(k='furoshiki',a='#26406f',b='#2f4d83',cord=None,wax='#b3202c',fold=.8),
 alchemist=dict(k='parchment',a='#c3a877',b='#a98850',cord='#5a3a1e',wax='#1f5a34',fold=1.15),
 tiki=dict(k='leaf',a='#2f6a2c',b='#4d8a38',cord='#c19a62',wax='#c4531c',fold=.7),
 boreal=dict(k='linen',a='#d9d0bd',b='#c4b79d',cord='#a3202a',wax='#1f4e8c',fold=1.0,tile=(7,.115,.115)),
 riviera=dict(k='print',a='#e9dfc9',b='#d9ccb0',cord='#d8c28f',wax='#1d4a86',fold=1.0,tile=(4,0,.20)))
def stuff(w,su=1,sv=1):
    B=WR[w]; k=B['k']; m=M('wr'); v=m.co(); s=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); U,V=m.math('MULTIPLY',s[0],su),m.math('MULTIPLY',s[1],sv); n=m.noise(v,3.2,6,.6); col=m.mix(m.ramp(n,[(.32,0),(.7,1)]),B['a'],B['b'])
    # paper that was closed by hand: flat facets, each tilted its own way, long ones down the bottle and small ones across
    def facet(sc,at,loc):
        c=m.co(at,loc=loc); vo=m.n('ShaderNodeTexVoronoi',feature='F1',i={'Vector':c,'Scale':sc,'Randomness':1}); d=m.n('ShaderNodeVectorMath',operation='SUBTRACT',i={0:c,1:vo.outputs['Position']}); q=m.n('ShaderNodeVectorMath',operation='SUBTRACT',i={0:vo.outputs['Color'],1:(.5,.5,.5)}); return m.math('MULTIPLY',m.n('ShaderNodeVectorMath',operation='DOT_PRODUCT',i={0:d.outputs[0],1:q.outputs[0]}).outputs['Value'],sc*2)
    cr=m.vor(m.co((1,1,.42)),3.4,'DISTANCE_TO_EDGE'); crease=m.math('ADD',m.math('ADD',facet(3.4,(1,1,.42),(0,0,0)),m.math('MULTIPLY',facet(7.5,(1,1,.7),(4,2,1)),.36)),m.math('MULTIPLY',facet(17,(1,1,.8),(1,7,3)),.10))
    kw=dict(rough=.6); st=.5; ds=.03; h=crease
    if k=='kraft': fib=m.noise(m.co((30,30,4)),4,4,.7); col=m.mix(m.ramp(cr,[(0,.35),(.03,0)]),col,'#c79b69'); col=m.mix(m.ramp(fib,[(.45,0),(.7,.35)]),col,'#5f3e20'); kw=dict(rough=.82); st=1; ds=.085
    elif k=='tissue': kw=dict(rough=.34,sheen=.35,coat=.15,coatr=.4); st=1; ds=.075
    elif k=='foil': kw=dict(rough=.22,metal=1); st=1; ds=.04
    elif k=='parchment': col=m.mix(m.ramp(m.noise(v,1.5,8,.75),[(.5,0),(.75,.6)]),col,'#6d4c22'); kw=dict(rough=.72,sss=.05,sssr=(1,.7,.4),ssss=.03); st=.9; ds=.08
    elif k=='leaf':
        r=m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',m.math('MULTIPLY',U,5)),.5)); rib=m.math('SINE',m.math('MULTIPLY',m.math('ADD',V,m.math('MULTIPLY',r,.55)),210)); mid=m.ramp(r,[(.0,1),(.022,0)])
        col=m.mix(m.math('MULTIPLY',m.math('ADD',rib,1),.22),col,'#1d4a20'); col=m.mix(mid,col,'#b7c96a'); h=m.math('ADD',m.math('MULTIPLY',rib,.25),m.math('MULTIPLY',mid,1.2)); kw=dict(rough=.36,coat=.3,coatr=.25); st=.5; ds=.015
    elif k in('yazma','furoshiki','print','linen'):
        wv=m.math('MULTIPLY',m.math('SINE',m.math('MULTIPLY',U,1500)),m.math('SINE',m.math('MULTIPLY',V,1900))); h=m.math('ADD',m.math('MULTIPLY',wv,.25),m.math('MULTIPLY',crease,.35)); kw=dict(rough=.85,sheen=.25); st=.35; ds=.02
        def cell(nu,nv,off=True):
            y=m.math('MULTIPLY',V,nv); row=m.math('FLOOR',y); x=m.math('MULTIPLY',U,nu); x=m.math('ADD',x,m.math('MULTIPLY',m.math('MODULO',row,2),.5)) if off else x; return m.math('SUBTRACT',m.math('FRACT',x),.5),m.math('SUBTRACT',m.math('FRACT',y),.5)
        if k=='yazma': # block-printed flowers: eight petals round a gold heart, leaves between
            x,y=cell(9,10); r=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',x,x),m.math('MULTIPLY',y,y))); a=m.math('ARCTAN2',y,x); pt=m.math('ADD',.24,m.math('MULTIPLY',m.math('COSINE',m.math('MULTIPLY',a,8)),.055)); IN=lambda R:m.math('LESS_THAN',r,R)
            col=m.mix(IN(m.math('ADD',pt,.045)),col,'#2b0a0c'); col=m.mix(IN(pt),col,'#f0dfbd'); col=m.mix(IN(.13),col,'#1c6470'); col=m.mix(IN(.065),col,'#e3a93a'); x2,y2=cell(9,10,True); d=m.math('ADD',m.math('ABSOLUTE',m.math('SUBTRACT',m.math('ABSOLUTE',x2),.5)),m.math('MULTIPLY',m.math('ABSOLUTE',y2),1.7)); col=m.mix(m.math('LESS_THAN',d,.10),col,'#e3a93a')
        if k=='furoshiki': # seigaiha
            y=m.math('MULTIPLY',V,42); row=m.math('FLOOR',y); best=None
            for q in(2,1,0): # nearer rows lie over the ones behind
                rr=m.math('SUBTRACT',row,q); x=m.math('ADD',m.math('MULTIPLY',U,9),m.math('MULTIPLY',m.math('ABSOLUTE',m.math('MODULO',rr,2)),.5)); dx=m.math('MULTIPLY',m.math('SUBTRACT',m.math('FRACT',x),.5),4); dy=m.math('SUBTRACT',y,rr); r=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',dx,dx),m.math('MULTIPLY',dy,dy))); ring=m.math('GREATER_THAN',m.math('SINE',m.math('MULTIPLY',r,9.4)),.25); inn=m.math('LESS_THAN',r,2.0); best=m.mix(inn,best if best is not None else col,m.mix(ring,col,'#e8e0d0'))
            col=best
        if os.path.exists(f'bk/{w}-tile.png'):
            nu,v0,h0=B['tile']; t=m.n('ShaderNodeTexImage',extension='REPEAT',interpolation='Cubic'); t.image=bpy.data.images.load(os.path.abspath(f'bk/{w}-tile.png')); y=m.math('DIVIDE',m.math('SUBTRACT',V,v0),h0); m.t.links.new(m.comb(m.math('MULTIPLY',U,nu),y,0),t.inputs[0]); on=t.outputs[1]
            if w=='boreal':
                on=m.math('MULTIPLY',on,m.math('MULTIPLY',m.math('GREATER_THAN',y,0),m.math('LESS_THAN',y,1)))
                for e in(-.09,-.16,1.09,1.16): col=m.mix(m.math('LESS_THAN',m.math('ABSOLUTE',m.math('SUBTRACT',y,e)),.018),col,'#a3202a' if abs(e-.5)<.62 else '#1f4e8c')
            col=m.mix(on,col,t.outputs[0])
    m.p(col=col,nor=m.bump(h,st,ds),**kw); return m.m
def build(d,part='all',col=None):
    w=d['w']; B=WR[w]; env(.7); mt=stuff(w); q=random.Random(5); fo=B['fold']; zN=2.30
    P=[(0,.012),(.34,.012),(.385,.03),(.395,.12),(.395,1.25),(.375,1.55),(.30,1.82),(.20,2.05),(.150,zN),(.19,2.42),(.27,2.60),(.33,2.76)]; 
    if not B['cord']: P=P[:9]+[(.135,2.42),(.10,2.47),(0,2.49)]
    S0=spline(P,12); L_=[0]
    for p,p2 in zip(S0,S0[1:]): L_.append(L_[-1]+math.hypot(p2[0]-p[0],p2[1]-p[1]))
    S_p=[]; tot=240 # even steps along the bottle, so a print is not pulled long
    for k in range(tot+1):
        l=L_[-1]*k/tot; j=next((x for x in range(len(L_)-1) if L_[x+1]>=l),len(L_)-2); t=(l-L_[j])/max(1e-9,L_[j+1]-L_[j]); S_p.append((S0[j][0]*(1-t)+S0[j+1][0]*t,S0[j][1]*(1-t)+S0[j+1][1]*t))
    W3=[(3,.7,.0),(5,.9,1.3),(8,.8,2.1),(13,.55,.4),(21,.25,.9)]
    def fn(u,v):
        i=min(tot-1,int(v*tot)); t=v*tot-i; r=S_p[i][0]*(1-t)+S_p[i+1][0]*t; z=S_p[i][1]*(1-t)+S_p[i+1][1]*t; a=u*2*pi
        g=exp(-((z-zN)/.42)**2); top=max(0,(z-zN)/.46); k=.010+.050*g*fo+.10*top*fo
        s=sum(A*sin(n*a+ph+.7*sin(z*2.1+n)) for n,A,ph in W3)/2.2; tw=.18*sin(z*1.7)
        nn=noise.noise(Vector((cos(a)*1.6,sin(a)*1.6,z*1.5)))
        r2=r*(1+0*tw)+k*s*(.55 if z<1.6 else 1)+(.030*nn*fo if .05<z<2.1 else 0)
        if z<zN+.03 and z>zN-.03: r2=min(r2,.175)
        z2=z+(.13*top*sin(4*a+.6)+.09*top*sin(7*a+2))*(1 if v>.75 else 0); r2=max(.02,r2) if r>.001 else 0
        return (r2*cos(a),r2*sin(a),z2)
    o=uvmesh('wrap',fn,260,260,mt); so=o.modifiers.new('t','SOLIDIFY'); so.thickness=.006
    if B['cord']:
        c=brass('cd',B['cord'],.28,False,.3) if B.get('metalcord') else plain('cd',B['cord'],.75,sheen=.2); rr=.014
        for k in range(4): tube('cord',[((.176+.006*(k%2))*cos(a),(.176+.006*(k%2))*sin(a),zN-.035+k*.024+.008*sin(a+k)) for a in [2*pi*j/28 for j in range(29)]],rr,c,6)
        y=-.19 # the two ends hang to the seal and past it
        tube('end',[(-.02,y,zN),(-.05,y-.05,zN-.10),(-.10,y-.19,zN-.42),(-.13,y-.23,zN-.75),(-.11,y-.23,zN-1.02)],rr*.9,c,6); tube('end',[(.02,y,zN),(.05,y-.05,zN-.10),(.05,y-.19,zN-.42),(.09,y-.23,zN-.78),(.13,y-.23,zN-.94)],rr*.9,c,6)
        for x,z in((-.11,zN-1.04),(.13,zN-.96)): ball((x,y-.23,z),.030,c,3)
        for s1 in(1,-1): tube('bow',[(0,y-.01,zN),(.10*s1,y-.06,zN+.09),(.25*s1,y-.05,zN+.06),(.22*s1,y-.07,zN-.06),(.08*s1,y-.05,zN-.03),(0,y-.02,zN)],rr,c,6)
        sx,sy,sz,sr=0,-.425,1.62,.215
    else: # a furoshiki is knotted in itself
        em=stuff(w,.42,.30)
        for s1 in(1,-1):
            def ear(u,v,s1=s1):
                wd=.19*sin(pi*min(1,.10+v*.80))**.8; x=u*2-1; L=v*.62; return (s1*(.02+L*.86)+.02*sin(x*3),-.06-.16*sin(v*2.4)+.05*sin(x*3.4+v*3+s1)*(1-.4*v),2.40+.46*sin(v*1.7)-.24*v*v+x*wd*(1.0 if v>.05 else .5))
            e=uvmesh('ear',ear,40,60,em); k=e.modifiers.new('t','SOLIDIFY'); k.thickness=.008
        kn=uvmesh('knot',lambda u,v:((.135+.012*sin(5*v*pi+u*6))*sin(v*pi)*cos(u*2*pi)*1.1,(.12+.01*sin(4*v*pi))*sin(v*pi)*sin(u*2*pi),.125*cos(v*pi)*(1+.10*sin(u*4*pi))),48,32,stuff(w,.33,.15)); kn.location=(0,-.10,2.42); kn.rotation_euler=(.2,.5,0); sx,sy,sz,sr=0,-.425,1.55,.215
    # the wax, pressed while it was soft
    m=M('wax'); v=m.co(); q_=m.sep(v); f=f'bk/{w}-seal.png'; ht=m.math('MULTIPLY',m.noise(v,8,4),.25)
    if os.path.exists(f):
        t=m.n('ShaderNodeTexImage',extension='EXTEND',interpolation='Cubic'); t.image=bpy.data.images.load(os.path.abspath(f)); t.image.colorspace_settings.name='Non-Color'; m.t.links.new(m.comb(m.math('ADD',m.math('DIVIDE',q_[0],sr*1.56),.5),m.math('ADD',m.math('DIVIDE',q_[1],sr*1.56),.5),0),t.inputs[0]); g=t.outputs[0]; ht=m.math('ADD',ht,m.math('MULTIPLY',g,1.0)); cc=m.mix(m.math('MULTIPLY',g,.35),B['wax'],'#ffd9b0' if w!='riviera' else '#fff0c0')
    else: cc=B['wax']
    m.p(col=cc,rough=.30,coat=.45,coatr=.15,sss=.12,sssr=(1,.3,.2),ssss=.03,nor=m.bump(ht,.9,.022)); rad=lambda a: sr*(1+.055*sin(3*a+.5)+.04*sin(5*a+2)+.02*sin(9*a))
    prof=[(0,.022),(.74,.022),(.775,.030),(.80,.055),(.86,.066),(.94,.058),(1.0,.030),(1.02,.004),(.98,-.02),(0,-.02)]; V=[];F=[];N=96
    for p,z in prof:
        for k in range(N): a=2*pi*k/N; V.append((p*(rad(a) if p>.8 else sr*1.0)*cos(a),p*(rad(a) if p>.8 else sr*1.0)*sin(a),z))
    for i in range(len(prof)-1):
        for k in range(N): F.append((i*N+k,i*N+(k+1)%N,(i+1)*N+(k+1)%N,(i+1)*N+k))
    sl=fixn(obj('seal',V,F,m.m)); su=sl.modifiers.new('s','SUBSURF'); su.levels=su.render_levels=1; sl.location=(sx,sy,sz); sl.rotation_euler=(pi/2-.05,0,.10); sl.location.z=sz
    light(dict(w='all',gl='wrap'),2.2,.5,None); st=plane('card',3.2,3.6,(2.6,-2.3,1.4),emit('strip','#ffe9c8',.8 if B['k']!='foil' else 1.6),(pi/2,0,.85)); st.visible_camera=st.visible_diffuse=st.visible_shadow=False
    if B['k'] in('foil','tissue'):
        s2=plane('card',2.2,3.0,(-1.9,-3.9,2.4),emit('st2','#dfe2ff' if w=='cosmos' else '#ffe6c4',1.5 if w=='cosmos' else .55),(pi/2-.2,0,-.45)); s2.visible_camera=s2.visible_diffuse=s2.visible_shadow=False
    area((-1.6,-4.2,3.2),(0,0,1.3),1.2,70,'#fff0dd',1.6)
DR.build=build
if __name__=='__main__':
    os.makedirs('se',exist_ok=True); w=int(sys.argv[1]); sm=int(sys.argv[2])
    for i in sys.argv[3:] or list(WR): shoot(dict(id=i,w=i,gl='wrap',ice='none',g='none',m='build'),f'se/secret-{i}.png',w,sm)
