import os
# Garnish 3D kit: 1 unit = 10 cm. Everything is modelled here in code.
import bpy, bmesh, math, random, sys, time
from math import sin, cos, pi, radians, sqrt, exp
from mathutils import Vector, Matrix, Euler, noise
S = None
def lin(h, k=1.0):
    h = h.lstrip('#'); v = [int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)*k for c in v)+(1,)
def reset(seed=1):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(seed); S = bpy.context.scene
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
    return S
def world(col, strength=1.0):
    b = S.world.node_tree.nodes.get('Background'); b.inputs[0].default_value = lin(col) if isinstance(col,str) else col; b.inputs[1].default_value = strength
def link(ob, col=None): S.collection.objects.link(ob); return ob
def obj(name, verts, faces, mat=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    ob = link(bpy.data.objects.new(name, me))
    if mat: me.materials.append(mat)
    return ob
def fixn(ob):
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); return ob
def spline(P, n=8):
    """Catmull-Rom through points; a point given as (r,z,1) is a sharp corner."""
    out=[]; m=len(P)
    for i in range(m-1):
        p1,p2=P[i],P[i+1]; sh1=len(p1)>2; sh2=len(p2)>2
        p0=P[i-1] if i>0 and not sh1 else p1; p3=P[i+2] if i+2<m and not sh2 else p2
        for k in range(n):
            t=k/n; t2=t*t; t3=t2*t
            out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    out.append((P[-1][0],P[-1][1])); return [(max(0,a),b) for a,b in out]
def lathe(name, prof, mat, seg=128, mod=None, loc=(0,0,0)):
    V=[];F=[];rings=[]
    for r,z in prof:
        if r<1e-4: rings.append([len(V)]); V.append((0,0,z))
        else:
            ring=[]
            for s in range(seg):
                a=2*pi*s/seg; rr=mod(r,z,a) if mod else r
                ring.append(len(V)); V.append((rr*cos(a),rr*sin(a),z))
            rings.append(ring)
    for A,B in zip(rings,rings[1:]):
        if len(A)==1 and len(B)==1: continue
        for s in range(seg):
            t=(s+1)%seg
            if len(A)==1: F.append((A[0],B[s],B[t]))
            elif len(B)==1: F.append((A[s],B[0],A[t]))
            else: F.append((A[s],B[s],B[t],A[t]))
    ob=fixn(obj(name,V,F,mat)); ob.location=loc; return ob
def box(name, size, loc, mat, bevel=.0, rot=(0,0,0), seg=3):
    x,y,z=[s/2 for s in size]
    V=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    ob=fixn(obj(name,V,F,mat,smooth=bevel>0)); ob.location=loc; ob.rotation_euler=rot
    if bevel:
        m=ob.modifiers.new('b','BEVEL'); m.width=bevel; m.segments=seg; m.limit_method='ANGLE'; m.harden_normals=False
        ob.modifiers.new('wn','WEIGHTED_NORMAL')
    return ob
def tube(name, pts, rad, mat, res=10, taper=None, cyclic=False):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=res; cu.resolution_u=10; cu.use_fill_caps=True
    sp=cu.splines.new('NURBS' if len(pts)>3 else 'POLY'); sp.points.add(len(pts)-1)
    for i,p in enumerate(pts):
        sp.points[i].co=(*p,1); sp.points[i].radius=(taper(i/(len(pts)-1)) if taper else 1)*rad
    sp.use_endpoint_u=True; sp.order_u=min(4,len(pts)); sp.use_cyclic_u=cyclic
    ob=link(bpy.data.objects.new(name,cu)); cu.materials.append(mat); return ob
