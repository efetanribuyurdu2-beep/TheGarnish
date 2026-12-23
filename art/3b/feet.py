from bottles import P; from drink import SH; import json
b=lambda o:round(max(p[0] for p in o if p[1]<=o[0][1]+.09),3)
f={k:b(v['o']) if v else .37 for k,v in SH.items()}; g={k:b(v[0]) for k,v in P.items()}; json.dump(dict(d=f,b=g),open('feet.json','w')); print(f,g)
