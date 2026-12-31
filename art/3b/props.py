from kit import *
import kit
def uvmesh(name,fn,nu,nv,mat,loc=(0,0,0),rot=(0,0,0),scale=1):
    V=[fn(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]
    F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]
    ob=obj(name,V,F,mat); uv=ob.data.uv_layers.new(name='uv')
    for l in ob.data.loops:
        i=l.vertex_index; uv.data[l.index].uv=((i%(nu+1))/nu,(i//(nu+1))/nv)
    ob.location=loc; ob.rotation_euler=rot; ob.scale=(scale,)*3; return ob
def leafmat(name,dark,light,trans='#7fae2e',rough=.35,veins=9,tw=.35,puff=0):
    m=M(name); uv=m.n('ShaderNodeTexCoord').outputs['UV']; s=m.sep(uv); u=m.math('ABSOLUTE',m.math('SUBTRACT',s[0],.5)); 
    mid=m.ramp(u,[(0,1),(.035,0)]); sv=m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',m.math('SUBTRACT',m.math('MULTIPLY',s[1],veins),m.math('MULTIPLY',u,2.4))),.5)); side=m.ramp(sv,[(0,.6),(.07,0)])
    ve=m.math('ADD',mid,side,clamp=True); n=m.noise(m.co(),6,4)
    col=m.mix(m.math('MULTIPLY',ve,.55),m.mix(n,dark,light),trans); m.p(col=col,rough=rough,nor=m.bump(m.math('ADD',ve,m.math('MULTIPLY',m.noise(m.co(),26,3,.5),-puff)),-.55 if puff else -.4,.018 if puff else .015),coat=.15)
    tr=m.n('ShaderNodeBsdfTranslucent',i={0:trans}); mx=m.n('ShaderNodeMixShader',i={0:tw,1:m.b.outputs[0],2:tr.outputs[0]}); m.t.links.new(mx.outputs[0],m.out.inputs['Surface']); return m.m
def leaf(L,W,mat,loc=(0,0,0),rot=(0,0,0),bend=.5,fold=.25,point=1.0,wave=0,serr=0,ph=0,peak=.42):
    def fn(u,v):
        x=u*2-1; w=W/2*(sin(pi*min(1,v**(.72))) **.9 if v<1 else 0)*(1-.25*v*point); w=max(w,.003)
        if serr: w*=1+serr*(abs((v*11)%1-.5)-.25)
        a=bend*v; y=L*v*(1 if bend==0 else sin(a)/max(a,1e-4)); z=-L*v*(0 if bend==0 else (1-cos(a))/max(a,1e-4))
        return (x*w, y, z+abs(x)*w*fold+wave*W*sin(v*9+ph)*x*x)
    return uvmesh('leaf',fn,12,44,mat,loc,rot)
def cherry(loc,r=.105,stem=(.18,.05,.42)):
    m=M('cherry').p(col='#7a0a18',rough=.12,coat=1,coatr=.03,sss=.3,sssr=(1,.1,.05),ssss=.05).m
    lathe('ch',spline([(0,-r),(r*.7,-r*.75),(r,0),(r*.78,r*.72),(r*.3,r*.86),(0,r*.7)],8),m,48,loc=loc)
    x,y,z=loc; a,b,c=stem; tube('st',[(x,y,z+r*.7),(x+a*.15,y+b*.2,z+c*.4),(x+a*.5,y+b*.6,z+c*.8),(x+a,y+b,z+c)],.012,plain('stem','#4b3413',.5),taper=lambda t:1+.6*t**6)
def wheel(kind,r,th,loc,rot):
    m=M('wheel'); v=m.co(); s=m.sep(v); rr=m.math('DIVIDE',m.math('SQRT',m.math('ADD',m.math('MULTIPLY',s[0],s[0]),m.math('MULTIPLY',s[1],s[1]))),r)
    an=m.math('ARCTAN2',s[1],s[0]); seg=m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',m.math('ADD',m.math('MULTIPLY',an,9/(2*pi)),.5)),.5))
    pulp=m.math('MULTIPLY',m.ramp(m.math('MULTIPLY',seg,m.math('ADD',rr,.05)),[(.022,0),(.05,1)]),m.math('MULTIPLY',m.ramp(rr,[(.8,1),(.835,0)]),m.ramp(rr,[(.05,0),(.1,1)])))
    ju,zest={'lemon':('#f4d92c','#f2cd12'),'orange':('#e85f06','#d95504'),'lime':('#93b82c','#3c6a10')}[kind]
    n=m.noise(m.comb(m.math('MULTIPLY',an,9),m.math('MULTIPLY',rr,2.2),s[2]),5,3)
    col=m.mix(pulp,'#f8efcf',m.mix(n,ju,'#fbe88a' if kind=='lemon' else ('#f78a1e' if kind=='orange' else '#bcd860'))); col=m.mix(m.ramp(rr,[(.93,0),(.955,1)]),col,zest)
    m.p(col=col,rough=.3,sss=.35,sssr=(1,.8,.25),ssss=.05,nor=m.bump(n,.25,.02),coat=.25,coatr=.12)
    return_ob=lathe('wh',[(0,-th/2),(r*.985,-th/2),(r,-th/4),(r,th/4),(r*.985,th/2),(0,th/2)],m.m,96,loc=loc); return_ob.rotation_euler=rot; return return_ob
def citrus(kind,loc,r=.32,rot=(0,1.3,.4)):
    out={'lemon':'#f0cc14','orange':'#e2710c','grapefruit':'#eeb04a'}[kind]; m=M('ct'); v=m.co()
    m.p(col=m.mix(m.noise(v,2,4),out,{'lemon':'#d9a00a','grapefruit':'#e2683c'}.get(kind,out)),rough=.38,sss=.15,sssr=(1,.6,.1),ssss=.05,coat=.2,coatr=.3,nor=m.bump(m.ramp(m.vor(v,15),[(0,0),(.4,1)]),.35,.012))
    p=[(0,-r*1.42),(r*.13,-r*1.36),(r*.22,-r*1.2),(r*.62,-r*.9),(r*.96,-r*.3),(r*.96,r*.3),(r*.62,r*.9),(r*.26,r*1.18),(r*.14,r*1.27),(0,r*1.28)] if kind=='lemon' else [(0,-r*.95),(r*.6,-r*.78),(r,0),(r*.62,r*.78),(0,r*.93)]
    ob=lathe('c',spline(p,8),m.m,80,loc=loc); ob.rotation_euler=rot; return ob
def flame(loc,h=.34,power=30,k=11):
    m=M('fl'); s=m.sep(m.co()); g=m.math('DIVIDE',s[2],h); m.p(col='#000000',em=m.ramp(g,[(0,'#3355ff'),(.12,'#ff7a1a'),(.45,'#ffc56b'),(1,'#ff8a22')]),ems=m.math('MULTIPLY',m.ramp(g,[(0,.12),(.35,1),(1,.7)]),k))
    lathe('flame',spline([(0,0),(h*.1,h*.09),(h*.135,h*.27),(h*.075,h*.6),(0,h)],8),m.m,32,loc=loc); point((loc[0],loc[1],loc[2]+h*.5),power,'#ff9a45',.08)
def candle(loc,r=.2,h=.7,power=30,holder=None):
    x,y,z=loc; m=M('wax').p(col='#efe0c4',rough=.5,sss=.8,sssr=(1,.55,.25),ssss=.25).m
    lathe('wax',spline([(0,0),(r,0,1),(r,h*.96),(r*.93,h),(r*.7,h-.04),(0,h-.05)],5),m,48,loc=loc); tube('wick',[(x,y,z+h-.06),(x+.005,y,z+h+.06)],.008,plain('w','#100a06')); flame((x,y,z+h+.03),power=power)
def petalmat():
    m=M('petal'); s=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); m.p(col=m.ramp(s[1],[(0,'#e06a8a'),(.25,'#f3b6c6'),(.9,'#fbe6ea')]),rough=.55,sheen=.2)
    tr=m.n('ShaderNodeBsdfTranslucent',i={0:'#f7c3cf'}); mx=m.n('ShaderNodeMixShader',i={0:.5,1:m.b.outputs[0],2:tr.outputs[0]}); m.t.links.new(mx.outputs[0],m.out.inputs['Surface']); return m.m
def petal_mesh(r=.17):
    def fn(u,v):
        x=u*2-1; w=r*.46*sin(pi*min(1,(.06+v*.80)))**.75; notch=.16*max(0,1-abs(x)*2.6)*max(0,(v-.6)/.4)**1.5
        return (x*w,r*(v-notch*v),r*(.16*v*v+.28*x*x*(.4+.3*v)))
    return fn
def blossom(loc,rot,mat,st,an,r=.17,openn=.35,seed=0):
    rnd=random.Random(seed); par=link(bpy.data.objects.new('bl',None)); par.location=loc; par.rotation_euler=rot
    for k in range(5):
        o=uvmesh('pet',petal_mesh(r*rnd.uniform(.94,1.06)),8,12,mat,rot=(openn+rnd.uniform(-.12,.12),rnd.uniform(-.12,.12),0)); q=link(bpy.data.objects.new('q',None)); q.parent=par; q.rotation_euler=(0,0,2*pi*k/5+rnd.uniform(-.06,.06)); o.parent=q
    for k in range(14):
        a=2*pi*k/14+rnd.random()*.3; e=rnd.uniform(.35,.6)*r; h=rnd.uniform(.35,.6)*r
        t=tube('sm',[(0,0,0),(e*.4*cos(a),e*.4*sin(a),h*.6),(e*cos(a),e*sin(a),h)],.0022,st,res=2); t.parent=par
        o=lathe('an',[(0,-.007),(.007,0),(0,.007)],an,8); o.location=(e*cos(a),e*sin(a),h); o.parent=par
    return par
def cloth(name,w,d,loc,mat,h,nx=160,ny=160,rot=(0,0,0)): return plane(name,w,d,loc,mat,rot,nx,ny,h)
def frond(base,direction,L,mat,n=26,lw=.12,droop=.9,up=(0,0,1),ll=.42,seed=0):
    rnd=random.Random(seed); d=Vector(direction).normalized(); pts=[]; p=Vector(base); a=0
    for i in range(24): pts.append(p.copy()); a=droop*(i/23)**1.3; dd=(d*cos(a)+Vector((0,0,-1))*sin(a)).normalized(); p=p+dd*L/23
    tube('ra',pts,.03,plain('ra','#3c4a17',.5),taper=lambda t:1.2-t)
    for i in range(n):
        t=.12+.86*i/n; k=min(22,int(t*23)); q=pts[k]; ax=(pts[k+1]-pts[k]).normalized(); side=ax.cross(Vector(up)).normalized(); 
        for s in(-1,1):
            v=(side*s*1.0+ax*(.55+.5*t)+Vector((0,0,-.25))).normalized(); l=L*ll*(sin(pi*min(1,.15+t*.8))**.6)*rnd.uniform(.9,1.08)
            o=leaf(l,lw,mat,bend=.6,fold=.35); xa=v.cross(Vector(up)).normalized(); za=xa.cross(v); o.matrix_world=Matrix.Translation(q)@Matrix((xa,v,za)).transposed().to_4x4()