# ---------------------------------------------------------------- materials
class M:
    """small node builder"""
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=s.t.nodes['Principled BSDF']; s.out=s.t.nodes['Material Output']
        s._co=None
    def n(s,typ,**kw):
        nd=s.t.nodes.new(typ)
        for k,v in kw.items():
            if k=='i':
                for kk,vv in v.items(): s.set(nd,kk,vv)
            else: setattr(nd,k,v)
        return nd
    def set(s,nd,k,v):
        inp=nd.inputs[k]
        if hasattr(v,'is_output'): s.t.links.new(v,inp)
        elif isinstance(v,str): inp.default_value=lin(v)
        else: inp.default_value=v
    def p(s,**kw):
        N=dict(col='Base Color',metal='Metallic',rough='Roughness',ior='IOR',trans='Transmission Weight',coat='Coat Weight',coatr='Coat Roughness',sheen='Sheen Weight',sheenr='Sheen Roughness',sheent='Sheen Tint',sss='Subsurface Weight',sssr='Subsurface Radius',ssss='Subsurface Scale',em='Emission Color',ems='Emission Strength',nor='Normal',aniso='Anisotropic',spec='Specular IOR Level',disp='Transmission Dispersion Scale',alpha='Alpha',anisor='Anisotropic Rotation',film='Thin Film Thickness')
        for k,v in kw.items(): s.set(s.b,N[k],v)
        return s
    def co(s,scale=(1,1,1),kind='Object',rot=(0,0,0),loc=(0,0,0)):
        tc=s.n('ShaderNodeTexCoord'); mp=s.n('ShaderNodeMapping'); s.set(mp,'Vector',tc.outputs[kind]); mp.inputs['Scale'].default_value=scale; mp.inputs['Rotation'].default_value=rot; mp.inputs['Location'].default_value=loc
        return mp.outputs[0]
    def noise(s,vec,scale=5,detail=6,rough=.55,dist=0):
        return s.n('ShaderNodeTexNoise',i={'Vector':vec,'Scale':scale,'Detail':detail,'Roughness':rough,'Distortion':dist}).outputs[0]
    def vor(s,vec,scale=5,feature='F1',out=0,rnd=1):
        return s.n('ShaderNodeTexVoronoi',feature=feature,i={'Vector':vec,'Scale':scale,'Randomness':rnd}).outputs[out]
    def ramp(s,fac,stops,interp='LINEAR'):
        r=s.n('ShaderNodeValToRGB'); s.set(r,0,fac); e=r.color_ramp; e.interpolation=interp
        while len(e.elements)<len(stops): e.elements.new(.5)
        for el,(p,c) in zip(e.elements,stops): el.position=p; el.color=lin(c) if isinstance(c,str) else (c,c,c,1)
        return r.outputs[0]
    def math(s,op,a,b=0,c=0,clamp=False):
        nd=s.n('ShaderNodeMath',operation=op,use_clamp=clamp); s.set(nd,0,a); s.set(nd,1,b); s.set(nd,2,c); return nd.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        nd=s.n('ShaderNodeMix',data_type='RGBA',blend_type=mode); s.set(nd,0,f); s.set(nd,6,a); s.set(nd,7,b); return nd.outputs[2]
    def sep(s,vec): return s.n('ShaderNodeSeparateXYZ',i={0:vec}).outputs
    def comb(s,x,y,z): return s.n('ShaderNodeCombineXYZ',i={0:x,1:y,2:z}).outputs[0]
    def bump(s,h,strength=.3,dist=.02,nor=None):
        d={'Height':h,'Strength':strength,'Distance':dist}
        if nor is not None: d['Normal']=nor
        return s.n('ShaderNodeBump',i=d).outputs[0]
    def vol(s,node): s.t.links.new(node.outputs[0],s.out.inputs['Volume']); return s
def glass(name='glass',tint=None,density=0,rough=0,disp=.0,ior=1.5):
    m=M(name).p(col='#ffffff',trans=1,rough=rough,ior=ior,disp=disp)
    if tint: m.vol(m.n('ShaderNodeVolumeAbsorption',i={'Color':tint,'Density':density}))
    return m.m
def liquid(name,col,density,cloud=0,cloudcol='#ffffff',ior=1.345):
    m=M(name).p(col='#ffffff',trans=1,rough=0,ior=ior)
    ab=m.n('ShaderNodeVolumeAbsorption',i={'Color':col,'Density':density})
    if cloud:
        sc=m.n('ShaderNodeVolumeScatter',i={'Color':cloudcol,'Density':cloud,'Anisotropy':.3}); ad=m.n('ShaderNodeAddShader',i={0:ab.outputs[0],1:sc.outputs[0]}); m.vol(ad)
    else: m.vol(ab)
    return m.m
def brass(name='brass',col='#c99a4a',rough=.22,brushed=True,aged=.4):
    m=M(name); v=m.co(); n=m.noise(v,3,8,.6)
    r=m.math('ADD',m.math('MULTIPLY',m.ramp(n,[(.35,0),(.7,1)]),.25*aged),rough)
    m.p(col=m.mix(m.ramp(n,[(.45,0),(.75,aged)]),col,'#5b3a17'),metal=1,rough=r)
    if brushed: m.p(aniso=.6)
    m.p(nor=m.bump(m.noise(v,40,3),.05,.01)); return m.m
