# the nine rooms without the drink: the ground every page stands on, and where things stand on the bar
import sys, importlib, json, os
import kit
from kit import *
from bpy_extras.object_utils import world_to_camera_view as wv
name,view=sys.argv[1],sys.argv[2]; q=float(sys.argv[3]); sm=int(sys.argv[4])
m=importlib.import_module('s_'+name); kit.reset(getattr(m,'SEED',3)); ex=m.build(view) or {}; S=bpy.context.scene; bpy.context.view_layer.update(); gone=[]
for o in list(S.objects):
    if o.type not in('MESH','CURVE'): continue
    if o.type=='MESH' and len(o.data.vertices)==0: continue
    B=[o.matrix_world@Vector(c) for c in o.bound_box]; lo=[min(b[k] for b in B) for k in range(3)]; hi=[max(b[k] for b in B) for k in range(3)]; c=[(a+b)/2 for a,b in zip(lo,hi)]
    if o.name.split('.')[0] in('pet','sm','an') : 
        if o.parent and o.matrix_world.translation.z>1.2: continue
    lim=1.15 if name=='sakura' else .92
    if o.name.split('.')[0]=='card' or (abs(c[0])<lim and abs(c[1])<lim and lo[2]>-.06 and hi[2]<3 and max(hi[0]-lo[0],hi[1]-lo[1])<(5 if name=='sakura' else 2.4)): gone.append(o.name); bpy.data.objects.remove(o)
print('GONE',len(gone),sorted(set(g.split('.')[0] for g in gone)))
w,h=(760,1640) if view=='phone' else (1600,1000); cam=S.camera; w1,h1=int(w*q),int(h*q); S.render.resolution_x=w1; S.render.resolution_y=h1; S.render.resolution_percentage=100; pts={}
for y in (-1,-.5,0,.6,1.2,1.8): 
    a=wv(S,cam,Vector((0,y,0))); b=wv(S,cam,Vector((1,y,0))); t=wv(S,cam,Vector((0,y,1))); pts[str(y)]=[round(a.x,4),round(1-a.y,4),round((b.x-a.x),4),round((t.y-a.y),4)]
json.dump(pts,open(f'pl/{name}-{view}.json','w'))
kit.render(f'pl/{name}-{view}{"" if q==1 else "-q"}.png',w,h,sm,quick=q,light=True,**ex)
if q==1: kit.depth(f'pl/{name}-{view}-depth.png',w/2,h/2)
