# real things for the rooms: Poly Haven's models, materials and skies (all CC0), fetched once into ../lib/ph
import json, os, subprocess, sys
L=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','lib','ph')
def _get(url,to):
    if os.path.exists(to) and os.path.getsize(to): return to
    os.makedirs(os.path.dirname(to),exist_ok=True); P=f'{to}.{os.getpid()}.part'
    subprocess.run(['curl','-sSfL','-A','garnish-art/1.0','--retry','3','-o',P,url],check=True); os.replace(P,to); return to
def files(id):
    return json.load(open(_get(f'https://api.polyhaven.com/files/{id}',f'{L}/meta/{id}.json')))
def fetch_model(id,res='1k'):
    f=files(id)['gltf']; f=f.get(res) or f[sorted(f)[0]]; g=f['gltf']; d=f'{L}/{id}/{res}'; p=_get(g['url'],f'{d}/{os.path.basename(g["url"])}')
    for k,v in g['include'].items(): _get(v['url'],f'{d}/{k}')
    return p
def fetch_tex(id,res='2k'):
    f=files(id); o={}
    for k,n in (('Diffuse','col'),('diff','col'),('Rough','rough'),('nor_gl','nor'),('Displacement','disp'),('Metal','metal'),('AO','ao')):
        if k in f and n not in o:
            r=f[k].get(res) or f[k][sorted(f[k])[0]]; e=r.get('jpg') or r.get('png'); o[n]=_get(e['url'],f'{L}/tex/{os.path.basename(e["url"])}')
    return o
def fetch_sky(id,res='4k'):
    f=files(id)['hdri']; r=f.get(res) or f[sorted(f)[0]]; e=r.get('hdr') or r['exr']; return _get(e['url'],f'{L}/sky/{os.path.basename(e["url"])}')
def model(id,loc=(0,0,0),rot=0,s=1.,res='1k',tilt=(0,0)):
    """a thing standing at loc (its foot there), s = how big against life (a glass width is 10 cm)"""
    import bpy; from mathutils import Matrix, Vector, Euler
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=fetch_model(id,res)); new=[o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update()
    M=[o for o in new if o.type=='MESH']; P=[o.matrix_world@Vector(c) for o in M for c in o.bound_box]; lo=[min(p[k] for p in P) for k in range(3)]; hi=[max(p[k] for p in P) for k in range(3)]
    e=bpy.data.objects.new('ph_'+id,None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
        o.name='ph_'+id+'.'+o.name
    k=10*s; T=Matrix.Translation(Vector(loc))@Euler((tilt[0],tilt[1],rot)).to_matrix().to_4x4()@Matrix.Scale(k,4)@Matrix.Translation(-Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]))); e.matrix_world=T
    e['size']=[(b-a)*k for a,b in zip(lo,hi)]; e['meshes']=len(M); return e
def tex(id,scale=1.,res='2k',tint=None,rough=1.,bump=1.,gain=1.,rot=(0,0,0),coat=0,coatr=.1,sat=1.,spec=.5,metal=None,box=True,name=None,mix=1.):
    """a photographed material laid on by the object's own place (box projection), scale = glass widths one tile covers"""
    import bpy; f=fetch_tex(id,res); m=bpy.data.materials.new(name or 'ph_'+id); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; b=N['Principled BSDF']
    c=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/scale,)*3; mp.inputs['Rotation'].default_value=rot; K.new(c.outputs['Object'],mp.inputs['Vector'])
    def im(k,cs):
        i=N.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f[k],check_existing=True); i.image.colorspace_settings.name=cs; i.projection='BOX' if box else 'FLAT'; i.projection_blend=.15; K.new(mp.outputs[0],i.inputs[0]); return i.outputs[0]
    col=im('col','sRGB'); h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=gain; K.new(col,h.inputs['Color']); col=h.outputs[0]
    if tint:
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=mix; K.new(col,x.inputs[6]); from kit import lin as _c; x.inputs[7].default_value=_c(tint); col=x.outputs[2]
    K.new(col,b.inputs['Base Color'])
    if 'rough' in f:
        r=N.new('ShaderNodeMath'); r.operation='MULTIPLY'; r.use_clamp=True; r.inputs[1].default_value=rough; K.new(im('rough','Non-Color'),r.inputs[0]); K.new(r.outputs[0],b.inputs['Roughness'])
    if 'nor' in f and bump:
        n=N.new('ShaderNodeNormalMap'); n.inputs['Strength'].default_value=bump; K.new(im('nor','Non-Color'),n.inputs['Color']); K.new(n.outputs[0],b.inputs['Normal'])
    if metal is not None: b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=coatr; b.inputs['Specular IOR Level'].default_value=spec; return m
def sky(id,rot=0,strength=1.,res='4k',seen=None,tint=None):
    """the sky and the land outside; seen = how bright the camera sees it (its light stays `strength`)"""
    import bpy; W=bpy.context.scene.world or bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; N=W.node_tree.nodes; K=W.node_tree.links; N.clear()
    c=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,rot); K.new(c.outputs['Generated'],mp.inputs[0]); e=N.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(fetch_sky(id,res),check_existing=True); K.new(mp.outputs[0],e.inputs[0])
    b=N.new('ShaderNodeBackground'); K.new(e.outputs[0],b.inputs[0]); b.inputs[1].default_value=strength; o=N.new('ShaderNodeOutputWorld')
    if seen is not None:
        p=N.new('ShaderNodeLightPath'); v=N.new('ShaderNodeMix'); v.inputs[2].default_value=strength; v.inputs[3].default_value=seen; K.new(p.outputs['Is Camera Ray'],v.inputs[0]); K.new(v.outputs[0],b.inputs[1])
    K.new(b.outputs[0],o.inputs[0]); return W
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor as T
    def go(a):
        k,i=a.split(':'); r=i.split('@'); 
        try: {'m':fetch_model,'t':fetch_tex,'s':fetch_sky}[k](*r); return 'ok '+a
        except Exception as e: return 'FAIL '+a+' '+str(e)[:120]
    with T(8) as p: print('\n'.join(p.map(go,sys.argv[1:])))