def wood(name,dark,light,scale=1,rough=.35,axis='x',coat=.3,gloss=.12,grain=1):
    m=M(name); sc={'x':(.12,1.6,1.6),'y':(1.6,.12,1.6),'z':(1.6,1.6,.12)}[axis]
    v=m.co(tuple(a*scale for a in sc)); big=m.noise(v,1.6,4,.5,1.4); fine=m.noise(m.co(tuple(a*scale*(1 if a<1 else 9) for a in sc)),6,5,.7)
    f=m.math('ADD',m.math('MULTIPLY',big,.75),m.math('MULTIPLY',fine,.25))
    m.p(col=m.ramp(f,[(.3,dark),(.52,m_mid(dark,light)),(.72,light)]),rough=m.math('ADD',m.math('MULTIPLY',fine,.25),rough-.12),coat=coat,coatr=gloss,nor=m.bump(fine,.18*grain,.02)); return m.m
def m_mid(a,b):
    A=[int(a[i:i+2],16) for i in(1,3,5)];B=[int(b[i:i+2],16) for i in(1,3,5)]; return '#%02x%02x%02x'%tuple((x+y)//2 for x,y in zip(A,B))
def plain(name,col,rough=.6,**kw): return M(name).p(col=col,rough=rough,**kw).m
def emit(name,col,s): return M(name).p(col='#000000',em=col,ems=s,rough=1).m
# ---------------------------------------------------------------- light, camera
def aim(ob,to): ob.rotation_euler=(Vector(to)-ob.location).to_track_quat('-Z','Y').to_euler()
def area(loc,to,size,power,col='#ffffff',sy=None,cam=False,spread=None,group=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(col)[:3]; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    if spread: l.spread=radians(spread)
    ob=link(bpy.data.objects.new('a',l)); ob.location=loc; aim(ob,to); ob.visible_camera=cam; return ob
def spot(loc,to,power,col='#ffffff',angle=30,blend=.6,r=.3):
    l=bpy.data.lights.new('s','SPOT'); l.energy=power; l.color=lin(col)[:3]; l.spot_size=radians(angle); l.spot_blend=blend; l.shadow_soft_size=r
    ob=link(bpy.data.objects.new('s',l)); ob.location=loc; aim(ob,to); ob.visible_camera=False; ob.visible_glossy=False; return ob
def point(loc,power,col='#ffffff',r=.2):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.color=lin(col)[:3]; l.shadow_soft_size=r
    ob=link(bpy.data.objects.new('p',l)); ob.location=loc; ob.visible_camera=False; return ob
def camera(loc,to,lens=70,f=.3,focus=None,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_width=36; c.sensor_fit='AUTO'; c.shift_x,c.shift_y=shift
    ob=link(bpy.data.objects.new('c',c)); ob.location=loc; aim(ob,to); c.clip_end=2000
    c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(focus or to)-ob.location).length; c.dof.aperture_blades=0
    S.camera=ob; return ob
def render(path,w,h,samples=160,look='AgX - Medium High Contrast',exposure=0,quick=1.0,light=False):
    S.render.engine='CYCLES'; c=S.cycles; c.samples=int(samples); c.use_adaptive_sampling=True; c.adaptive_threshold=.02
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'
    c.max_bounces=22; c.transmission_bounces=20; c.glossy_bounces=8; c.diffuse_bounces=4; c.volume_bounces=4; c.transparent_max_bounces=24
    c.caustics_reflective=True; c.caustics_refractive=True; c.blur_glossy=.6; c.sample_clamp_indirect=12; c.sample_clamp_direct=0
    c.use_guiding=True; c.use_light_tree=True
    if light: c.use_guiding=False; c.adaptive_threshold=.05; c.max_bounces=9; c.transmission_bounces=8; c.glossy_bounces=4; c.diffuse_bounces=3; c.volume_bounces=1; c.transparent_max_bounces=10; c.sample_clamp_indirect=5
    S.render.resolution_x=int(w*quick); S.render.resolution_y=int(h*quick); S.render.resolution_percentage=100
    S.view_settings.view_transform='AgX'
    try: S.view_settings.look=look
    except Exception: S.view_settings.look='AgX - '+look if not look.startswith('AgX') else 'None'
    S.view_settings.exposure=exposure; S.render.image_settings.file_format='PNG'; S.render.filepath=path; S.render.use_persistent_data=False
    t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',path,round(time.time()-t),'s',flush=True)
# ---------------------------------------------------------------- drinks
def inner_r(inner,z):
    pts=sorted(inner,key=lambda p:p[1])
    for a,b in zip(pts,pts[1:]):
        if a[1]<=z<=b[1]: t=(z-a[1])/max(1e-6,b[1]-a[1]); return a[0]+(b[0]-a[0])*t
    return pts[-1][0]
def pour(inner,level,mat,loc=(0,0,0),men=.018,over=.0025,top=None,name='liquid',bottom=None):
    pts=sorted([p for p in inner if p[1]<level and (bottom is None or p[1]>bottom)],key=lambda p:p[1])
    rl=inner_r(inner,level+men*.8); prof=[]
    if bottom is not None: prof=[(0,bottom),(inner_r(inner,bottom)+over,bottom)]
    prof+=[(r+(over if r>0 else 0),z-(over if bottom is None else 0)) for r,z in pts]
    prof.append((rl+over,level+men))
    for k in range(1,9):
        d=k/8; prof.append((max(0,rl-.075*d),level+men*(1-d)**2.6))
    prof+=[(rl*.5,level),(0,level)]
    return lathe(name,prof,mat,loc=loc)
class G:
    """glass shapes: outer from the foot up, inner from the rim down (z, r in units of 10 cm)"""
    coupe=dict(o=[(0,.004),(.33,.0),(.372,.006),(.376,.016),(.36,.026),(.2,.043),(.075,.075),(.034,.14),(.027,.3),(.026,.55),(.03,.74),(.055,.835),(.15,.895),(.32,.985),(.445,1.12),(.49,1.28),(.497,1.42)],
               i=[(.484,1.42),(.476,1.28),(.43,1.128),(.31,1.0),(.15,.918),(0,.893)],level=1.30)
    nick=dict(o=[(0,.004),(.3,0),(.335,.006),(.338,.016),(.32,.026),(.17,.045),(.06,.08),(.03,.15),(.025,.35),(.025,.62),(.03,.8),(.06,.88),(.19,.95),(.31,1.08),(.355,1.26),(.352,1.45),(.335,1.62)],
              i=[(.324,1.62),(.34,1.45),(.342,1.26),(.296,1.09),(.18,.97),(.06,.915),(0,.905)],level=1.46)
    highball=dict(o=[(0,.02),(.26,.02),(.29,.0),(.315,.02),(.32,.06),(.323,.6),(.327,1.2),(.33,1.62)],
                  i=[(.317,1.62),(.313,1.2),(.308,.6),(.302,.22),(.28,.165),(.2,.15),(0,.148)],level=1.40)
    rocks=dict(o=[(0,.02),(.33,.02),(.37,.0),(.4,.02),(.408,.07),(.415,.4),(.425,.92)],
               i=[(.408,.92),(.396,.4),(.385,.2),(.35,.155),(.25,.14),(0,.138)],level=.72)
    wine=dict(o=[(0,.004),(.34,0),(.385,.006),(.388,.016),(.37,.025),(.2,.042),(.07,.075),(.034,.15),(.028,.4),(.028,.72),(.036,.86),(.08,.93),(.24,1.02),(.4,1.2),(.468,1.42),(.46,1.7),(.4,1.98),(.365,2.12)],
              i=[(.354,2.12),(.389,1.98),(.448,1.7),(.455,1.42),(.387,1.21),(.23,1.035),(.08,.955),(0,.945)],level=1.72)
    istikan=dict(o=[(0,.02),(.18,.02),(.22,0),(.245,.02),(.252,.06),(.235,.16),(.2,.32),(.19,.44),(.215,.62),(.265,.82),(.285,.94),(.288,1.0)],
                 i=[(.278,1.0),(.274,.94),(.253,.82),(.202,.62),(.177,.44),(.186,.32),(.21,.17),(.2,.12),(.12,.1),(0,.098)],level=.86)
    orb=dict(o=[(0,.02),(.2,.02),(.25,0),(.275,.02),(.29,.05),(.42,.17),(.53,.36),(.56,.56),(.51,.8),(.4,.98),(.33,1.08),(.325,1.14)],
             i=[(.313,1.14),(.318,1.08),(.386,.975),(.495,.8),(.545,.56),(.515,.37),(.41,.19),(.27,.095),(0,.075)],level=.80)
    beaker=dict(o=[(0,.012),(.36,.006),(.4,.012),(.418,.04),(.42,.12),(.42,.6),(.42,1.0),(.425,1.05),(.455,1.08)],
                i=[(.45,1.09),(.415,1.06),(.408,1.0),(.408,.6),(.408,.12),(.402,.05),(.37,.028),(0,.024)],level=.7)
def vessel(shape,gm,lm=None,loc=(0,0,0),level=None,seg=144,mod=None):
    g=getattr(G,shape) if isinstance(shape,str) else shape
    o=spline(g['o'],8); i=spline(g['i'],8); (a,b),(c,d)=o[-1],i[0]
    rim=[(a+(c-a)*(.5-.5*cos(pi*t/6)),b+.007*sin(pi*t/6)) for t in range(1,6)]
    ob=lathe('glass',o+rim+i,gm,seg,loc=loc,mod=mod); liq=None
    if lm: liq=pour(i,level or g['level'],lm,loc)
    return ob,liq,i
def ice_mat(cloud=.0,name='ice'):
    m=M(name); v=m.co(); 
    m.p(col='#ffffff',trans=1,ior=1.31,rough=m.ramp(m.noise(v,3,4),[(.45,.0),(.8,.14)]),nor=m.bump(m.noise(v,2.2,3,.5),.35,.03))
    if cloud:
        d=m.math('MULTIPLY',m.ramp(m.math('ADD',m.noise(v,4,6,.7),0),[(.52,0),(.75,1)]),cloud); m.vol(m.n('ShaderNodeVolumeScatter',i={'Color':'#ffffff','Density':d}))
    return m.m
def cube_ice(size,loc,rot,mat,bev=.06,amp=.02,seed=0):
    ob=box('ice',size,loc,mat,0,rot)
    ob.modifiers.new('bv','BEVEL').width=bev; ob.modifiers['bv'].segments=4
    s=ob.modifiers.new('s','SUBSURF'); s.subdivision_type='SIMPLE'; s.levels=s.render_levels=4
    tx=bpy.data.textures.new('t','CLOUDS'); tx.noise_scale=.45; d=ob.modifiers.new('d','DISPLACE'); d.texture=tx; d.strength=amp*2; d.texture_coords='GLOBAL'
    for p in ob.data.polygons: p.use_smooth=True
    return ob
def shard(r,loc,mat,seed):
    rnd=random.Random(seed); bm=bmesh.new()
    for _ in range(11):
        v=Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized()*r*rnd.uniform(.7,1.1); bm.verts.new((v.x,v.y*rnd.uniform(.7,1),v.z*rnd.uniform(.6,1)))
    bmesh.ops.convex_hull(bm,input=bm.verts); me=bpy.data.meshes.new('sh'); bm.to_mesh(me); bm.free()
    ob=link(bpy.data.objects.new('sh',me)); me.materials.append(mat); ob.location=loc; b=ob.modifiers.new('b','BEVEL'); b.width=r*.12; b.segments=2; return ob
def peel(kind='orange'):
    out,white={'orange':('#e8730c','#f6dfb4'),'lemon':('#f3c21a','#f7eccb'),'lime':('#6f9a1c','#eef0cf')}[kind]
    m=M(kind+'-peel'); v=m.co(); ge=m.n('ShaderNodeNewGeometry').outputs['Backfacing']
    pore=m.vor(v,34); at=m.n('ShaderNodeAttribute',attribute_name='side').outputs['Fac']
    m.p(col=m.mix(at,out,white),rough=.42,sss=.35,sssr=(1,.45,.12),ssss=.03,nor=m.bump(m.ramp(pore,[(.0,0),(.35,1)]),.35,.012),coat=.25,coatr=.25); return m.m
def ribbon(name,path,width,thick,mat,up,wfun=None):
    """a strip with thickness along path; up(i,t)->unit vector across the strip. Attribute side=1 on the pith."""
    n=len(path); V=[];F=[];cr=9
    P=[Vector(p) for p in path]; side=[]
    for lay in (0,1):
        for i,p in enumerate(P):
            t=(P[min(n-1,i+1)]-P[max(0,i-1)]).normalized(); a=Vector(up(i,i/(n-1))); a=(a-t*a.dot(t)).normalized(); nn=t.cross(a)
            w=width*(wfun(i/(n-1)) if wfun else 1)
            for k in range(cr):
                u=k/(cr-1)*2-1; V.append(p+a*u*w/2+nn*((.5-lay)*thick*(1-abs(u)**6*.6))+nn*(-.06*w*u*u)); side.append(float(lay))
    L=n*cr
    for i in range(n-1):
        for k in range(cr-1):
            a=i*cr+k; F.append((a,a+1,a+cr+1,a+cr)); F.append((L+a,L+a+cr,L+a+cr+1,L+a+1))
        a=i*cr; F.append((a,a+cr,L+a+cr,L+a)); a+=cr-1; F.append((a,L+a,L+a+cr,a+cr))
    for e in (0,n-1):
        for k in range(cr-1):
            a=e*cr+k; f=(a,L+a,L+a+1,a+1); F.append(f)
    ob=fixn(obj(name,V,F,mat)); at=ob.data.attributes.new('side','FLOAT','POINT'); at.data.foreach_set('value',side); return ob
def twist(kind,loc,turns=1.6,r=.09,length=.55,width=.12,rot=(0,0,0),flip=1):
    pts=[]; N=90
    for i in range(N):
        t=i/(N-1); a=turns*2*pi*t; rr=r*(1-.25*t); pts.append((rr*cos(a),flip*rr*sin(a),length*(t-.5)))
    ob=ribbon('twist',pts,width,.022,peel(kind),lambda i,t:(0,0,1),lambda t:max(.12,min(1,sin(pi*min(1,max(0,t)))**.45)))
    ob.location=loc; ob.rotation_euler=rot; return ob
def bottle(prof_h,r,mat,loc,neck=.12,shoulder=.62,liq=None,cap=None,label=None,seg=64):
    h=prof_h; sh=h*shoulder
    o=spline([(0,.02),(r*.8,.02),(r*.97,0),(r,.05),(r,sh*.5),(r,sh),(r*.86,sh+.12*h),(neck*1.25,sh+.22*h),(neck,sh+.26*h),(neck,h*.94),(neck*1.25,h*.95),(neck*1.25,h)],5)
    i=[(max(0,a-.03) if a>0 else 0,max(b,.09)) for a,b in reversed(o)]; ob=lathe('bottle',o+i,mat,seg,loc=loc)
    if liq: pour(sorted(i,key=lambda p:p[1]),sh*.9,liq,loc,over=.002)
    if cap: lathe('cap',spline([(0,h-.05),(neck*.95,h-.05),(neck*1.3,h,1),(neck*1.35,h+.2,1),(0,h+.22)],4),cap,40,loc=loc)
    if label: lathe('label',[(r+.004,sh*.18),(r+.008,sh*.2),(r+.008,sh*.8),(r+.004,sh*.82)],label,seg,loc=loc)
    return ob
def plane(name,w,d,loc,mat,rot=(0,0,0),nx=1,ny=1,h=None):
    V=[];F=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=(i/nx-.5)*w;y=(j/ny-.5)*d; V.append((x,y,h(x,y) if h else 0))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    ob=obj(name,V,F,mat); ob.location=loc; ob.rotation_euler=rot; return ob
def depth(path,w,h,near=5.0):
    """near/z of the first surface: 1 close to us, 0 at the horizon. For the page's parallax."""
    m=bpy.data.materials.new('dp'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); cd=t.nodes.new('ShaderNodeCameraData'); dv=t.nodes.new('ShaderNodeMath'); dv.operation='DIVIDE'; dv.inputs[0].default_value=near; t.links.new(cd.outputs['View Z Depth'],dv.inputs[1])
    e=t.nodes.new('ShaderNodeEmission'); t.links.new(dv.outputs[0],e.inputs[0]); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0])
    for ob in list(S.objects):
        if ob.type=='LIGHT' or ob.name.split('.')[0] in ('card','hz','air','cu','st','stars','flame','pane','sprite','fall','bfall'): ob.hide_render=True
    S.world.node_tree.nodes['Background'].inputs[1].default_value=0
    S.view_layers[0].material_override=m; S.camera.data.dof.use_dof=False; c=S.cycles; c.samples=6; c.use_denoising=False; c.use_guiding=False
    S.view_settings.view_transform='Raw'; S.view_settings.look='None'; S.view_settings.exposure=0; S.render.resolution_x=int(w); S.render.resolution_y=int(h); S.render.image_settings.color_mode='BW'; S.render.filepath=path; bpy.ops.render.render(write_still=True)
