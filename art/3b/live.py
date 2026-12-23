# the pieces of the live bar: every vessel empty, every vessel full of plain light, each ice and each garnish alone
import sys, json, os, time
from drink import *
import kit, fz
from bpy_extras.object_utils import world_to_camera_view as wv
PX=320; X0,X1,Z0,Z1=-1.0,1.0,-.14,2.76
def view(sm,scale=1,win=None):
    S=S_(); x0,x1,z0,z1=win or (X0,X1,Z0,Z1); to=((x0+x1)/2,0,(z0+z1)/2); cam=camera((to[0],-14,to[2]+3.49),to,100,8); cam.data.dof.use_dof=False; dd=(cam.location-Vector(to)).length; w,h=x1-x0,z1-z0; cam.data.lens=36*dd/max(w,h)
    S.render.engine='CYCLES'; c=S.cycles; S.render.film_transparent=True; c.film_transparent_glass=True; c.film_transparent_roughness=.1; S.render.image_settings.color_mode='RGBA'; c.samples=sm; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_prefilter='ACCURATE'; c.max_bounces=14; c.transmission_bounces=12; c.glossy_bounces=4; c.diffuse_bounces=2; c.volume_bounces=1; c.caustics_reflective=False; c.sample_clamp_indirect=6; c.blur_glossy=1
    S.render.resolution_x=int(w*PX*scale); S.render.resolution_y=int(h*PX*scale); S.render.resolution_percentage=100; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.12; S.render.image_settings.file_format='PNG'
    bpy.context.view_layer.update(); return S,cam
def go(S,out): S.render.filepath=out; t=time.time(); bpy.ops.render.render(write_still=True); print('LIVE',out,round(time.time()-t,1),flush=True)
def pt(S,cam,x,y,z): p=wv(S,cam,Vector((x,y,z))); return [p.x,1-p.y]
q=float(sys.argv[1]); sm=int(sys.argv[2]); what=sys.argv[3:]; meta=json.load(open('lv/meta.json')) if os.path.exists('lv/meta.json') else dict(v={},g={},i={})
base=dict(id='x',w='all',ice='none',g='none',m='shake',col='#f7f3ea',op=False,foam=False,fiz=False,hot=False,cream=False,ly=None)
for sh in SH:
    if what and 'v' not in what and sh not in what: continue
    d=dict(base,gl=sh)
    for part in('shell','fill'):
        if part=='fill' and sh not in CLEAR: continue
        kit.reset(3); build(d,part,'#f7f3ea'); S,cam=view(sm,q); f=f'lv/{sh}-{part}.png'; os.path.exists(f) or go(S,f)
    g=SH[sh]
    if g:
        I=spline(g['i'],8); zb=I[-1][1]; H=g['o'][-1][1]; lv_=min(H-.05,g['level']+.03); vol=0; pr=[]; n=40
        for k in range(n+1):
            z=zb+(H-zb)*k/n; r=max(.004,inner_r(I,z)); 
            if k: vol+=pi*r*r*(H-zb)/n
            c=pt(S,cam,0,0,z); e=pt(S,cam,r,0,z); b=pt(S,cam,0,-r,z); pr.append([round(c[1],4),round(e[0]-c[0],4),round(b[1]-c[1],4),round(vol*1000)])
        meta['v'][sh]=dict(p=pr,lv=round((lv_-zb)/(H-zb),3),R=round(g['i'][0][0],3),H=round(H,3),rim=pt(S,cam,0,0,H),clear=sh in CLEAR)
    else:
        pr=[]; 
        for k in range(41): z=.06+.56*k/40; c=pt(S,cam,0,0,z); e=pt(S,cam,.37,0,z); b=pt(S,cam,0,-.37,z); pr.append([round(c[1],4),round(e[0]-c[0],4),round(b[1]-c[1],4),round(.74*.74*(z-.06)*1000)])
        meta['v'][sh]=dict(p=pr,lv=.86,R=.37,H=.62,rim=pt(S,cam,0,0,.62),clear=False,sq=1)
    meta['foot']=pt(S,cam,0,0,0); json.dump(meta,open('lv/meta.json','w'))
