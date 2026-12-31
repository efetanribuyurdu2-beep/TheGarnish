# every ingredient of the cellar as an object on the shelf: thirteen shapes, the house label, no brands
import sys, json, os, time
from drink import *
import drink, kit
from bpy_extras.object_utils import world_to_camera_view as wv
from PIL import Image, ImageDraw, ImageFont
IN={i['id']:i for i in json.load(open('ings.json'))}
CAT=dict(spirit='damıtık',liqueur='likör',wine='şarap',bitters='bitter',citrus='taze',syrup='şurup',mixer='tamamlayıcı',other='tezgâh')
EN=os.environ.get('LG')=='en' # LG=en: the same bottles with English labels, into bt-en/
OUT='bt-en' if EN else 'bt'
if EN: CAT=dict(spirit='spirit',liqueur='liqueur',wine='wine',bitters='bitters',citrus='fresh',syrup='syrup',mixer='mixer',other='the bar'); [i.update(n=i['e']) for i in IN.values()]
def F_(f,s): return ImageFont.truetype(f'fonts/{f}.ttf',s)
def label(i,dark):
    """name first, large enough to read on a phone; the logo's martini line above it"""
    W,H=1024,1024; bg=(30,24,20) if dark else (238,226,203); ink=(233,205,150) if dark else (44,28,18); im=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(im); acc=tuple(int(c*255) for c in s2(i['col'])) 
    d.rectangle((0,0,W,26),fill=ink); d.rectangle((0,H-26,W,H),fill=ink); 
    for k in(46,58): d.line((0,k,W,k),fill=ink,width=3); d.line((0,H-k,W,H-k),fill=ink,width=3)
    cx=W//2; d.line((cx-70,130,cx+70,130),fill=ink,width=6); d.line((cx-70,130,cx,205),fill=ink,width=6); d.line((cx+70,130,cx,205),fill=ink,width=6); d.line((cx,205,cx,270),fill=ink,width=6); d.line((cx-40,270,cx+40,270),fill=ink,width=6); d.ellipse((cx+2,140,cx+30,168),outline=ink,width=5)
    words=i['n'].replace('(','').replace(')','').split(); words=[w for w in words]; best=None
    for s in range(230,70,-6):
        f=F_('cg',s); L=[]; 
        for w in words:
            if L and d.textlength(L[-1]+' '+w,font=f)<=780: L[-1]+=' '+w
            else: L.append(w)
        if all(d.textlength(l,font=f)<=800 for l in L) and len(L)*s*.92<=500: best=(s,f,L); break
    s,f,L=best or (76,F_('cg',76),[i['n']]); y=590-len(L)*s*.92/2
    for l in L: d.text((cx,y+s*.46),l,font=f,fill=ink,anchor='mm',stroke_width=2,stroke_fill=ink); y+=s*.92
    f=F_('fg',46); pc=lambda v:f'  {v}%' if EN else f'  %{v}'; t=(('cider' if EN else 'elma şarabı') if i['id']=='cider' else ('beer' if EN else 'bira') if i['sh']=='beer' else CAT[i['cat']])+(pc(round(i['abv']*100)) if i['abv']>.004 else (pc(0) if i['z'] else '')); d.text((cx,905),t,font=f,fill=ink,anchor='mm')
    p=f'lab/{i["id"]}{"-en" if EN else ""}.png'; im.save(p); return p
