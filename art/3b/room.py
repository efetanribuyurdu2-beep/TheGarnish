# the nine rooms, built from what a real bar is made of. The camera of each room stays where the site knows it (pl/*.json);
# everything beyond the bar is composed on the picture itself: at(u, v, y) = the point seen at (u, v), y glass widths behind the glass
import sys, importlib, json, os
import kit, ph
from kit import *
from props import *
from bpy_extras.object_utils import world_to_camera_view as wv
CAMS=dict(maison=(((0,-7.6,1.9),(0,0,.84),62),((-1.3,-9.0,2.15),(-.98,0,.98),64)),anatolia=(((0,-8.2,2.3),(0,0,.94),60),((-1.5,-8.4,2.7),(-1.05,.2,1.05),58)),cosmos=(((0,-9.2,1.9),(0,0,1.0),60),((-1.5,-9.2,2.1),(-1.05,0,1.12),58)),jazz=(((-.1,-7.8,2.6),(-.03,0,.92),58),((-1.5,-8.2,3.0),(-1.08,.2,1.0),54)),sakura=(((0,-8.6,1.7),(0,0,.98),60),((-1.4,-8.6,2.3),(-1.05,0,1.22),54)),alchemist=(((0,-8.1,2.0),(0,0,.92),60),((-1.4,-8.5,2.4),(-1.0,.1,1.05),56)),tiki=(((0,-7.8,1.5),(0,0,.88),58),((-1.4,-8.0,2.1),(-1.0,.1,1.22),52)),boreal=(((0,-8.1,1.6),(0,0,.95),58),((-1.4,-8.4,2.2),(-1.05,.1,1.22),50)),riviera=(((0,-9.4,1.7),(0,0,1.1),58),((-1.7,-9.6,2.5),(-1.3,.1,1.35),52)))
SIZE=dict(phone=(900,1942),desk=(1800,1125))
class V: ph=False; W=H=1; cam=None; o=None; r=u=f=None
def view(name,v,fstop):
    V.ph=v=='phone'; l,t,lens=CAMS.get(name,CAMS['maison'])[0 if V.ph else 1]; V.W,V.H=SIZE[v]; V.cam=camera(l,t,lens,fstop,focus=(0,-.1,1.1)); bpy.context.view_layer.update(); m=V.cam.matrix_world; V.o=m.translation.copy(); q=m.to_3x3(); V.r,V.u,V.f=q@Vector((1,0,0)),q@Vector((0,1,0)),q@Vector((0,0,-1)); V.k=36/lens/max(V.W,V.H); S=bpy.context.scene; S.render.resolution_x,S.render.resolution_y=V.W,V.H
def at(u,v,y):
    d=V.f+V.r*((u-.5)*V.W*V.k)+V.u*((.5-v)*V.H*V.k); return V.o+d*((y-V.o.y)/d.y)
def wide(y,v=.4):
    """how many glass widths the picture is across, y behind"""
    return (at(1,v,y)-at(0,v,y)).length
def pick(p,d): return p if V.ph else d
def put(id,u,v,y,h=None,w=None,rot=0,tilt=(0,0),res='1k'):
    """a real thing with its foot at (u, v) on the picture, h glass widths tall"""
    e=ph.model(id,(0,0,0),0,1,res); sx,sy,sz=e['size']; k=h/sz if h else w/sx; p=at(u,v,y); e.matrix_world=Matrix.Translation(p)@Euler((tilt[0],tilt[1],rot)).to_matrix().to_4x4()@Matrix.Scale(k,4)@e.matrix_world; e['k']=k; return e
def stand(id,x,y,h=None,w=None,rot=0,z=0,res='1k',tilt=(0,0)):
    e=ph.model(id,(0,0,0),0,1,res); sx,sy,sz=e['size']; k=h/sz if h else w/sx; e.matrix_world=Matrix.Translation((x,y,z))@Euler((tilt[0],tilt[1],rot)).to_matrix().to_4x4()@Matrix.Scale(k,4)@e.matrix_world; e['k']=k; return e
def kids(e): return [o for o in bpy.data.objects if o.parent==e or (o.parent and o.parent.parent==e)]
def metal(e,col='#d8a552',rough=.2,only=None):
    m=brass('re',col,rough,False,.25)
    for o in kids(e):
        if o.type=='MESH' and (not only or only in o.name): o.data.materials.clear(); o.data.materials.append(m)