GW=(-.95,1.05,-.62,1.12)
GI=[(.42,0),(.42,-1.3)]; GO=[(.47,-1.3),(.47,0)]
def lamps(k=1):
    env(1.1*k); area((2.9,2.4,2.2),(0,0,0),.7,130*k,'#ffe6cc',3); area((-2.6,-1.2,2.1),(0,0,0),.5,60*k,'#fff3e6',2); area((1.2,-3.4,3.6),(0,0,0),1.6,95*k,'#ffe6cc'); spot((-.8,4,3),(0,0,.1),320*k,'#ffd9ae',24,.5,.25)
if not what or 'g' in what or 'gonly' in what:
    for k in ['lemon-twist','orange-twist','grapefruit-twist','olive','cherry','lime-wheel','lemon-wheel','orange-slice','mint','coffee-beans','pineapple-leaf','pomegranate','sumac','pistachio','rose-petal','evil-eye','star-anise','cherry-blossom','shiso','nutmeg','spruce','lingonberry','rosemary','basil','grapes','blackberry','salt-rim','sugar-rim','edible-glitter']:
        f=f'lv/g-{k}.png'
        if os.path.exists(f): continue
        kit.reset(3); rnd=random.Random(5); fl=k in('cherry','coffee-beans','pomegranate','sumac','pistachio','rose-petal','star-anise','cherry-blossom','nutmeg','lingonberry')
        if k=='edible-glitter':
            gm=M('glit').p(col='#f1ecff',metal=1,rough=.12,em='#e8dcff',ems=.9).m; V=[];F=[]
            for q_ in range(120):
                a=rnd.uniform(0,6.28); r=.3*sqrt(rnd.random()); p=Vector((r*cos(a),r*sin(a)*.6,rnd.uniform(-.34,.0))); s_=rnd.uniform(.006,.014); u=Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized(); w=u.cross(Vector((.3,.5,.8))).normalized(); b0=len(V); V+=[p+u*s_,p+w*s_,p-u*s_,p-w*s_]; F.append((b0,b0+1,b0+2,b0+3))
            obj('glit',V,F,gm,False)
        elif k.endswith('twist'): garnish(k,.44,.42,.22,.1,0,rnd,False,[(.42,.22),(.42,-1.3)],[(.47,-1.3),(.47,.22)],False)
        else: garnish(k,.44,.42,0,0 if fl else -.1,.001 if fl else 0,rnd,False,GI,GO,False)
        lamps(); S,cam=view(sm,q,GW); go(S,f); meta['g'][k]=dict(o=pt(S,cam,0,0,.22 if k.endswith('twist') else 0)); json.dump(meta,open('lv/meta.json','w'))
IW=(-.5,.5,-.5,.62)
if not what or 'i' in what:
    for k in('cube','sphere','collins','crushed'):
        f=f'lv/i-{k}.png'
        if os.path.exists(f): continue
        kit.reset(3); rnd=random.Random(5); mt=fz.dry_mat(); ck=fz.crack_mat(); obs=[]
        if k=='cube': z=(.44,.42,.40); o=fz.lump('icetop',z,11); o.rotation_euler=(.14,-.12,.55); o['s']=z; obs=[o]
        elif k=='sphere': o=fz.lump('icetop',(.66,.66,.66),12,2.05,0,.022,17,0); o['s']=(.5,.5,.5); obs=[o]
        elif k=='collins': o=fz.lump('icetop',(.36,.35,.92),13,9,.02,.03,17,2); o['s']=(.36,.35,.8); o.rotation_euler=(.02,.03,.55); obs=[o]
        else:
            for w in range(150):
                a=rnd.uniform(0,6.28); r=.42*sqrt(rnd.random()); z=rnd.uniform(-.34,.30*(1-(r/.42)**2*.8)); o=fz.pebble('icetop',rnd.uniform(.075,.12),w); o.location=(r*cos(a),r*sin(a),z); o.rotation_euler=(rnd.uniform(0,3),rnd.uniform(0,3),0); obs.append(o)
        for n,o in enumerate(obs): 
            o.data.materials.append(mt); fz.crease(o.data,.9)
            at=o.data.attributes.new('cut','FLOAT','FACE')
        bpy.context.view_layer.update()
        if k!='crushed':
            for n,o in enumerate(obs): fz.heart(o,o['s'],20+n,fz.core_mat(5 if k=='cube' else 2.4),(ck,3))
        lamps(1.15); S,cam=view(sm,q,IW)
        S.cycles.film_transparent_roughness=.3
        if k=='crushed': S.cycles.max_bounces=36; S.cycles.transmission_bounces=36
        go(S,f)