def card(loc,w,h,strength,col='#ffffff',edge=.0,thru=0):
    """the photographer's card behind a glass: only light that has passed through glass sees it"""
    m=M('card'); s=m.sep(m.co()); q=m.math('ADD',m.math('POWER',m.math('ABSOLUTE',m.math('DIVIDE',s[0],w/2)),2.6),m.math('POWER',m.math('ABSOLUTE',m.math('DIVIDE',s[1],h/2)),2.6))
    f=m.ramp(q,[(0,1),(.45,.75),(1,0)]); e=m.n('ShaderNodeEmission',i={0:col,1:m.math('MULTIPLY',f,strength)}); t=m.n('ShaderNodeBsdfTransparent'); x=m.n('ShaderNodeMixShader',i={0:m.math('MULTIPLY',f,1-thru) if thru else f,1:t.outputs[0],2:e.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface'])
    o=plane('card',w,h,loc,m.m,(pi/2,0,0)); o.visible_camera=False; o.visible_diffuse=False; o.visible_glossy=False; o.visible_shadow=False; o.visible_volume_scatter=False; return o
RAMP=eval(os.environ.get('RAMP','None'))
def backlight(R,zb,lv,strength,by=1.25,col='#ffffff'):
    """the bar behind the glass, as drink and ice see it: lamps and gaps, fading downwards, which ice and drink bend into highlights and darks. It ends where the drink ends, so nothing shows above it (the camera looks down by 1 in 4). Opaque: a see-through card would leave speckles in the picture's own transparency"""
    n='far'; by_=by; k=strength
    if 1:
        y=R+by_; w=R*(2.3+by_*.8) if by_>.8 else R*2.75; top=lv-.25*by_-.03; bot=zb-.25*by_-.02-(.36*R if by_>.8 else 0); h=top-bot
        m=M('card'); s=m.sep(m.co()); u=m.math('DIVIDE',s[0],w/2); v=m.math('DIVIDE',s[1],h/2)
        g=m.math('POWER',m.math('MAXIMUM',m.math('SUBTRACT',1,m.math('MULTIPLY',u,u)),0),1.5 if by>.8 else .8); t=m.ramp(m.math('ADD',.5,m.math('MULTIPLY',v,.5)),(RAMP or [(0,.14),(.45,.42),(.8,.78),(1,.62)]) if by>.8 else [(0,.5),(.5,.8),(.85,1),(1,.7)] if n=='far' else [(0,.55),(.7,1),(.9,.8),(1,0)]); g=m.math('MULTIPLY',g,t)
        if n=='far': bar=m.noise(m.comb(m.math('MULTIPLY',s[0],1/max(R,.2)),0,m.math('MULTIPLY',s[1],.22)),2.6,2,.5); g=m.math('MULTIPLY',g,m.ramp(bar,[(.34,.22),(.50,1),(.60,1.0),(.70,.40)]))
        e=m.n('ShaderNodeEmission',i={0:col,1:m.math('MULTIPLY',g,k)}); m.t.links.new(e.outputs[0],m.out.inputs['Surface'])
        o=plane('card',w,h,(0,y,(top+bot)/2),m.m,(pi/2,0,0)); o.visible_camera=False; o.visible_diffuse=False; o.visible_glossy=False; o.visible_shadow=False; o.visible_volume_scatter=False
def merge(prefix,voxel,mat):
    obs=[o for o in S.objects if o.name.split('.')[0]==prefix]; bm=bmesh.new(); dg=bpy.context.evaluated_depsgraph_get()
    for o in obs:
        me=o.evaluated_get(dg).to_mesh(); me.transform(o.matrix_world); bm.from_mesh(me)
    me=bpy.data.meshes.new('mg'); bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(mat)
    for p in me.polygons: p.material_index=0
    ob=link(bpy.data.objects.new('merged',me))
    for o in obs: bpy.data.objects.remove(o)
    r=ob.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; r.use_smooth_shade=True; s=ob.modifiers.new('s','SMOOTH'); s.factor=.4; s.iterations=2; return ob
def nolight(light,names):
    """the studio strips light the glass, never the table: exclude objects by name"""
    c=bpy.data.collections.new('ex'); 
    for o in list(S.objects):
        if o.name.split('.')[0] in names: c.objects.link(o)
    light.light_linking.receiver_collection=c
    for l in c.collection_objects: l.light_linking.link_state='EXCLUDE'
    return light