def paint(e,mat):
    for o in kids(e):
        if o.type=='MESH':
            for i in range(max(1,len(o.data.materials))):
                if len(o.data.materials): o.data.materials[i]=mat
                else: o.data.materials.append(mat)
def glow(e,name,mat):
    for o in kids(e):
        if o.type=='MESH':
            for k,m in enumerate(o.data.materials):
                if m and name in m.name: o.data.materials[k]=mat
def part(id,tail,x,y,z,h,rot=0,tilt=(0,0)):
    """one plant (or thing) out of a file that holds several, brought to its own foot"""
    e=ph.model(id,(0,0,0),0,1); bpy.context.view_layer.update(); o=next(q for q in kids(e) if q.type=='MESH' and q.name.split('.0')[0].endswith(tail)); C=[o.matrix_world@Vector(c) for c in o.bound_box]; lo=Vector([min(c[i] for c in C) for i in range(3)]); hi=Vector([max(c[i] for c in C) for i in range(3)]); mid=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z)); k=h/(hi.z-lo.z); w=o.matrix_world.copy()
    for q in kids(e)+[e]:
        if q!=o: bpy.data.objects.remove(q)
    o.parent=None; o.matrix_world=Matrix.Translation((x,y,z))@Euler((tilt[0],tilt[1],rot)).to_matrix().to_4x4()@Matrix.Scale(k,4)@Matrix.Translation(-mid)@w; return o
def drape(pts,n=14,sag=.6):
    P=[]
    for a,b in zip(pts,pts[1:]):
        a,b=Vector(a),Vector(b)
        for i in range(n): t=i/n; P.append(tuple(a.lerp(b,t)-Vector((0,0,sag*4*t*(1-t)))))
    return P+[tuple(pts[-1])]
_B={}
def shelfbottle(id,loc,s=1.,rot=0,lit=0):
    """one of the cellar's own bottles, set down whole; copies share their meshes"""
    import bottles
    if id not in _B:
        old=set(bpy.data.objects); st=random.getstate(); bottles.build_b(bottles.IN[id]); random.setstate(st); keep=[]
        for o in [o for o in bpy.data.objects if o not in old]:
            if o.type in('MESH','CURVE') and o.name.split('.')[0] not in('card','floor'): keep.append(o)
            else: bpy.data.objects.remove(o)
        _B[id]=keep; src=keep
    else:
        src=[]
        for o in _B[id]: q=o.copy(); link(q); src.append(q)
    M_=Matrix.Translation(Vector(loc))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4)
    for o in src:
        b=o.get('base'); b=Matrix([b[i*4:i*4+4] for i in range(4)]) if b else o.matrix_basis.copy(); o['base']=[x for r in b for x in r]; o.matrix_basis=M_@b
