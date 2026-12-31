from room import *
F=(3.2,3.0)
def giant():
    """a banded giant: wind-torn belts, one storm"""
    m=M('giant'); c=m.co(); s=m.sep(c); z=s[2]; wob=m.math('MULTIPLY',m.math('SUBTRACT',m.noise(m.co(scale=(1.2,1.2,5)),1.6,9,.62,1.2),.5),.16); y=m.math('ADD',z,wob); fine=m.noise(m.comb(m.math('MULTIPLY',s[0],.35),m.math('MULTIPLY',s[1],.35),m.math('MULTIPLY',y,16)),1.6,6,.6); big=m.noise(m.comb(0,0,m.math('MULTIPLY',y,5.5)),1.3,3,.5)
    f=m.math('ADD',m.math('MULTIPLY',big,.62),m.math('MULTIPLY',fine,.38)); m.p(col=m.ramp(f,[(.28,'#3a2a72'),(.4,'#7a58b0'),(.48,'#c79ad0'),(.55,'#f0d8d0'),(.62,'#c98a9e'),(.74,'#5a4aa0')]),rough=1,spec=.1); return m.m
def rings():
    m=M('ring'); s=m.sep(m.co()); r=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',s[0],s[0]),m.math('MULTIPLY',s[1],s[1]))); n=m.noise(m.comb(m.math('MULTIPLY',r,34),0,0),1,8,.7); g=m.ramp(r,[(.0,0),(.62,0),(.64,.7),(.76,1),(.80,.12),(.83,.9),(.97,.6),(1,0)]) if 0 else None
    q=m.math('DIVIDE',m.math('SUBTRACT',r,1.32),1.0); a=m.math('MULTIPLY',m.ramp(q,[(0,0),(.05,.55),(.38,1),(.44,.08),(.5,.85),(.9,.45),(1,0)]),m.ramp(n,[(.3,.35),(.65,1)])); m.p(col=m.ramp(n,[(.3,'#8a78b8'),(.7,'#f0dcd8')]),rough=1,spec=0)
    t=m.n('ShaderNodeBsdfTransparent'); tr=m.n('ShaderNodeBsdfTranslucent',i={0:'#d8c8e8'}); d=m.n('ShaderNodeMixShader',i={0:.4,1:m.b.outputs[0],2:tr.outputs[0]}); x=m.n('ShaderNodeMixShader',i={0:m.math('MULTIPLY',a,.92),1:t.outputs[0],2:d.outputs[0]}); m.t.links.new(x.outputs[0],m.out.inputs['Surface']); return m.m
def sph(c,r,mat,sq=1,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=192,ring_count=96,radius=1,location=c); o=bpy.context.object; o.scale=(r,r,r*sq); o.rotation_euler=rot; o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth=True
    return o
