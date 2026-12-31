# ice the way it lies in a glass: every piece its own, dropped in and left to settle, pushing the drink aside where it sits
import os
from props import *
import bmesh
from mathutils import Euler
def nz(p,s,o): return noise.noise(Vector((p[0]*s+o,p[1]*s-o*.7,p[2]*s+o*1.3)))
def lump(name,size,seed,round_=6.5,dish=.05,rough=.03,cuts=13,chips=2):
    """one cube out of a tray: soft edges, a dished face where it froze last, a chipped corner"""
    r=random.Random(seed); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=cuts,use_grid_fill=True); sx,sy,sz=[q/2 for q in size]; tp=(r.uniform(-.07,.07),r.uniform(-.07,.07)); ch=[]
    for _ in range(chips): n=Vector((r.choice((-1,1)),r.choice((-1,1)),r.choice((-1,1))*r.uniform(.4,1))).normalized(); ch.append((n,r.uniform(1.16,1.34)))
    for v in bm.verts:
        p=v.co.copy(); m=max(abs(q) for q in p); q=sum(abs(x)**round_ for x in p)**(1/round_); p=p*(m/q)
        for n,d in ch:
            e=p.dot(n)-d
            if e>0: p-=n*e*.92
        if p.z>.6: p.z-=dish/sz*exp(-(p.x**2+p.y**2)/.35)
        k=1+rough/max(size)*2.6*nz(p,1.1,seed*3.1)+rough/max(size)*.8*nz(p,3.2,seed*1.7); v.co=Vector((p.x*sx*(1+tp[0]*p.z),p.y*sy*(1+tp[1]*p.z),p.z*sz))*k
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=link(bpy.data.objects.new(name,me))
    for f in me.polygons: f.use_smooth=True
    return o
def carved(name,r,seed,n=54):
    """a ball of ice cut by hand: small flat strokes of the knife, softened by the first melt"""
    q=random.Random(seed); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=5,radius=1); pl=[]
    for i in range(n):
        z=1-2*(i+.5)/n; t=i*2.399963+q.uniform(-.35,.35); z=max(-1,min(1,z+q.uniform(-.05,.05))); k=sqrt(1-z*z); pl.append((Vector((k*cos(t),k*sin(t),z)),q.uniform(.945,.985)))
    for v in bm.verts:
        p=v.co.copy()
        for m,d in pl:
            e=p.dot(m)-d
            if e>0: p-=m*e*.97
        v.co=p*r*(1+.008*nz(p,2.2,seed))
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=link(bpy.data.objects.new(name,me))
    for f in me.polygons: f.use_smooth=True
    return o
def pebble(name,r,seed):
    q=random.Random(seed); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1); pl=[(Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1))).normalized(),q.uniform(.5,.82)) for _ in range(9)]; s=(1,q.uniform(.65,1),q.uniform(.6,.95))
    for v in bm.verts:
        p=v.co.copy()
        for n,d in pl:
            e=p.dot(n)-d
            if e>0: p-=n*e*.95
        v.co=Vector((p.x*s[0],p.y*s[1],p.z*s[2]))*r*(1+.12*nz(p,2,seed))
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=link(bpy.data.objects.new(name,me))
    for f in me.polygons: f.use_smooth=True
    return o
def settle_in(obs,I,lv,H,rnd,frames=60):
    """drop them into the glass and let them lie"""
    S=bpy.context.scene; top=max(H,lv)+.1; prof=[(r,z) for r,z in I]; rt=prof[0][0]; wall=[(rt*1.0,top+5)]+prof
    c=lathe('wall',wall,plain('wl','#000000'),40); S.gravity=(0,0,-28); bpy.ops.rigidbody.world_add(); W=S.rigidbody_world; W.substeps_per_frame=14; W.solver_iterations=24; W.point_cache.frame_end=frames
    def rb(o,t,s):
        bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type=t); b=o.rigid_body; b.collision_shape=s; b.friction=.12; b.restitution=.02; b.use_margin=True; b.collision_margin=.004
        if t=='ACTIVE': b.linear_damping=.12; b.angular_damping=.3
    rb(c,'PASSIVE','MESH')
    for o in obs: rb(o,'ACTIVE','CONVEX_HULL')
    for f in range(1,frames+1): S.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get(); ms=[o.evaluated_get(dg).matrix_world.copy() for o in obs]
    bpy.ops.rigidbody.world_remove(); S.frame_set(1)
    for o,m in zip(obs,ms): o.matrix_world=m
    bpy.data.objects.remove(c)
