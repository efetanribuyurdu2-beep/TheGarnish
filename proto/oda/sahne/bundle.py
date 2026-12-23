# the pictures in a few files instead of nine hundred: pk/<n>.json = {path: base64 webp}; P.K says which file holds which
import json,os,glob,base64,re,hashlib
R='/tmp/claude-0/s/415480846839/scratchpad/room/'; os.makedirs(R+'pk',exist_ok=True)
s=open(R+'data.js').read(); P=json.loads(s[len('window.P='):].rstrip().rstrip(';'))
W='maison anatolia cosmos jazz sakura alchemist tiki boreal riviera'.split(); C=sorted(P['C'],key=lambda c:(W.index(c['w']) if c['w'] in W else 9)); ids=[c['i'] for c in C]; I=[i['i'] if isinstance(i,dict) and 'i' in i else i for i in (P['I'] if isinstance(P['I'],list) else P['I'].keys())]
packs={}
def by(d,l,n):
    l=[f'{d}/{i}' for i in l if os.path.exists(f'{R}{d}/{i}.webp')]
    for k in range(0,len(l),n): packs[f'{d}{k//n}']=l[k:k+n]
by('d',ids,4); by('t',ids,14); by('b',I,4)
L=sorted(os.path.basename(f)[:-5] for f in glob.glob(R+'l/*.webp')); L=[x for x in L if not x.startswith('shelf-')]
v={}
for x in L:
    k=x.rsplit('-',1)[0] if x.endswith(('-shell','-fill')) else 'ice' if x.startswith('i-') else 'g'
    v.setdefault(k,[]).append('l/'+x)
g=v.pop('g'); 
for k in range(0,len(g),12): v[f'g{k//12}']=g[k:k+12]
for k,x in v.items(): packs['l-'+k]=x
keep=set(); ch=[]; K={}
for n,l in packs.items():
    b=json.dumps({x:base64.b64encode(open(f'{R}{x}.webp','rb').read()).decode() for x in l},indent=0); f=f'{R}pk/{n}.json'; keep.add(f)
    if not os.path.exists(f) or open(f).read()!=b: open(f,'w').write(b); ch.append(n)
    for x in l: K[x]=n
for f in glob.glob(R+'pk/*.json'):
    if f not in keep: os.remove(f)
P['K']=K; open(R+'data.js','w').write('window.P='+json.dumps(P,ensure_ascii=False,separators=(',',':'))+';')
print(len(packs),'paket',sum(os.path.getsize(f) for f in keep)//1024,'KB; degisen',len(ch))
