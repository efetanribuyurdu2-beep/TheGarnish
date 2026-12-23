import sys, importlib, kit
name,view=sys.argv[1],sys.argv[2]; quick=float(sys.argv[3]) if len(sys.argv)>3 else 1; samples=int(sys.argv[4]) if len(sys.argv)>4 else 160
m=importlib.import_module('s_'+name); kit.reset(m.SEED if hasattr(m,'SEED') else 3); ex=m.build(view) or {}
w,h=(960,2080) if view=='phone' else (1760,1100)
q='' if quick==1 else '-q'
kit.render(f'out/{name}-{view}{q}.png',w,h,samples,quick=quick,**ex)
if not q: kit.depth(f'out/{name}-{view}-depth.png',w/2,h/2)
