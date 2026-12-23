from props import *
def build(view):
    ph=view=='phone'; world('#02030a',.12)
    ti=M('ti'); v=ti.co(scale=(.25,60,1)); n=ti.noise(v,4,4,.6); ti.p(col='#7d828c',metal=1,rough=ti.math('ADD',.16,ti.math('MULTIPLY',n,.16)),nor=ti.bump(n,.06,.004)); 
    dk=M('dk').p(col='#0a0c12',rough=.22,coat=1,coatr=.05).m
    # counter: black glass-smooth top with one titanium lip
    box('bar',(40,9,.5),(0,-1.3,-.25),dk,.06); box('lip',(40,.12,.12),(0,3.2,.02),ti.m,.03)
    # the window: a wide rounded frame; one mullion far off centre
    Y=9
    def rr(w,h,r,n=16):
        P=[]
        for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,pi/2),(-w/2+r,-h/2+r,pi),(w/2-r,-h/2+r,3*pi/2)):
            for k in range(n+1): a=a0+pi/2*k/n; P.append((cx+r*cos(a),cz+r*sin(a)))
        return P
    cx,cz,w,h=(0,5.1,7.6,9.6) if ph else (0,4.4,21,7.4)
    I=rr(w,h,2.2);O=rr(w+.35,h+.35,2.35);BO=rr(90,90,2); k=len(I)
    V=[(cx+x,Y,cz+z) for x,z in I]+[(cx+x,Y-.25,cz+z) for x,z in O]+[(cx+x,Y-.25,cz+z) for x,z in BO]+[(cx+x,Y+.8,cz+z) for x,z in I]
    F=[]; 
    for i in range(k): j=(i+1)%k; F+=[(i,j,3*k+j,3*k+i)]
    obj('reveal',V,F,ti.m); obj('bev',V,[(i,k+i,k+(i+1)%k,(i+1)%k) for i in range(k)],ti.m); obj('wall',V,[(k+i,2*k+i,2*k+(i+1)%k,k+(i+1)%k) for i in range(k)],plain('wall','#0b0d14',.55))
    # planet: only a lit limb with a thin air layer
    R=60; pc=(-14 if ph else 6,Y+95,-60 if ph else -51)
    pm=M('planet'); nn=pm.noise(pm.co(scale=(.03,.03,.09)),2.2,10,.62,.8); ge=pm.n('ShaderNodeNewGeometry').outputs['Normal']; L=Vector((.62,.45,.64)).normalized(); dot=pm.n('ShaderNodeVectorMath',operation='DOT_PRODUCT',i={0:ge,1:tuple(L)}).outputs['Value']
    lit=pm.ramp(dot,[(.42,0),(.62,.16),(.95,1)]); pm.p(col='#000000',rough=1,spec=0,em=pm.mix(lit,'#000000',pm.ramp(nn,[(.3,'#1b2350'),(.52,'#4c5fa8'),(.7,'#c9cdea')])),ems=.75)
    def sph(name,r,mat):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=r,location=pc); o=bpy.context.object; o.data.materials.append(mat); 
        for p in o.data.polygons:p.use_smooth=True
        return o
    sph('planet',R,pm.m)
    at=M('air'); lw=at.n('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; ge=at.n('ShaderNodeNewGeometry').outputs['Normal']; dot=at.n('ShaderNodeVectorMath',operation='DOT_PRODUCT',i={0:ge,1:tuple(L)}).outputs['Value']
    f=at.math('MULTIPLY',at.ramp(lw,[(.55,0),(.86,1),(.99,0)]),at.ramp(dot,[(.1,0),(.75,1)])); e=at.n('ShaderNodeEmission',i={0:'#6f8dff',1:at.math('MULTIPLY',f,1.5)}); tr=at.n('ShaderNodeBsdfTransparent'); ad=at.n('ShaderNodeAddShader',i={0:e.outputs[0],1:tr.outputs[0]}); at.t.links.new(ad.outputs[0],at.out.inputs['Surface']); sph('air',R*1.018,at.m)
    # stars: real points of different depth and size, few bright
    rnd=random.Random(8); V=[];F=[]
    for q in range(1500 if ph else 2600):
        y=Y+rnd.uniform(160,240); x=rnd.uniform(-110,110); z=rnd.uniform(-35,130); r=.05+.2*rnd.random()**11; b=len(V); V+=[(x-r,y,z),(x,y,z-r),(x+r,y,z),(x,y,z+r)]; F.append((b,b+1,b+2,b+3))
    obj('stars',V,F,emit('star','#dfe6ff',5),smooth=False)
    nb=M('nebsky'); v=nb.co(scale=(.012,.012,.012),rot=(0,0,.6)); n1=nb.noise(v,1.5,9,.62,1.4); n2=nb.noise(nb.co(scale=(.012,.03,.012),loc=(4,2,0),rot=(0,0,.6)),1.2,8,.6,1.0)
    nb.p(col='#000000',rough=1,spec=0,em=nb.mix(nb.ramp(n2,[(.4,0),(.62,1)]),'#3a2f9a','#b0508e'),ems=nb.math('MULTIPLY',nb.ramp(n1,[(.44,0),(.62,.35),(.8,1)]),.42)); plane('nebsky',420,300,(0,Y+250,40),nb.m,(pi/2,0,0))
    nolight(area((0,Y-1,2.2),(0,-3,-.2),9,16,'#8f8cff',5),('wall',)).visible_glossy=True
    # stools / rail silhouettes: a second counter light far right
    # tonight: Nebula, violet, in an orb
    lm=M('neb').p(col='#ffffff',trans=1,rough=0,ior=1.345); z=lm.sep(lm.co())[2]; swirl=lm.noise(lm.co(scale=(1,1,1.6)),3.2,6,.6,1.2)
    colr=lm.ramp(lm.math('ADD',lm.math('MULTIPLY',z,.85),lm.math('MULTIPLY',lm.math('SUBTRACT',swirl,.5),.7)),[(.12,'#3a2ad8'),(.45,'#7f4be8'),(.75,'#e08ad8')]); ab=lm.n('ShaderNodeVolumeAbsorption',i={'Color':colr,'Density':1.7}); sc=lm.n('ShaderNodeVolumeScatter',i={'Color':colr,'Density':lm.math('MULTIPLY',lm.ramp(swirl,[(.45,0),(.7,1)]),1.6)}); lm.vol(lm.n('ShaderNodeAddShader',i={0:ab.outputs[0],1:sc.outputs[0]}))
    s=1.2; o=dict(o=[(r*s,z*s) for r,z in G.orb['o']],i=[(r*s,z*s) for r,z in G.orb['i']],level=.98)
    vessel(o,glass('orb',ior=1.5),lm.m,(0,0,0)); gm=M('glit').p(col='#e9ecff',metal=1,rough=.12,em='#cfd4ff',ems=1.6).m; I=spline(o['i'],8)
    V=[];F=[]
    for q in range(420):
        z=rnd.uniform(.14,.94); r=inner_r(I,z)*.95*sqrt(rnd.random()); a=rnd.uniform(0,2*pi); c=Vector((r*cos(a),r*sin(a),z)); e=.0055*rnd.uniform(.5,1.7); u=Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized(); w2=u.orthogonal().normalized(); b=len(V); V+=[c+u*e,c+w2*e,c-u*e,c-w2*e]; F.append((b,b+1,b+2,b+3))
    obj('gl',V,F,gm,smooth=False)
    card((0,.75,.62),1.0,.8,.34,'#c3a8ff')
    # light: one source, the sunlit limb, from behind right; a thin cool strip
    nolight(area((4.2,5.2,4.4),(0,0,.7),.9,330,'#dfe5ff',2.6),('bar','lip')); spot((-1.6,5,3.0),(0,0,.6),1500,'#d9ceff',18,.6,.3); nolight(area((-3.4,.4,1.6),(0,0,.7),.16,60,'#cfd8ff',3),('bar','lip')); area((0,-4,5),(0,0,0),3,5,'#aab4ff')
    if ph: camera((0,-9.2,1.9),(0,0,1.0),60,1.3,focus=(0,-.4,.8))
    else: camera((-1.5,-9.2,2.1),(-1.05,0,1.12),58,1.3,focus=(0,-.4,.8))
    return dict(exposure=.35)
