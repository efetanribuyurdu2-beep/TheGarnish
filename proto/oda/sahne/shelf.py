# one shelf board per room, in that room's own counter material
import sys, importlib, kit
from kit import *
for name in sys.argv[1:]:
    m=importlib.import_module('s_'+name); kit.reset(3); m.build('desk'); S=bpy.context.scene
    o=next(o for o in S.objects if o.name in('bar','top','table','runner','hinoki','counter','desk','bench') or o.name.startswith(('bar','top','tab'))); mt=o.data.materials[0]; mt.use_fake_user=True; print('MAT',name,o.name,mt.name)
    for q in list(S.objects): bpy.data.objects.remove(q)
    box('b',(9,1.3,.17),(0,0,-.085),mt,.02); 
    if name in('maison','jazz','anatolia','riviera'): box('in',(9.1,.012,.03),(0,-.655,-.085),brass('br','#d8ab5c' if name!='anatolia' else '#c8703c',.2),.004)
    if name=='cosmos': box('in',(9.1,.012,.035),(0,-.655,-.15),emit('ln','#8f9cff',2.2))
    world('#3a3028' if name not in('cosmos','boreal') else '#26304a',.9 if name!='sakura' else 1.6)
    area((-2,-3,3),(0,0,0),2,130,'#ffe6c8',1); area((2.5,-2,4),(1,0,0),1,90,'#ffe0bd')
    cam=camera((0,-12,3.0),(0,0,-.03),100,8); cam.data.dof.use_dof=False; cam.data.lens=36*12.1/8
    S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; kit.render(f'lv/shelf-{name}.png',1280,96,64,quick=1,light=True)