def build(ph_):
    world('#02030a',.05); rnd=random.Random(8)
    ti=M('ti'); v=ti.co(scale=(.25,30,1)); n=ti.noise(v,4,4,.6); ti.p(col='#8d92a0',metal=1,rough=ti.math('ADD',.2,ti.math('MULTIPLY',n,.16)),nor=ti.bump(n,.06,.004)); ti=ti.m
    pw=M('panel'); c=pw.co(); pw.p(col=pw.mix(pw.noise(c,3,8),'#14161f','#22242f'),rough=pw.math('ADD',.36,pw.math('MULTIPLY',pw.noise(c,2,8,.7),.2)),coat=.25,coatr=.2); pw=pw.m
    # the bar: black glass with the orbits of a small system let into it as light
    dk=M('dk').p(col='#07080e',rough=.09,coat=1,coatr=.03).m; box('bar',(40,9,.5),(0,-1.3,-.25),dk,.06); box('lip',(40,.14,.14),(0,3.2,.02),ti,.03)
    ln=emit('orb','#7d8cff',3.2); lt=emit('orb2','#c9b0ff',5); ox,oy=pick(-1.1,-1.9),4.2
    for r,w in ((2.6,.010),(3.7,.006),(4.9,.012),(6.3,.006),(7.9,.009)):
        V_=[];n=240
        for i in range(n+1): a=2*pi*i/n; V_+=[(ox+(r-w)*cos(a),min(3.1,oy+(r-w)*sin(a)*.92),.002),(ox+(r+w)*cos(a),min(3.1,oy+(r+w)*sin(a)*.92),.002)]
        obj('orbit',V_,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],ln)
        a=-pi/2+rnd.uniform(-.55,.75); lathe('dot',[(0,0),(.05,0),(.05,.004),(0,.004)],lt,24,loc=(ox+r*cos(a),oy+r*.92*sin(a),0))
    # the great window: ribs of titanium, a lit edge
    Y=15; p=at(.5,.5,Y); wd=wide(Y,.3); hh=(at(.5,0,Y)-at(.5,1,Y)).z; zb=at(.5,pick(.585,.60),Y).z; xs=[at(k,.3,Y).x for k in pick((-.02,1.02),(.035,.62,1.2))]
    box('sill',(80,2.4,3),(0,Y-.6,zb-1.5),pw,.12); box('edge',(80,.05,.06),(0,Y-1.84,zb-.10),emit('ed','#8f9cff',7)); box('edge',(80,.05,.03),(0,Y-1.84,zb-1.1),emit('ed2','#ff9ad8',2.2))
    for x in xs:
        for dx,w in ((0,.5),(-.42,.12),(.42,.12)): box('rib',(w,1.2 if dx==0 else .8,60),(x+dx,Y,0),ti if dx else pw,.05)
        for k in range(-3,12): lathe('riv',[(0,0),(.05,.01),(.06,.04),(0,.06)],ti,12,loc=(x,Y-.6,zb+.5+k*1.15)).rotation_euler=(pi/2,0,0)
    if not ph_:
        for k in range(9): box('key',(.34,.05,.16),(xs[0]+1.6+k*.62,Y-1.86,zb-.55),emit(f'k{k}',rnd.choice(['#ffb36a','#7ddcff','#b79cff','#7ddcff']),rnd.uniform(.6,3)),.02)
    # outside
    pc=at(pick(.70,.56),pick(.225,.24),400); R=pick(58,62); ax=(.42,.36,0); gi=sph(pc,R,giant(),.94,ax); 
    n=300; V_=[]
    for i in range(n+1): a=2*pi*i/n; V_+=[(1.32*cos(a),1.32*sin(a),0),(2.32*cos(a),2.32*sin(a),0)]
    ro=obj('rings',V_,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],rings()); ro.matrix_world=Matrix.Translation(pc)@Euler((.26,.36,0)).to_matrix().to_4x4()@Matrix.Scale(R,4)
    l=bpy.data.lights.new('sun','SUN'); l.energy=7; l.color=lin('#fff0e2')[:3]; l.angle=.004; so=link(bpy.data.objects.new('sun',l)); so.location=(0,0,0); so.rotation_euler=(-Vector((-.80,-.30,.52))).to_track_quat('-Z','Y').to_euler()
    e=ph.model('moon_rock_03',(0,0,0),0,1); mo=M('moon'); c=mo.co(); cr=mo.vor(c,.62); cr2=mo.vor(c,1.9); mo.p(col=mo.mix(mo.math('MULTIPLY',mo.noise(c,1.6,9,.65),mo.ramp(cr,[(0,.55),(.24,.75),(.30,1.25),(.40,1)])),'#4a4658','#d6d0d4'),rough=1,spec=0,nor=mo.bump(mo.math('ADD',mo.ramp(cr,[(0,0),(.22,.7),(.3,1),(.42,.8)]),mo.math('MULTIPLY',mo.ramp(cr2,[(0,0),(.2,.7),(.3,1),(.42,.8)]),.4)),1.0,.55)); sph(at(pick(.16,.90),pick(.34,.43),300),pick(5.2,7),mo.m)
    for o in kids(e)+[e]: bpy.data.objects.remove(o)
    V_=[];F_=[]
    for q in range(5200): 
        q_=at(rnd.uniform(-.05,1.05),rnd.uniform(-.05,.62),rnd.uniform(700,900)); r=.10+.55*rnd.random()**18; b=len(V_); V_+=[q_+Vector((-r,0,0)),q_+Vector((0,0,-r)),q_+Vector((r,0,0)),q_+Vector((0,0,r))]; F_.append((b,b+1,b+2,b+3))
    obj('stars',V_,F_,emit('star','#e6eaff',5),smooth=False)
    nb=M('neb'); c=nb.co(rot=(0,0,.5)); n1=nb.noise(c,1.6,10,.62,.9); n2=nb.noise(nb.co(loc=(4,2,0),rot=(0,0,.9)),1.1,9,.6,.7); du=nb.noise(nb.co(loc=(1,7,0)),2.6,10,.68,.6); band=nb.ramp(nb.math('ABSOLUTE',nb.math('SUBTRACT',nb.sep(nb.co(rot=(0,0,.62)))[1],pick(.15,.1))),[(0,1),(.55,.35),(1.1,0)])
    nb.p(col='#000000',rough=1,spec=0,em=nb.mix(nb.ramp(n2,[(.38,0),(.62,1)]),nb.ramp(n1,[(.4,'#1c1a66'),(.6,'#4a3fd0'),(.75,'#8f9cff')]),nb.ramp(n1,[(.4,'#5a1a5e'),(.6,'#d04a9a'),(.75,'#ffb0c0')])),ems=nb.math('MULTIPLY',nb.math('MULTIPLY',nb.ramp(n1,[(.38,0),(.6,.5),(.8,1)]),nb.ramp(du,[(.36,.08),(.56,1)])),nb.math('MULTIPLY',band,.95)))
    c0=at(.5,.3,950); S_=wide(950)*.75; o=plane('nebsky',2.4,2.4,tuple(c0),nb.m,(pi/2,0,0)); o.scale=(S_,S_,S_)
    for o in bpy.data.objects:
        if o.name.split('.')[0] in('stars','nebsky'): o.visible_shadow=False
    # on the bar: an old instrument that still hums, a small orrery of brass
    b=brass('ob','#c9a05a',.2,False,.3); hx,hy=(-1.50,2.7) if ph_ else (-3.35,2.6); hz=0; O_=set(bpy.data.objects)
    lathe('ped',spline([(0,0),(.62,0,1),(.64,.05),(.5,.12),(.14,.2),(.07,.5),(.07,2.0),(0,2.04)],7),b,48,loc=(hx,hy,hz)); sph((hx,hy,2.2),.26,emit('sol','#ffcf8a',14)); point((hx,hy,2.25),45,'#ffc98a',.26).visible_glossy=False
    for r,t,a,s_,col in ((.62,.25,.6,.085,'#d8743a'),(1.0,-.18,2.6,.13,'#4a78d8'),(1.42,.12,-.5,.2,'#c9a0c8')):
        O=[(r*cos(2*pi*i/60),r*sin(2*pi*i/60),r*cos(2*pi*i/60)*t) for i in range(61)]; tube('orr',[(hx+x,hy+y,2.2+z) for x,y,z in O],.014,b,res=4); sph((hx+r*cos(a),hy+r*sin(a),2.2+r*cos(a)*t),s_,M('pl').p(col=col,rough=.35,coat=.6,coatr=.1).m)
    bpy.context.view_layer.update()
    for q in bpy.data.objects:
        if q not in O_: q.matrix_world=Matrix.Translation((hx,hy,0))@Matrix.Scale(pick(.72,.86),4)@Matrix.Translation((-hx,-hy,0))@q.matrix_world
    for a in (area((pick(3,6),12,7),(0,2,0),3,260,'#cdb8ff',2),area((-5,3,5),(-1,2,.4),2,70,'#8fa4ff'),area((0,-4,6),(0,1,0),3,24,'#c8ccff')): a.visible_glossy=False
    return dict(exposure=.1)