def labmat(path,cx,w,h,z0):
    """projected from the front, wrapped by angle: x of the picture = angle"""
    m=M('lab'); s=m.sep(m.co()); an=m.math('ARCTAN2',s[0],m.math('MULTIPLY',s[1],-1)); u=m.math('ADD',m.math('DIVIDE',an,w),.5); v=m.math('DIVIDE',m.math('SUBTRACT',s[2],z0),h)
    im=m.n('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.abspath(path)); im.extension='EXTEND'; m.t.links.new(m.comb(u,v,0),im.inputs[0]); m.p(col=im.outputs[0],rough=.62,nor=m.bump(m.noise(m.co(),60,4),.08,.004)); return m.m
# outer profile, label band (z0,z1), liquid level, cap kind
P=dict(
 tall=([(0,.02),(.29,.02),(.355,0),(.372,.06),(.372,1.75),(.35,1.95),(.2,2.18),(.13,2.32),(.125,2.72),(.15,2.74),(.15,2.84)],(.35,1.45),1.86,'cork'),
 squat=([(0,.02),(.4,.02),(.47,0),(.49,.07),(.49,1.15),(.44,1.38),(.22,1.6),(.15,1.72),(.145,1.98),(.175,2.0),(.175,2.1)],(.25,1.05),1.26,'cork'),
 round=([(0,.02),(.3,.02),(.38,0),(.46,.1),(.56,.5),(.52,.95),(.3,1.32),(.15,1.55),(.14,2.05),(.17,2.07),(.17,2.17)],(.28,.92),1.15,'gold'),
 square=([(0,.02),(.33,.02),(.40,0),(.415,.05),(.415,1.55),(.38,1.7),(.2,1.86),(.145,1.96),(.14,2.25),(.17,2.27),(.17,2.36)],(.3,1.3),1.58,'black'),
 tapered=([(0,.02),(.24,.02),(.28,0),(.295,.05),(.37,.9),(.42,1.5),(.38,1.75),(.2,1.95),(.14,2.08),(.135,2.45),(.165,2.47),(.165,2.57)],(.4,1.4),1.6,'cork'),
 wine=([(0,.02),(.3,.02),(.36,0),(.375,.06),(.375,1.85),(.32,2.12),(.17,2.35),(.14,2.5),(.135,2.95),(.155,2.97),(.155,3.05)],(.4,1.35),2.0,'foil'),
 sparkling=([(0,.02),(.33,.02),(.42,0),(.44,.08),(.44,1.45),(.38,1.85),(.22,2.25),(.16,2.45),(.15,2.85),(.18,2.87),(.18,2.98)],(.35,1.2),1.7,'champ'),
 decanter=([(0,.02),(.42,.02),(.5,0),(.52,.08),(.5,.8),(.4,1.2),(.2,1.42),(.15,1.52),(.145,1.75),(.2,1.8),(.21,1.86)],(.22,.86),1.1,'stopper'),
 carafe=([(0,.02),(.3,.02),(.38,0),(.44,.08),(.46,.45),(.36,.95),(.22,1.25),(.2,1.45),(.27,1.72)],(.2,.72),1.12,'none'),
 syrup=([(0,.02),(.24,.02),(.3,0),(.315,.05),(.315,1.05),(.27,1.22),(.14,1.36),(.11,1.45),(.11,1.62),(.135,1.64),(.135,1.72)],(.22,.92),1.1,'swing'),
 soda=([(0,.02),(.22,.02),(.27,0),(.285,.05),(.285,.95),(.22,1.25),(.12,1.5),(.105,1.65),(.105,1.8),(.125,1.81),(.125,1.87)],(.25,.9),1.35,'crown'),
 beer=([(0,.02),(.25,.02),(.305,0),(.32,.05),(.32,1.25),(.285,1.48),(.165,1.82),(.125,2.05),(.118,2.38),(.138,2.4),(.138,2.48)],(.3,1.12),1.7,'crown'),
 jar=([(0,.02),(.34,.02),(.4,0),(.42,.05),(.42,.72),(.4,.84),(.36,.88),(.36,.98)],(.16,.68),.8,'lid'),
 bitters=([(0,.02),(.18,.02),(.22,0),(.235,.04),(.235,.78),(.2,.9),(.1,1.0),(.085,1.06),(.085,1.2),(.1,1.21),(.1,1.26)],(.14,.74),.84,'drop'))
JUICE={'lemon','lime','yuzu','grapefruit','orange','pineapple','pineapple-fresh','tomato','watermelon','peach-puree','mango','passion-juice','guava','lychee','coconut-water','mandarin','blood-orange','cucumber','lemonade','sea-buckthorn','bergamot','orgeat','ginger-beer'}
def cloudy(c,k):
    """a juice, cream or coconut milk: its own body, lit from the front and a little from inside, not a window"""
    v=s2(c); c='#%02x%02x%02x'%tuple(int(255*max(0,max(v)+(x-max(v))*k)) for x in v); m=M('milk'); m.p(col=c,rough=.16,sss=.9,sssr=(1,.8,.6),ssss=.14,coat=.5,coatr=.03,em=c,ems=.44); return m.m
def seen(c,L,op,milky):
    """a coloured spirit, liqueur or syrup in its bottle: whisky amber, beer gold, honey honey. With a drink's own glow they
    washed out to peach, so they glow little (an amber not at all) and an amber takes more of the light the yellower it is"""
    if milky: return drinkmat(c,L,op,milky,0)
    r,g,b=s2(c); amber=r>=g>b and .45<g/max(r,.01)<.85; k=min(2.5,1+3*(g/r-.35)) if amber else 1.3 if g>r*.85 or b>r else 1; was=drink.GLOW; drink.GLOW=0 if amber else was*.4
    try: return drinkmat(c,L/k,op,milky,0)
    finally: drink.GLOW=was
CLOUDY=('lychee','coconut-water','lemonade','orgeat','ginger-beer')
def build_b(i):
    clr=solid_=False; pale=None
    o0,(l0,l1),lv,cap=P[i['sh']]; env(.6); sh=i['sh']; mod=None; k=5.0
    if sh=='square': mod=lambda r,z,a:r*(1/(abs(cos(a))**k+abs(sin(a))**k)**(1/k)) if r>.2 and z<1.75 else r
    if sh=='decanter': mod=lambda r,z,a:r*(1-.045*abs(sin(a*7))) if .02<z<1.3 and r>.2 else r
    if sh=='carafe': mod=lambda r,z,a:r*(1+(.22*max(0,cos(a))**14 if z>1.6 else .22*max(0,cos(a))**14*max(0,(z-1.35)/.25) if z>1.35 else 0))
    o=spline(o0,7); inn=[(max(0,a-.035) if a>0 else 0,max(b,.1)) for a,b in reversed(o)]; H=o[-1][1]; dark_=sum(s2(i['col']))<1.1 and i['t']>1
    tint=i.get('gl'); cl=min(1,i['t']); gm=glass('g',tint,1.6 if i['t']<.5 else .7) if tint and sh not in('carafe','jar') else glass('g',ior=1.5)
    if i['cat']=='wine' and sh in('wine','sparkling') and not tint: gm=glass('g','#3f5a2a',2.6)
    if sh=='bitters': gm=glass('g','#7a3c10',2.2)
    lathe('g',o+inn,gm,128,mod=mod)
    zs=[(r,z) for r,z in sorted(inn,key=lambda p:p[1])]; solid=i['id'] in('mint','basil','matcha')
    c=i['col']; milky=i['id'] in('cream','coconut','coconut-milk','egg-white','ayran','baileys','aquafaba','condensed-milk') or (sh=='jar')
    if i['id'] in('mint','basil'):
        mt=leafmat('m','#2a6b25','#67ad42','#bfe07a',.5,8,.25); rnd=random.Random(3)
        for q in range(9): a=q*2.4; mint((.14*cos(a),.14*sin(a),.3+.05*(q%3)),(.35*cos(a),.35*sin(a),1),1.0+.1*(q%3),q,mt)
        pour(inn[::-1][::-1],.35,liquid('w','#dff0e8',.3),men=.01)
    elif i['id']=='matcha': pour(inn,.6,plain('mc',c,.95),men=.0)
    else:
        L=2*inner_r(sorted(inn,key=lambda p:p[1]),lv*.5)*.9; q=dict(max=0); cc=c
        v3=s2(c); solid_=milky and i['id']!='baileys' or i['id'] in JUICE; clr=not solid_ and not milky and (i['t']<=.4 or i['id'] in('rose','rose-wine','sparkling-rose','lillet-rose')) and max(v3)>.85 and i['cat']!='citrus' and i['id'] not in CLOUDY; pale='#%02x%02x%02x'%tuple(int(255*max(0,max(v3)+(x-max(v3))*1.75)) for x in v3) if clr and max(v3)-min(v3)>.09 else None
        ob=pour(inn,lv,cloudy({'egg-white':'#f6e9c8','aquafaba':'#efe0b4','condensed-milk':'#f7e6bf'}.get(i['id'],'#fdf1dc' if milky and sum(v3)>2.75 else c),1.0 if milky else 1.2 if i['id'] in('ginger-beer','orgeat','lychee','coconut-water') else 1.7 if max(v3)-min(v3)<.45 else 1.15) if solid_ else liquid('w',pale or c,.9 if pale else .7) if clr else seen(cc,L/max(.12,min(1.6,i['t'])) if not milky else L,milky or i['t']>1.9 and max(s2(c))>.9,milky),men=.015)
        if mod and sh!='carafe':
            for v in ob.data.vertices: r=sqrt(v.co.x**2+v.co.y**2); a=math.atan2(v.co.y,v.co.x); f=mod(r+.035,v.co.z,a)/(r+.035) if r>.2 else 1; v.co.x*=f; v.co.y*=f
    # label
    R=max(r for r,z in o if l0<=z<=l1); ang=min(2.6,(l1-l0)/R*(.92 if sh!='tall' else 1.05)); ang=1.45 if sh=='square' else ang; dk=i['cat'] in('liqueur','bitters'); lm=labmat(label(i,dk),0,ang,l1-l0,l0)
    prof=[(r,z) for r,z in o if l0<z<l1]; f=lambda z:inner_r(o,z)
    n=24; V=[];F=[]; na=60
    for j in range(n+1):
        z=l0+(l1-l0)*j/n; r=f(z)
        for t in range(na+1):
            a=-pi/2+ang*(t/na-.5); rr=(mod(r,z,a) if mod else r)+.006; V.append((rr*cos(a),rr*sin(a),z))
    F=[(j*(na+1)+t,j*(na+1)+t+1,(j+1)*(na+1)+t+1,(j+1)*(na+1)+t) for j in range(n) for t in range(na)]; obj('label',V,F,lm)
    b=brass('bb','#d9ab58',.18,False,.15); ck=plain('cork','#b98a58',.9); bl=plain('bk','#0d0b0a',.3,coat=.5,coatr=.1); r=o[-1][0]
    if cap=='cork': lathe('c',spline([(0,H-.1),(r*.72,H-.1),(r*.78,H+.02,1),(r*1.25,H+.02,1),(r*1.28,H+.24,1),(0,H+.26)],4),wood('cw','#2a160c','#5d3820',3,.35,'z',.4),48); lathe('c2',[(r*.72,H-.1),(r*.8,H+.02),(0,H+.02)],ck,48)
    elif cap=='gold': lathe('c',spline([(0,H-.02),(r*1.1,H-.02,1),(r*1.15,H+.1),(r*.75,H+.2),(r*1.0,H+.34),(r*.7,H+.5),(0,H+.54)],6),b,60)
    elif cap=='black': lathe('c',spline([(0,H-.3),(r*1.12,H-.3,1),(r*1.12,H+.16,1),(r*1.02,H+.2),(0,H+.2)],4),bl,60)
    elif cap=='foil': lathe('c',[(r*1.03,H-.62),(r*1.05,H-.1),(r*1.12,H-.08),(r*1.12,H),(r*1.0,H+.01),(0,H+.01)],plain('fo','#4d1020' if sum(s2(c))<1.6 else '#27402a',.35,metal=.6),60)
    elif cap=='champ':
        gf=M('gf'); gf.p(col='#d8b062',metal=1,rough=.3,nor=gf.bump(gf.noise(gf.co(),16,5),.5,.02)); lathe('c',spline([(.275,1.98),(.17,2.35),(.16,2.6),(.2,2.92),(.21,3.08),(.17,3.2),(0,3.24)],8),gf.m,72)
    elif cap=='stopper': cr=glass('st',ior=1.55); ball((0,0,H+.24),.2,cr,2); lathe('sn',[(0,H-.12),(r*.6,H-.12),(r*.66,H+.06),(0,H+.06)],cr,40)
    elif cap=='swing': lathe('c',spline([(0,H-.02),(r*1.0,H-.02,1),(r*1.05,H+.06),(r*.6,H+.14),(0,H+.15)],5),plain('pc','#ece5d6',.2,coat=1),48); w=plain('wr','#b9b3a6',.25,metal=1); tube('w',[(-r*1.15,0,H-.22),(-r*1.3,0,H-.02),(-r*.4,0,H+.13),(r*.4,0,H+.13),(r*1.3,0,H-.02),(r*1.15,0,H-.22)],.012,w)
    elif cap=='crown': lathe('c',spline([(0,H+.035),(r*.8,H+.035),(r*1.08,H-.0),(r*1.22,H-.07,1)],6),b,126,mod=lambda q,z,a:q*(1+(.03*sin(a*21) if z<H else 0)))
    elif cap=='lid' and not i['id'] in('mint','basil'): lathe('c',spline([(0,H+.06),(r*1.0,H+.06),(r*1.12,H+.02),(r*1.13,H-.12,1)],5),b,126,mod=lambda q,z,a:q*(1+(.008*sin(a*60) if z<H+.01 else 0)))
    elif cap=='drop': lathe('c',spline([(0,H-.02),(r*1.15,H-.02,1),(r*1.15,H+.14,1),(r*.7,H+.15),(r*.75,H+.34),(r*.4,H+.44),(0,H+.45)],5),bl,60)
    fr={'lemon':'lemon','yuzu':'lemon','orange':'orange','orange-juice':'orange','grapefruit':'grapefruit','bergamot':'lemon'}.get(i['id'])
    if fr: citrus(fr,(.62,-.28,.27) if fr!='grapefruit' else (.66,-.24,.33),.26 if fr!='grapefruit' else .33,(.2,1.35,.5)); 
    if i['id']=='lime': wheel('lime',.2,.05,(.58,-.32,.2),(pi/2-.15,0,.3))
    s=max(.9,H/1.9); zc=H*.5
    area((2.9*s,2.2*s,2.2*s),(0,0,zc),.5*s,115*s*s,'#ffe0bd',3.2*s); area((-2.7*s,.9*s,2.0*s),(0,0,zc),.3*s,60*s*s,'#fff1e2',3.0*s); area((1.0*s,-4.2*s,3.4*s),(0,0,zc),1.8*s,135*s*s,'#ffe2c2'); spot((-.8,5*s,3.0*s),(0,0,zc),500*s*s,'#ffd2a0',18,.5,.25)
    z1=lv; not clr and not solid_ and card((0,R+.18,z1*.52),R*1.9,z1*1.15,.8,'#fff1dc'); (clr or solid_) and area((2.2*s,-2.8*s,zc),(0,0,zc),.18*s,34*s*s,'#fff4e4',2.7*s); clr and [card((x*R,R+.6,z1*.5),R*w_,z1*1.1,k_,'#fff1dc') for x,w_,k_ in((-1.5,.22,6),(1.5,.13,4.8))]; # a clear spirit shows the room behind it: strips at its sides and one down its front, no card
    pale and card((0,R+.18,z1*.52),R*1.9,z1*1.15,1.25,pale,thru=.38) # a white wine: its own pale gold, half seen through
    fl=plane('floor',5,5,(0,0,-.012),emit('fl','#ffe0bd',.08)); fl.visible_camera=fl.visible_diffuse=fl.visible_glossy=fl.visible_shadow=False
    return H,cap
def shoot_b(i,out,w,sm):
    kit.reset(3); H,cap=build_b(i); S=S_(); top=H+{'cork':.3,'gold':.58,'black':.24,'foil':.05,'champ':.3,'stopper':.5,'swing':.2,'crown':.08,'lid':.1,'drop':.5,'none':.05}[cap]
    if i['id'] in('mint','basil'): top=1.75
    side=1.0 if i['sh']=='carafe' or i['id'] in('mint','basil') else max(r for r,z in P[i['sh']][0])+.05; hw=side; wu=2*hw; z0=-.17; h=top-z0; asp=h/wu; to=(0,0,(z0+top)/2); cam=camera((0,-13,to[2]+3.24),to,100,8); cam.data.dof.use_dof=False
    dd=(cam.location-Vector(to)).length; hp=int(w*h); wp=int(w*wu); cam.data.lens=36*dd/max(wu,h)
    c=S.cycles if S.render.engine=='CYCLES' else None; S.render.engine='CYCLES'; c=S.cycles
    S.render.film_transparent=True; c.film_transparent_glass=True; c.film_transparent_roughness=.1; S.render.image_settings.color_mode='RGBA'
    c.samples=sm; c.use_adaptive_sampling=True; c.adaptive_threshold=.04; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_prefilter='ACCURATE'; c.max_bounces=12; c.transmission_bounces=11; c.glossy_bounces=4; c.diffuse_bounces=2; c.volume_bounces=1; c.caustics_reflective=False; c.sample_clamp_indirect=6; c.blur_glossy=1
    S.render.resolution_x=wp; S.render.resolution_y=hp; S.render.resolution_percentage=100; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.1; S.render.image_settings.file_format='PNG'; S.render.filepath=out+'.tmp.png'
    t=time.time(); bpy.ops.render.render(write_still=True); os.replace(out+'.tmp.png',out); json.dump(dict(w=wp,h=hp,u=w,H=round(top,2),b=wv(S,cam,Vector((0,0,0))).y*hp),open(out[:-4]+'.json','w')); print('BOTTLE',i['id'],round(time.time()-t,1),flush=True)
if __name__=='__main__':
    w=int(sys.argv[1]); sm=int(sys.argv[2]); ids=sys.argv[3:]
    if ids[0].startswith('part='): k,n=ids[0][5:].split('/'); ids=[i for q,i in enumerate(IN) if q%int(n)==int(k)]
    os.makedirs(OUT,exist_ok=True)
    for i in ids:
        o=f'{OUT}/{i}.png' if w>=150 else f'{OUT}/{i}-q.png'
        if w>=150 and os.path.exists(o) and not os.environ.get('AGAIN'): continue
        try: shoot_b(IN[i],o,w,sm)
        except Exception as e: import traceback; print('FAIL',i,repr(e),traceback.format_exc()[-300:],flush=True)