def sprite(id,loc,s=1.,lit=1.,flip=False):
    """a cellar bottle far behind the bar: its own picture on a card facing us (the glass was traced once already)"""
    d=json.load(open(f'bt/{id}.json')); w=d['w']/d['u']*s; h=w*d['h']/d['w']; b=d['b']/d['h']*h; m=M('sp'); im=m.n('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.abspath(f'bt/{id}.png'),check_existing=True); im.extension='CLIP'
    tc=m.n('ShaderNodeTexCoord'); m.t.links.new(tc.outputs['UV'],im.inputs[0]); hs=m.n('ShaderNodeHueSaturation',i={'Saturation':1.25,'Value':1,'Color':im.outputs[0]}); e=m.n('ShaderNodeEmission',i={0:hs.outputs[0],1:lit}); t=m.n('ShaderNodeBsdfTransparent'); x=m.n('ShaderNodeMixShader',i={0:im.outputs[1],1:t.outputs[0],2:e.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface'])
    x0,y0,z0=loc; o=uvmesh('sprite',lambda u,v:((u-.5)*w,0,v*h-b),1,1,m.m,(x0,y0,z0),(-math.asin(V.f.z)*0,0,0)); o.visible_diffuse=False; o.visible_shadow=False; return o
def arch(u,v,w,h,y,n=40):
    """points of a round-headed opening whose foot is at (u, v)"""
    p=at(u,v,y); r=w/2; return p,[(p.x-r,p.z)]+[(p.x+r*cos(pi-pi*i/n),p.z+h-r+r*sin(pi-pi*i/n)) for i in range(n+1)]+[(p.x+r,p.z)]
def wall_with(open_,y,mat,big=60,deep=1.4,inner=None):
    k=len(open_); xs=[p[0] for p in open_]; zs=[p[1] for p in open_]; cx=(min(xs)+max(xs))/2; cz=(min(zs)+max(zs))/2
    def sq(x,z): dx,dz=x-cx,z-cz; m=max(abs(dx),abs(dz),1e-3); return (cx+dx/m*big,cz+dz/m*big)
    a=[(x,y,z) for x,z in open_]; b=[(q[0],y,q[1]) for q in (sq(*p) for p in open_)]; c=[(x,y+deep,z) for x,z in open_]; F=[(i,i+1,k+i+1,k+i) for i in range(k-1)]+[(0,k,2*k-1,k-1)]
    obj('wall',a+b,F,mat,smooth=False); obj('reveal',a+c,[(i,k+i,k+i+1,i+1) for i in range(k-1)]+[(0,k-1,2*k-1,k)],inner or mat,smooth=False)
def bulbs(pts,col,s,r=.05):
    m=emit('bulb',col,s)
    for p in pts: lathe('bulb',[(0,-r),(r*.7,-r*.7),(r,0),(r*.7,r*.7),(0,r)],m,14,loc=p)
def scatter(name,P,mat,r,shape='petal',seed=1,jit=.25,face=None):
    """thousands of small things (petals, leaves) as one mesh: P = points or (point, direction)"""
    rnd=random.Random(seed); V_=[];F=[];U=[]
    for p in P:
        d=None
        if isinstance(p,tuple) and len(p)==2 and hasattr(p[0],'x'): p,d=p
        n=Vector((rnd.gauss(0,1),rnd.gauss(0,1)-.6,rnd.gauss(0,1)+.3)).normalized() if d is None else (Vector(d)+Vector((rnd.gauss(0,jit),rnd.gauss(0,jit),rnd.gauss(0,jit)))).normalized()
        a=n.orthogonal().normalized(); c=n.cross(a); k=r*rnd.uniform(.75,1.2)
        if shape=='flower':
            t0=rnd.random()*6
            for q in range(5):
                t=t0+q*2*pi/5; e=a*cos(t)+c*sin(t); f=a*-sin(t)+c*cos(t); b=len(V_); V_+=[p,p+e*k*.55+f*k*.36+n*k*.16,p+e*k*.93+f*k*.16+n*k*.34,p+e*k*.84+n*k*.27,p+e*k*.93-f*k*.16+n*k*.34,p+e*k*.55-f*k*.36+n*k*.16]; F+=[(b,b+1,b+2,b+3),(b,b+3,b+4,b+5)]; U+=[0,.5,1,.9,1,.5]
        else:
            w=.34 if shape=='leaf' else .5; b=len(V_); e=a if d is None or shape=='petal' else n; f=c; g=e.cross(f)
            V_+=[p,p+e*k*.4+f*k*w*.5+g*k*.10,p+e*k,p+e*k*.4-f*k*w*.5+g*k*.10,p+e*k*.5]; F+=[(b,b+1,b+2,b+4),(b,b+4,b+2,b+3)]; U+=[0,.4,1,.4,.5]
    o=obj(name,V_,F,mat,smooth=False); uv=o.data.uv_layers.new(name='UVMap'); 
    for l in o.data.loops: uv.data[l.index].uv=(.5,U[l.vertex_index])
    return o
def tree(base,h,mat,seed=1,lean=(0,0),levels=4,r=.3,spread=.75,flat=.5,n0=3):
    """a grown thing: returns the points along its twigs"""
    rnd=random.Random(seed); tips=[]
    def grow(p,d,L,rad,lv):
        P=[p]; q=Vector(p); e=Vector(d).normalized(); k=6
        for i in range(k): e=(e+Vector((rnd.gauss(0,.17),rnd.gauss(0,.17),rnd.gauss(0,.13)+(.05 if lv<2 else -.02)))).normalized(); q=q+e*L/k; P.append(q.copy())
        tube('limb',[tuple(x) for x in P],rad,mat,res=5 if lv<2 else 2,taper=lambda t:1-.45*t)
        if lv>=levels-2:
            for i in range(1,k+1): tips.append(P[i])
        if lv<levels-1:
            for j in range(n0 if lv==0 else rnd.choice((2,3,3))):
                i=rnd.randint(3,k); a=rnd.uniform(0,2*pi); s=Vector((cos(a),sin(a),rnd.uniform(-flat*.3,flat))); grow(P[i],e*(1-spread)+s*spread,L*rnd.uniform(.55,.8),rad*.55,lv+1)
    grow(Vector(base),Vector((lean[0],lean[1],1)),h,r,0); return tips
def cloudof(T,n,s,seed=2):
    rnd=random.Random(seed); return [t+Vector((rnd.gauss(0,s),rnd.gauss(0,s),rnd.gauss(0,s*.8))) for t in T for _ in range(n)]
def build(name,v): 
    m=importlib.import_module('n_'+name); kit.reset(getattr(m,'SEED',3)); import drink; drink.kit=kit
    for q in ('drink','bottles','props','fz'): 
        if q in sys.modules: setattr(sys.modules[q],'S',kit.S)
    f=getattr(m,'F',(.8,.8))[0 if v=='phone' else 1]; view(name,v,f if f>2 else f*1.7); return m.build(V.ph) or {}
class outside:
    """what lies beyond the window: built level, then turned about the eye so its horizon crosses the picture at v (the bar's camera looks down; the sea must not follow)"""
    def __init__(o,v): o.v=v
    def __enter__(o): o.old=set(bpy.data.objects); return o
    @staticmethod
    def turn(v): return math.asin(V.f.z)+math.atan((.5-v)*V.H*V.k)
    def __exit__(o,*a):
        bpy.context.view_layer.update(); T=Matrix.Translation(V.o)@Matrix.Rotation(o.turn(o.v),4,V.r)@Matrix.Translation(-V.o)
        for q in bpy.data.objects:
            if q not in o.old and q.parent is None: q.matrix_world=T@q.matrix_world
def skyat(id,v,rot=0,strength=1.,seen=None,res='4k'):
    W=ph.sky(id,0,strength,res,seen); mp=next(n for n in W.node_tree.nodes if n.type=='MAPPING'); R=(Matrix.Rotation(outside.turn(v),4,V.r)@Matrix.Rotation(rot,4,'Z')).inverted().to_euler(); mp.inputs['Rotation'].default_value=R; return W
def imgmat(path,uv=True,rough=.8,bump=0,name='img',**kw):
    m=M(name); im=m.n('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.abspath(path),check_existing=True); tc=m.n('ShaderNodeTexCoord'); m.t.links.new(tc.outputs['UV'],im.inputs[0]); d=dict(col=im.outputs[0],rough=rough,**kw)
    if bump: bw=m.n('ShaderNodeRGBToBW',i={0:im.outputs[0]}); d['nor']=m.bump(bw.outputs[0],bump,.02)
    m.p(**d); return m,im
def main():
    name,v=sys.argv[1],sys.argv[2]; q=float(sys.argv[3]); sm=int(sys.argv[4]); ex=build(name,v); S=bpy.context.scene; w,h=SIZE[v]; w1,h1=int(w*q),int(h*q)
    S.render.resolution_x=w1; S.render.resolution_y=h1; pts={}
    for y in (-1,-.5,0,.6,1.2,1.8):
        a=wv(S,V.cam,Vector((0,y,0))); b=wv(S,V.cam,Vector((1,y,0))); t=wv(S,V.cam,Vector((0,y,1))); pts[str(y)]=[round(a.x,4),round(1-a.y,4),round(b.x-a.x,4),round(t.y-a.y,4)]
    json.dump(pts,open(f'pn/{name}-{v}.json','w'))
    out=f'pn/{name}-{v}{"" if q==1 else "-q"}.png'; kit.render(out,w,h,sm,quick=q,light=True,**ex)
    kit.depth(f'pn/{name}-{v}-depth.png',w//4,h//4)
if __name__=='__main__':
    import room; room.main()
