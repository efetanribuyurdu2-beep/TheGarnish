# the pieces of the live bar: every vessel empty, every vessel full of plain light, each ice and each garnish alone
import sys, json, os, time
from drink import *
import kit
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
if not what or 'g' in what or 'gonly' in what:
    for k in ['lemon-twist','orange-twist','grapefruit-twist','olive','cherry','lime-wheel','lemon-wheel','orange-slice','mint','coffee-beans','pineapple-leaf','pomegranate','sumac','pistachio','rose-petal','evil-eye','star-anise','cherry-blossom','shiso','nutmeg','spruce','lingonberry','rosemary','basil','grapes','blackberry','salt-rim','sugar-rim']:
        kit.reset(3); env(1.4); rnd=random.Random(5); garnish(k,.44,.42,0,-.02 if k not in('cherry',) else -.12,.001 if k in('cherry','lingonberry') else 0,rnd,False)
        area((2.4,-1.5,2.4),(0,0,0),.8,90,'#ffe6cc',2); area((-2.4,-1.5,2.1),(0,0,0),.6,55,'#fff3e6',2); spot((-.8,4,3),(0,0,.1),260,'#ffd9ae',24,.5,.25)
        S,cam=view(sm,q,GW); f=f'lv/g-{k}.png'; os.path.exists(f) or go(S,f); meta['g'][k]=dict(o=pt(S,cam,0,0,0)); json.dump(meta,open('lv/meta.json','w'))
IW=(-.5,.5,-.5,.62)
if not what or 'i' in what:
    for k in('cube','sphere','collins','crushed'):
        kit.reset(3); env(1.0); rnd=random.Random(5); im=ice_mat(.5 if k!='crushed' else .7)
        if k=='cube': cube_ice((.44,.44,.42),(0,0,0),(.12,-.1,.55),im,.05,.018); 
        elif k=='sphere': ball((0,0,0),.33,im,5)
        elif k=='collins': cube_ice((.36,.36,.98),(0,0,0),(0,0,.5),im,.05,.014)
        else:
            for w in range(170): a=rnd.uniform(0,6.28); r=.42*sqrt(rnd.random()); z=rnd.uniform(-.34,.30*(1-(r/.42)**2*.8)); shard(rnd.uniform(.055,.1),(r*cos(a),r*sin(a),z),im,w)
            merge('sh',.0145,im)
        area((2.2,1.5,2),(0,0,0),.6,110,'#fff0dd',2); area((-2.2,.8,1.8),(0,0,0),.4,70,'#f2f6ff',2); area((.8,-3,2.5),(0,0,0),1.2,50,'#fff4e6'); spot((-.4,4,2),(0,0,0),260,'#fff0da',16,.5,.25)
        S,cam=view(sm,q,IW); f=f'lv/i-{k}.png'; os.path.exists(f) or go(S,f)
