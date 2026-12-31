# one shelf board per room, in that room's own counter material
import sys, kit, room
from kit import *
for name in sys.argv[1:]:
    room.build(name,'desk'); S=bpy.context.scene
    o=next(o for o in S.objects if o.name.split('.')[0] in('bar','top','table','hinoki','counter','bench')); mt=o.data.materials[0]; mt.use_fake_user=True; print('MAT',name,o.name,mt.name)
    for q in list(S.objects): bpy.data.objects.remove(q)
    box('b',(13,1.3,.17),(0,0,-.085),mt,.02); 
    if name in('maison','midnight','bordeaux','jazz','anatolia','riviera'): box('in',(13.1,.012,.03),(0,-.655,-.085),brass('br','#d8ab5c' if name!='anatolia' else '#c8703c',.2),.004)
    if name=='cosmos': box('in',(13.1,.012,.035),(0,-.655,-.15),emit('ln','#8f9cff',2.2))
    world('#cdb8ac' if name=='sakura' else '#3a3028' if name not in('cosmos','boreal') else '#26304a',{'maison':.22,'midnight':.3,'bordeaux':.3,'tiki':2.4,'alchemist':2.0,'jazz':1.5,'sakura':1.5,'cosmos':.4,'boreal':.6}.get(name,.9))
    K={'sakura':2.6,'tiki':4.5,'alchemist':3.6,'jazz':2.2,'anatolia':1.6}.get(name,1); C='#d4e2ff' if name=='sakura' else '#ffe6c8'
    area((-2,-3,3),(0,0,0),2,130*K,C,1); area((2.5,-2,4),(1,0,0),1,90*K,C)
    cam=camera((0,-12,3.0),(0,0,-.03),100,8); cam.data.dof.use_dof=False; cam.data.lens=36*12.1/11.4
    S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; kit.render(f'lv/shelf-{name}.png',1280,96,64,quick=1,light=True)
