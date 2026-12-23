import sys, importlib, kit
for a in sys.argv[1:]:
    name,view=a.split(':'); m=importlib.import_module('s_'+name); kit.reset(getattr(m,'SEED',3)); m.build(view); w,h=(240,520) if view=='phone' else (440,275)
    s=kit.bpy.context.scene; s.render.engine='CYCLES'; s.render.resolution_percentage=100; kit.depth(f'out/{name}-{view}-dq.png',w,h)
