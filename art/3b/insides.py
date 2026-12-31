"""Every vessel's inner and outer profile for clear.py: ../bv/bin/python insides.py → insides.json (after a vessel changes)"""
import sys,json; sys.path.insert(0,'.'); sys.argv=['x']
import drink
from kit import spline
o={}; O={}
for k,v in drink.SH.items():
    try: g=v if isinstance(v,dict) else getattr(drink.G,v) if isinstance(v,str) else v; o[k]=[[round(a,4),round(b,4)] for a,b in spline(g['i'],6)]; O[k]=[[round(a,4),round(b,4)] for a,b in spline(g['o'],6)]
    except Exception as e: print(k,repr(e),str(v)[:200])
json.dump(dict(i=o,o=O,clear=sorted(drink.CLEAR)),open('insides.json','w')); print(len(o),[k for k in o])
