# The Turkish letters some faces lack (Google's Aref Ruqaa, Zen Antique and Zen Kaku Gothic New have no ş Ş ğ Ğ İ, Kavoon no ğ Ğ):
# each made from the face's own letters: its s with the cedilla of its ç, its g under a breve drawn to its stroke, its I
# under the dot of its i. Only these letters, a few kilobytes a face, under a name of their own (SIL Open Font Licence;
# "Kavoon" and "EURM10" are reserved names). The site puts them before the face in --font-display (world.css) and hands
# them to the share cards (src/lib/card.tsx). Aref Ruqaa's space is a hair (0.146 em, made for Arabic): Anatolia's files carry a
# word's space of their own.
#   pip install fonttools brotli · python turkish.py ../../public/fonts
import re, subprocess, sys, io, math
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools import subset
OUT=sys.argv[1]
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
get=lambda u:subprocess.run(['curl','-sf','-A',UA,u],capture_output=True,check=True).stdout
# family, weight, file, new name, letters, breve: half width, height, stroke in the middle, stroke at the tips, foot over an x-height and a capital
FACES=[('Aref Ruqaa',400,'anatolia-400','Garnish Anatolia','ğĞşŞİ',(112,112,40,17),(528,768)),
       ('Aref Ruqaa',700,'anatolia-700','Garnish Anatolia','ğĞşŞİ',(128,122,58,30),(528,768)),
       ('Zen Antique',400,'sakura','Garnish Sakura','ğĞşŞİ',(128,132,46,16),(548,790)),
       ('Zen Kaku Gothic New',400,'sakura-body-400','Garnish Sakura Body','ğĞşŞİ',(106,112,50,48),(566,782)),
       ('Zen Kaku Gothic New',500,'sakura-body-500','Garnish Sakura Body','ğĞşŞİ',(110,116,62,58),(566,782)),
       ('Kavoon',400,'tiki','Garnish Tiki','ğĞ',(330,330,205,120),(1300,1655))]
SPACE={'Aref Ruqaa':250}
def paths(gs,g):
    r=DecomposingRecordingPen(gs); gs[g].draw(r); out=[]; cur=[]
    for op in r.value:
        cur.append(op)
        if op[0] in('closePath','endPath'): out.append(cur); cur=[]
    return out
def box(c):
    b=BoundsPen(None); play(c,b); return b.bounds
def play(c,pen):
    for op,a in c: getattr(pen,op)(*a)
def moved(c,dx,dy,pen): play(c,TransformPen(pen,(1,0,0,1,dx,dy)))
def breve(pen,x,y,w,h,m,t): # from its foot (x, y): thick below, thin at the tips
    q=Cu2QuPen(pen,1.0,reverse_direction=True); P=lambda a,b:(x+a,y+b); i=w-t
    q.moveTo(P(-w,h)); q.curveTo(P(-w,h*.3),P(-w*.52,0),P(0,0)); q.curveTo(P(w*.52,0),P(w,h*.3),P(w,h)); q.lineTo(P(i,h))
    q.curveTo(P(i,h*.5),P(i*.46,m),P(0,m)); q.curveTo(P(-i*.46,m),P(-i,h*.5),P(-i,h)); q.closePath()
for fam,wt,file,name,want,bv,(lo,hi) in FACES:
    css=get(f'https://fonts.googleapis.com/css2?family={fam.replace(" ","+")}'+(f':wght@{wt}' if wt!=400 else '')).decode()
    f=TTFont(io.BytesIO(get(re.search(r'/\* latin \*/.*?url\((.*?)\)',css,re.S).group(1)))); gs=f.getGlyphSet(); cm=f.getBestCmap(); G={}; adv={}
    C=paths(gs,cm[ord('c')]); C2=paths(gs,cm[ord('ç')]); cb=box(C[0]); ced=min(C2,key=lambda c:box(c)[1]) if len(C2)>1 else None
    dot=max(paths(gs,cm[ord('i')]),key=lambda c:box(c)[1]); db=box(dot); ib=[box(c) for c in paths(gs,cm[ord('ı')])][0]
    for ch in want:
        base=dict(zip('ğĞşŞİ','gGsSI'))[ch]; src=cm[ord(base)]; p=TTGlyphPen(None); parts=paths(gs,src)
        for c in parts: play(c,p)
        b=(min(box(c)[0] for c in parts),0,max(box(c)[2] for c in parts),max(box(c)[3] for c in parts)); mid=(b[0]+b[2])/2
        if ch in 'şŞ':
            kb=box(ced); moved(ced,mid-(cb[0]+cb[2])/2,0,p)
        elif ch=='İ': moved(dot,mid-(db[0]+db[2])/2,b[3]+(db[1]-ib[3])*.95-db[1],p)
        else:
            if ch=='ğ': mid-=(b[2]-b[0])*.045 # the ear of the g leans it to the right
            breve(p,mid,lo if ch=='ğ' else hi,*bv)
        G[ch]=p.glyph(); adv[ch]=(f['hmtx'][src][0],src)
    if fam in SPACE: adv[' ']=(SPACE[fam],cm[32])
    o=subset.Options(); o.layout_features=[]; o.notdef_outline=True; o.name_IDs=['*']; o.hinting=False; o.drop_tables+=['GSUB','GPOS','GDEF']
    s=subset.Subsetter(o); s.populate(glyphs=[a[1] for a in adv.values()]); s.subset(f)
    for ch in want:
        g=adv[ch][1]; f['glyf'][g]=G[ch]; G[ch].recalcBounds(f['glyf']); f['hmtx'][g]=(adv[ch][0],G[ch].xMin)
    if ' ' in adv: f['hmtx'][adv[' '][1]]=(adv[' '][0],0)
    for t in f['cmap'].tables: t.cmap={ord(c):a[1] for c,a in adv.items()}
    f['cmap'].tables=[t for t in f['cmap'].tables if t.isUnicode()]
    for n in f['name'].names:
        if n.nameID in(1,3,4,6,16): n.string=name.replace(' ','') if n.nameID==6 else name
    f.flavor=None; f.save(f'{OUT}/{file}.ttf'); print(file,want)