def clear(name,size,seed,cuts=17):
    """cut bar ice: flat faces, crisp edges a little melted, one corner chipped off"""
    return lump(name,size,seed,13,.018,.010,cuts,1)
def streaks(o,size,seed,n,mat):
    """air frozen in: fine needles running out from where the water froze last"""
    r=random.Random(seed*11+3); V=[];F=[]; c=Vector((r.uniform(-.12,.12)*size[0],r.uniform(-.12,.12)*size[1],r.uniform(-.2,.05)*size[2]))
    for _ in range(n):
        d=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1.1))).normalized(); a=min(size)*r.uniform(.04,.30); L=min(size)*r.uniform(.02,.11); w=r.uniform(.0018,.0042); p=c+d*a; u=d.cross(Vector((.3,.7,.2))).normalized()*w; v=d.cross(u).normalized()*w; b=len(V)
        V+=[p-d*L*.2,p+u,p+v,p-u,p-v,p+d*L]; F+=[(b,b+1,b+2),(b,b+2,b+3),(b,b+3,b+4),(b,b+4,b+1),(b+5,b+2,b+1),(b+5,b+3,b+2),(b+5,b+4,b+3),(b+5,b+1,b+4)]
    k=obj('strk',V,F,mat); k.matrix_world=o.matrix_world
def air(o,size,seed,mat):
    """what freezing left inside, never twice the same: mostly nothing, now and then a thin plume of air running one way"""
    r=random.Random(seed*131+17)
    if r.random()<.5: return
    V=[];F=[]; m=min(size); ax=Vector((r.gauss(0,.5),r.gauss(0,.5),r.choice((-1,1)))).normalized(); st=Vector((r.uniform(-.26,.26)*size[0],r.uniform(-.26,.26)*size[1],r.uniform(-.2,.2)*size[2]))-ax*m*.2; s1=ax.cross(Vector((.4,.8,.1))).normalized(); s2=ax.cross(s1); n=r.randint(9,20); fan=r.uniform(.12,.3); L0=m*r.uniform(.25,.5)
    for _ in range(n):
        a,b=r.gauss(0,1),r.gauss(0,1); t=r.random()**.7*L0; d=(ax+s1*a*fan+s2*b*fan).normalized(); p=st+s1*a*m*.025+s2*b*m*.025+d*t; L=m*r.uniform(.02,.12); w=r.uniform(.0009,.0024); u=d.cross(Vector((.3,.7,.2))).normalized()*w; v=d.cross(u).normalized()*w; k=len(V)
        V+=[p-d*L*.3,p+u,p+v,p-u,p-v,p+d*L]; F+=[(k,k+1,k+2),(k,k+2,k+3),(k,k+3,k+4),(k,k+4,k+1),(k+5,k+2,k+1),(k+5,k+3,k+2),(k+5,k+4,k+3),(k+5,k+1,k+4)]
    k=obj('strk',V,F,mat); k.matrix_world=o.matrix_world
