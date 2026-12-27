# a work folder for new pictures from the ones the site already has, so that pack.py and site.py touch only what is drawn anew
# python3 seed.py <repository> (run in the work folder, after copying art/3b/* into it)
import json, os, sys, glob, shutil
G=sys.argv[1]; P=G+'/public/3b/1/'; R='../room/'
for d in('dr','bt','bt0','pl','lv','lv0','out','tst'): os.makedirs(d,exist_ok=True)
for a,b in(('d','d'),('t','t'),('b','b'),('l','l')):
    os.makedirs(R+b,exist_ok=True)
    for f in glob.glob(P+a+'/*.webp'): shutil.copy2(f,R+b+'/')
os.makedirs(R+'s',exist_ok=True)
for f in glob.glob(P+'s/*.webp'): shutil.copy2(f,R+'l/shelf-'+os.path.basename(f))
for f in glob.glob(P+'r/*.webp'):
    w,k=os.path.basename(f)[:-5].split('-',1); shutil.copy2(f,R+f"s/{w}-{k if k=='t' else 'b'+k}.webp")
s=json.load(open(G+'/src/data/scene3d.json')); json.dump(dict(d=s['d'],b=s['b'],pl=s['pl']),open('pack.json','w'))
shutil.copy2(G+'/src/data/glass3d.json','lv0/meta.json'); shutil.copy2(G+'/src/data/glass3d.json','lv/meta.json'); json.dump({},open('page.json','w'))
