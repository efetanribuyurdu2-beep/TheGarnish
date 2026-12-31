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
IW=(-.5,.5,-.5,.62); ICES=os.environ.get('ICES','cube,sphere,collins,crushed').split(','); AIR=int(os.environ.get('AIR','3'))
if not what or 'i' in what:
    for k in ICES:
        f=f'lv/i-{k}.png'
        if os.path.exists(f): continue
        kit.reset(3); rnd=random.Random(5); mt=fz.dry_mat(); ck=fz.crack_mat(); obs=[]
        if k=='cube': z=(.44,.42,.40); o=fz.clear('icetop',z,11); o.rotation_euler=(.14,-.12,.55); o['s']=z; obs=[o]
        elif k=='sphere': o=fz.carved('icetop',.33,12); o['s']=(.5,.5,.5); obs=[o]
        elif k=='collins': o=fz.lump('icetop',(.36,.35,.92),13,14,.01,.012,25,1); o['s']=(.36,.35,.8); o.rotation_euler=(.02,.03,.55); obs=[o]
        else:
            for w in range(260):
                a=rnd.uniform(0,6.28); r=.42*sqrt(rnd.random()); z=rnd.uniform(-.34,.30*(1-(r/.42)**2*.8)); o=fz.pebble('icetop',rnd.uniform(.055,.095),w); o.location=(r*cos(a),r*sin(a),z); o.rotation_euler=(rnd.uniform(0,3),rnd.uniform(0,3),0); obs.append(o)
        for n,o in enumerate(obs): 
            o.data.materials.append(mt); fz.crease(o.data,.9)
            at=o.data.attributes.new('cut','FLOAT','FACE')
        bpy.context.view_layer.update()
        if k=='crushed': fz.snow(obs,5,.44)
        else:
            sk=fz.streak_mat(); [(fz.heart(o,o['s'],20+n,None,(ck,1)),fz.air(o,o['s'],AIR,sk)) for n,o in enumerate(obs)]
        lamps(1.15); S,cam=view(sm,q,IW)
        S.cycles.film_transparent_roughness=.3
        if k=='crushed': S.cycles.max_bounces=36; S.cycles.transmission_bounces=36
        go(S,f)
        if k=='sphere': # what its flat strokes bend: the same ball over a bright, uneven ground, kept only as light and shade
            m=M('fl'); e=m.n('ShaderNodeEmission',i={0:'#ffffff',1:m.ramp(m.noise(m.co(),3.4,2,.55),[(.36,.12),(.47,.62),(.56,1),(.66,.36)])}); m.t.links.new(e.outputs[0],m.out.inputs['Surface']); fp=plane('floor',9,9,(0,0,-.6),m.m); fq=plane('floor',9,5,(0,2.2,1.4),m.m,(pi/2,0,0)); fp.visible_camera=fp.visible_diffuse=fp.visible_glossy=fq.visible_camera=fq.visible_diffuse=fq.visible_glossy=False; go(S,f[:-4]+'-pat.png')
            from PIL import Image, ImageFilter, ImageChops; import numpy as np
            A=np.asarray(Image.open(f).convert('RGBA')).astype(float)/255; P=Image.open(f[:-4]+'-pat.png').convert('RGBA'); B=np.asarray(P).astype(float)/255; in_=np.asarray(P.split()[3].filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(3))).astype(float)/255
            Lm=B[...,:3].mean(2); d=(Lm-Lm[B[...,3]>.9].mean())*in_; al=np.clip(np.abs(d)*1.7,0,.72); col=np.where(d[...,None]>0,np.array([1,.97,.92]),np.array([.10,.05,.03])); a0=A[...,3]; oa=a0+al*(1-a0); out=(A[...,:3]*a0[...,None]+col*(al*(1-a0))[...,None])/np.maximum(oa,1e-4)[...,None]
            Image.fromarray((np.dstack([np.clip(out,0,1),oa])*255).astype('uint8'),'RGBA').save(f); os.remove(f[:-4]+'-pat.png')