def streak_mat():
    m=M('strk'); g=m.n('ShaderNodeBsdfGlossy',i={0:'#ffffff','Roughness':.12}); d=m.n('ShaderNodeBsdfTranslucent',i={0:'#ffffff'}); a=m.n('ShaderNodeMixShader',i={0:.45,1:g.outputs[0],2:d.outputs[0]}); t=m.n('ShaderNodeBsdfTransparent'); x=m.n('ShaderNodeMixShader',i={0:.62,1:t.outputs[0],2:a.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface']); return m.m
def heart(o,size,seed,mat,crk):
    """what one sees in ice: the clouded middle and a few hair cracks, never the surface"""
    r=random.Random(seed*7+1)
    if mat: _core(size,seed,mat,o)
    _cr(o,size,seed,crk,r)
def _core(size,seed,mat,o):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1)
    for v in bm.verts: p=v.co; k=.31*(1+.7*nz(p,1.6,seed+9)); v.co=Vector((p.x*size[0]*k,p.y*size[1]*k,p.z*size[2]*k*1.15))
    me=bpy.data.meshes.new('core'); bm.to_mesh(me); bm.free(); me.materials.append(mat); c=link(bpy.data.objects.new('core',me)); c.matrix_world=o.matrix_world
def _cr(o,size,seed,crk,r):
    for q in range(crk[1]):
        a=min(size)*r.uniform(.24,.4); n=9; V=[];F=[]
        for j in range(n):
            for i in range(n): x,y=(i/(n-1)*2-1),(j/(n-1)*2-1); d=sqrt(x*x+y*y); s=a*(1/max(1,d) if d>1 else 1); V.append((x*s,y*s,.16*a*nz((x,y,0),1.7,seed+q*3)))
        for j in range(n-1):
            for i in range(n-1): k=j*n+i; F.append((k,k+1,k+n+1,k+n))
        k=obj('crk',V,F,crk[0]); k.matrix_world=o.matrix_world@Matrix.Translation((r.uniform(-.14,.14)*size[0],r.uniform(-.14,.14)*size[1],r.uniform(-.1,.1)*size[2]))@Euler((r.uniform(0,3),r.uniform(0,3),r.uniform(0,3))).to_matrix().to_4x4()
def core_mat(d=5):
    m=M('core'); v=m.co(); n=m.noise(v,9,5,.7); e=m.n('ShaderNodeVolumeScatter',i={'Color':'#ffffff','Density':m.math('MULTIPLY',m.ramp(n,[(.42,0),(.72,1)]),d),'Anisotropy':.3})
    m.vol(e); t=m.n('ShaderNodeBsdfTransparent'); m.t.links.new(t.outputs[0],m.out.inputs['Surface']); return m.m
def crack_mat():
    m=M('crk'); v=m.co(); n=m.noise(v,8,7,.72,.6); fine=m.noise(m.co(scale=(1,6,1)),14,4,.6); g=m.n('ShaderNodeBsdfGlossy',i={0:'#ffffff','Roughness':.06,'Normal':m.bump(n,.6,.03)}); d=m.n('ShaderNodeBsdfTranslucent',i={0:'#ffffff'}); a=m.n('ShaderNodeMixShader',i={0:.25,1:g.outputs[0],2:d.outputs[0]}); t=m.n('ShaderNodeBsdfTransparent')
    f=m.math('MULTIPLY',m.math('MULTIPLY',m.ramp(n,[(.47,0),(.56,1),(.60,.25),(.8,.1)]),m.ramp(fine,[(.3,.35),(.7,1)])),.7); x=m.n('ShaderNodeMixShader',i={0:f,1:t.outputs[0],2:a.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface']); return m.m
SE=float(os.environ.get('SE','.32'))
def snow(obs,seed,k=.6):
    """crushed ice is ice full of cracks and air: every piece carries its own white, thick here and gone there"""
    m=M('snw'); v=m.co(kind='Object'); w=m.co(); n=m.noise(w,11,5,.68,.5); fine=m.noise(w,46,4,.7); f=m.math('MULTIPLY',m.ramp(n,[(.38,0),(.52,.55),(.68,1)]),m.ramp(fine,[(.28,.35),(.62,1)])); d=m.n('ShaderNodeBsdfDiffuse',i={0:'#f7fafc'}); t=m.n('ShaderNodeBsdfTranslucent',i={0:'#ffffff'}); a=m.n('ShaderNodeMixShader',i={0:.6,1:d.outputs[0],2:t.outputs[0]}); a=m.n('ShaderNodeAddShader',i={0:a.outputs[0],1:m.n('ShaderNodeEmission',i={0:'#fffaf2',1:SE}).outputs[0]}); x=m.n('ShaderNodeMixShader',i={0:m.math('MULTIPLY',f,k),1:m.n('ShaderNodeBsdfTransparent').outputs[0],2:a.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface'])
    for q,o in enumerate(obs):
        me=o.data.copy(); me.materials.clear(); me.materials.append(m.m); c=link(bpy.data.objects.new('snw',me)); c.matrix_world=o.matrix_world@Matrix.Scale(.80,4); c.visible_shadow=False
        for f_ in me.polygons: f_.use_smooth=True
def dry_mat():
    """ice above the drink; its cut face at the drink's surface bends nothing"""
    m=M('icetop'); v=m.co(); at=m.n('ShaderNodeAttribute',attribute_name='cut').outputs['Fac']; m.p(col='#ffffff',trans=1,rough=m.ramp(m.noise(v,5,5),[(.45,.0),(.8,.07)]),nor=m.bump(m.noise(v,3.2,3,.5),.16,.012)); m.b.inputs['IOR'].default_value=1.31; m.t.links.new(m.math('SUBTRACT',1.31,m.math('MULTIPLY',at,.309)),m.b.inputs['IOR']); return m.m
def real(o):
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); return me
import time
def join(obs,name='all'):
    bm=bmesh.new()
    for o in obs: bm.from_mesh(real(o))
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return link(bpy.data.objects.new(name,me))
def crease(me,a=.75):
    bm=bmesh.new(); bm.from_mesh(me)
    for e in bm.edges: e.smooth=not(len(e.link_faces)==2 and e.calc_face_angle(0)>a)
    for f in bm.faces: f.smooth=True
    bm.to_mesh(me); bm.free()
def displace(liquids,obs,I,lv):
    """take the ice out of the drink; where drink meets ice light bends by the ratio of the two, not by drink against air"""
    t0=time.time(); J=join(obs,'cutter')
    for l in liquids:
        m=l.modifiers.new('c','BOOLEAN'); m.operation='DIFFERENCE'; m.solver='EXACT'; m.object=J; m.use_self=False; me=real(l); l.modifiers.clear(); mt=l.data.materials[0]; old=l.data; l.data=me; l.matrix_world=Matrix(); me.materials.clear(); me.materials.append(mt)
        for f in me.polygons: f.material_index=0
        crease(me); at=me.attributes.new('cav','FLOAT','FACE'); w=[]
        for f in me.polygons:
            c=f.center; r=sqrt(c.x**2+c.y**2); zb=min(z for _,z in I); n=f.normal; w.append(1. if c.z<lv-.0015 and c.z>zb+.012 and r<inner_r(I,c.z)-.012 else 0.)
        at.data.foreach_set('value',w)
    bpy.data.objects.remove(J); mt=dry_mat(); print('CUT',len(obs),round(time.time()-t0,1),flush=True)
    for o in obs:
        bm=bmesh.new(); bm.from_mesh(real(o)); bpy.data.objects.remove(o)
        r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,lv+.001),plane_no=(0,0,1),clear_inner=True)
        if not bm.verts: bm.free(); continue
        ed=[e for e in r['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]
        if ed: bmesh.ops.contextual_create(bm,geom=ed)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); me=bpy.data.meshes.new('icetop'); bm.to_mesh(me); bm.free(); me.materials.append(mt); k=link(bpy.data.objects.new('icetop',me)); crease(me,.9)
        at=me.attributes.new('cut','FLOAT','FACE'); at.data.foreach_set('value',[1. if abs(f.center.z-lv-.001)<.0015 and abs(f.normal.z)>.98 else 0. for f in me.polygons])
def ground(x,y,z=9):
    """how high something laid at x,y comes to lie: drink, foam or ice, not the glass"""
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); o=Vector((x,y,z))
    for _ in range(12):
        ok,p,n,i,ob,m=bpy.context.scene.ray_cast(dg,o,Vector((0,0,-1)))
        if not ok: return None
        if ob.name.split('.')[0] in('liquid','ly','foam','icetop','mq'): return p.z
        o=p+Vector((0,0,-1e-4))
    return None
def lay(obs,sink=.01):
    """lower a garnish until it touches what is under it"""
    bpy.context.view_layer.update(); gap=9; vs=[o.matrix_world@v.co for o in obs for v in o.data.vertices]; vs.sort(key=lambda v:v.z); H=[o.hide_viewport for o in obs]
    for v in vs[::max(1,len(vs)//160)]:
        g=ground(v.x,v.y)
        if g is not None: gap=min(gap,v.z-g)
    if gap<9:
        for o in obs: o.location.z-=gap+sink
