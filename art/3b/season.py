# what a season leaves on every bar: a small glass vase and what is in it. python season.py <width> <samples> ocak sevgililer yilbasi
# → se/<season>.png + .json (pack.py crops them, site.py copies them to p/)
import sys, os

from drink import *
from kit import *
import drink as DR
SH['vase']=dict(o=[(0,.02),(.17,.02),(.2,0),(.225,.02),(.245,.08),(.3,.28),(.285,.48),(.19,.68),(.11,.82),(.092,.95),(.1,1.04),(.135,1.1)],i=[(.122,1.102),(.086,1.03),(.079,.95),(.097,.82),(.176,.675),(.27,.475),(.284,.28),(.22,.14),(.12,.105),(0,.1)],level=.62)
CLEAR.add('vase')
def petal_(name,h,w,r0,openn,curl,mat,a,loc,seed,tilt=0,tip=0):
    """one petal round an axis: v up, u round. r0 the ring it stands on, openn how far it leans out, curl the lip turned back"""
    q=random.Random(seed); k1,k2=q.uniform(-1,1),q.uniform(0,6)
    def fn(u,v):
        x=u*2-1; s=sin(pi*min(1,.10+v*.62))**.62; ang=x*w*s; vv=v*(1-.17*abs(x)**2.6)+tip*(1-abs(x))**3*max(0,v-.8)
        r=r0*(.28+.72*sin(min(1,v*1.5)*pi/2))+openn*h*vv**1.7+curl*h*max(0,(vv-.72)/.28)**2*(1+.5*x*k1)+.012*sin(5*x+k2)*v
        z=h*vv*(1-.28*openn*vv)-curl*h*.42*max(0,(vv-.72)/.28)**2.2
        return (r*cos(ang),r*sin(ang),z)
    o=uvmesh(name,fn,20,22,mat,loc=loc,rot=(tilt,0,a)); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=.0035; return o
def rosemat():
    m=M('rose'); s=m.sep(m.n('ShaderNodeTexCoord').outputs['UV']); n=m.noise(m.comb(m.math('MULTIPLY',s[0],30),m.math('MULTIPLY',s[1],3),0),3,4)
    c=m.mix(n,m.ramp(s[1],[(0,'#2e0108'),(.55,'#6d0412'),(1,'#96081a')]),'#7a0615'); m.p(col=c,rough=.58,sheen=.12,sss=.12,sssr=(1,.08,.08),ssss=.04,nor=m.bump(n,.12,.004))
    tr=m.n('ShaderNodeBsdfTranslucent',i={0:'#c20a22'}); mx=m.n('ShaderNodeMixShader',i={0:.18,1:m.b.outputs[0],2:tr.outputs[0]}); m.t.links.new(mx.outputs[0],m.out.inputs['Surface']); return m.m
def group(name,obs,loc,rot,s=1):
    par=link(bpy.data.objects.new(name,None))
    for o in obs: o.parent=par
    par.location=loc; par.rotation_euler=rot; par.scale=(s,)*3; return par
def rose(loc,rot,s=1,n=30):
    m=rosemat(); g=plain('sep','#3d5a2b',.6); O=[]
    for k in range(n):
        t=k/(n-1); O.append(petal_('ros',.46-.07*t,1.9-.70*t,.018+.15*t**.8,.02+.34*t**2.6,.02+.24*t**1.8,m,k*2.39996,(0,0,.05-.05*t),k))
    for k in range(5): o=leaf(.26,.07,g,bend=1.0,fold=.3); o.location=(.05*cos(k*1.257),.05*sin(k*1.257),.03); o.rotation_euler=(-.2,0,k*1.257-pi/2); O.append(o)
    O.append(ball((0,0,.02),.06,g,3)); return group('rose',O,loc,rot,s)
def seg(P,k): return Vector(P[k]),(Vector(P[k+1])-Vector(P[k-1])).normalized()
def flower_ocak(rnd):
    pet=M('sd'); s=pet.sep(pet.n('ShaderNodeTexCoord').outputs['UV']); vein=pet.math('ABSOLUTE',pet.math('SUBTRACT',pet.math('FRACT',pet.math('MULTIPLY',s[0],7)),.5))
    pet.p(col='#f7f8f2',rough=.5,sheen=.15,sss=.35,sssr=(.8,1,.8),ssss=.05,nor=pet.bump(vein,.25,.004)); tr=pet.n('ShaderNodeBsdfTranslucent',i={0:'#eef6e6'}); mx=pet.n('ShaderNodeMixShader',i={0:.35,1:pet.b.outputs[0],2:tr.outputs[0]}); pet.t.links.new(mx.outputs[0],pet.out.inputs['Surface']); pet=pet.m
    inn=M('si'); s=inn.sep(inn.n('ShaderNodeTexCoord').outputs['UV']); inn.p(col=inn.ramp(s[1],[(.45,'#f4f6ec'),(.62,'#4f8a35'),(.86,'#5d9a3f'),(.95,'#f4f6ec')]),rough=.5,sss=.2,ssss=.03); inn=inn.m
    st=plain('ss','#6f9a4a',.5,sss=.2,sssr=(.6,1,.3),ssss=.04); lf=leafmat('sl','#3f6f3c','#6f9f58','#a8cf70',.45,2,.25)
    for k,(x,y,h,lean) in enumerate(((-.36,-.10,1.98,-1),(.34,-.16,1.86,1),(.03,.06,2.26,.6),(-.62,.10,1.58,-1),(.62,.08,1.52,1))):
        sg=1 if lean>0 else -1; P=[(-.02*sg,0,.14),(.0,0,.8),(x*.18,y*.2,1.14),(x*.62,y*.7,h*.86),(x*.92,y,h),(x+.10*sg,y-.02,h-.02),(x+.17*sg,y-.05,h-.13)]
        tube('st',P,.0135,st,taper=lambda t:1.15-.55*t); c=Vector(P[-1])
        sp=leaf(.36,.05,lf,bend=.5,fold=.4); sp.location=P[3]; sp.rotation_euler=(1.25,0,-pi/2*sg*.6)
        O=[]; b=ball((0,0,-.045),.034,st,3); b.scale=(1,1,1.4); O.append(b); k0=rnd.uniform(0,2)
        for q in range(3):
            def fn(u,v,op=.52+.1*rnd.random()): x_=u*2-1; w=.092*sin(pi*min(1,.05+v*.86))**.8; r=.018+.30*op*sin(v*pi*.62)*(.75)+0*v; return (r-.55*w*x_*x_, x_*w, -.085-.30*v)
            o=uvmesh('sp',fn,12,20,pet); o.rotation_euler=(0,0,k0+q*2*pi/3); O.append(o)
            def fi(u,v): x_=u*2-1; w=.055*(.55+.45*sin(pi*min(1,v*.7+.1))); r=.03+.03*sin(v*pi*.6); return (r*cos(x_*.9),r*1.5*sin(x_*.9)*w/.055,-.085-.155*v*(1-.18*(1-abs(x_))**2*(v>.9)))
            o=uvmesh('si',fi,10,12,inn); o.rotation_euler=(0,0,k0+q*2*pi/3+pi/3); O.append(o)
        group('sn',O,c,(.10+rnd.uniform(-.08,.08),.16*sg,rnd.uniform(-.3,.3)),1.12)
    for x,y,l,w,b in((-.10,-.05,1.0,.085,.55),(.12,-.06,.86,.08,.75),(.02,.05,1.14,.085,.3),(-.05,.04,.8,.08,1.0)): sprigleaf((x*.35,y*.6,.92),(x*2.4,y*2,1),l,w,lf,bend=b,fold=.45)
def flower_sevgililer(rnd):
    st=plain('rs','#3f5f2c',.5); lf=leafmat('rl','#1c3f1c','#3c6b31','#86b04c',.4,8,.2)
    A=[(.05,0,.13),(0,0,.7),(-.03,0,1.1),(-.07,-.02,1.5),(-.10,-.06,1.86)]; B=[(-.04,.02,.13),(.02,.02,.7),(.04,.03,1.1),(.17,.05,1.4),(.33,.03,1.62)]
    for P in(A,B):
        tube('st',P,.019,st)
        for k in range(1,len(P)-1): p,d=seg(P,k); o=lathe('th',[(.012,0),(.006,.02),(0,.05)],st,10); o.location=p+Vector((.012*(-1)**k,-.012,.05)); o.rotation_euler=(.4,1.2*(-1)**k,0)
    rose(A[-1],(.50,-.14,.3),.98); rose(B[-1],(.42,.46,1.4),.74,20)
    for b,v,l in((A[2],(-1,-.35,.35),.42),(A[3],(.55,-.75,.15),.34),(B[3],(.9,-.4,-.1),.36),(A[2],(-.55,-.8,.0),.3),(A[2],(-.35,.5,.75),.4)): sprigleaf(b,v,l,l*.62,lf,bend=.6,fold=.28,serr=.45,wave=.05,peak=.45)
    m=rosemat()
    for x,y,a,s in((.46,-.34,.4,1),(-.5,-.2,2.2,.9),(.18,-.62,4.1,.8)):
        def fn(u,v): X=u*2-1; w=.15*sin(pi*min(1,.1+v*.74))**.65; return (X*w,.27*v-.13,.055*X*X+.09*(v-.45)**2+.006)
        o=uvmesh('fall',fn,14,14,m,(x,y,0),(0,0,a),s); mo=o.modifiers.new('t','SOLIDIFY'); mo.thickness=.004
def flower_yilbasi(rnd):
    nd=plain('nd','#2f6a45',.5,sss=.1,ssss=.02); wd=plain('wd','#5a4128',.8)
    def sprig(P,n,l0,seed):
        tube('br',P,.017,wd,taper=lambda t:1.1-.7*t); C=[Vector(p) for p in P]; V=[];F=[]
        for q in range(n):
            t=.02+.98*q/n; f=t*(len(C)-1); i=min(len(C)-2,int(f)); p=C[i].lerp(C[i+1],f-i); d=(C[i+1]-C[i]).normalized(); a=q*2.4; s1=d.cross(Vector((0,1,0))).normalized(); s2_=d.cross(s1); v=(s1*cos(a)+s2_*sin(a)+d*.75).normalized(); l=l0*(1.1-.45*t); w=v.cross(Vector((.3,.8,.1))).normalized()*.009; m_=v.cross(w).normalized()*.004; b0=len(V); V+=[p-w,p+w,p+v*l*.8+w*.7,p+v*l,p+v*l*.8-w*.7,p+v*l*.5+m_*1.6]; F+=[(b0,b0+1,b0+5),(b0+1,b0+2,b0+5),(b0+2,b0+3,b0+5),(b0+3,b0+4,b0+5),(b0+4,b0,b0+5)]
        obj('ndls',V,F,nd)
    B=[[(0,0,.14),(0,0,1.0),(-.04,0,1.5),(-.10,-.03,2.15)],[(0,0,1.0),(.16,-.04,1.4),(.42,-.10,1.78)],[(0,0,1.0),(-.2,-.05,1.32),(-.52,-.12,1.56)],[(0,0,1.0),(.05,-.2,1.22),(.2,-.42,1.34)],[(-.03,0,1.45),(.08,.0,1.7),(.2,.02,1.98)]]
    sprig(B[0][1:],240,.17,1)
    tube('br0',B[0][:2],.017,wd)
    for q,b in enumerate(B[1:]): sprig(b,170,.155,q+2)
    red=M('bau').p(col='#a10f1c',metal=.55,rough=.09,coat=1,coatr=.03).m; gd=brass('gd','#e2b45c',.12,False,.05)
    for (x,y,z),r,mt in(((.40,-.16,1.42),.135,red),((-.46,-.18,1.18),.12,gd),((.10,-.30,.98),.085,red)):
        ball((x,y,z),r,mt,5); lathe('cap',[(0,r*1.12),(r*.24,r*1.12),(r*.26,r*.93)],gd,24,loc=(x,y,z)); tube('hk',[(x,y,z+r*1.1),(x,y,z+r+.12),(x*.96,y*.8,z+r+.2)],.0045,gd)
    for k in range(9): ball((-.12+.11*sin(k*2.1),-.10-.03*(k%3),1.18+.045*k),.036,plain('bry','#b0121f',.18,coat=.8,sss=.2,sssr=(1,.1,.05),ssss=.03),3)
def build(d,part='all',col=None):
    rnd=random.Random(7); g=SH['vase']; env(.75); gm=glass('g',ior=1.5); o=spline(g['o'],8); i=spline(g['i'],8); (a,b),(e,f)=o[-1],i[0]
    lathe('glass',o+[(a+(e-a)*(.5-.5*cos(pi*t/6)),b+.007*sin(pi*t/6)) for t in range(1,6)]+i,gm,128); DR.DENS=1.0; pour(i,g['level'],drinkmat('#eef4f0',.4,False,False,0),men=.015)
    globals()['flower_'+d['id']](rnd); light(dict(w='all',gl='vase'),1.9,g['level'],g,'shell')
DR.build=build
if __name__=='__main__':
    os.makedirs('se',exist_ok=True); w=int(sys.argv[1]); sm=int(sys.argv[2])
    for i in sys.argv[3:]: shoot(dict(id=i,w='all',gl='vase',ice='none',g='rosemary',m='build'),f'se/{i}.png',w,sm)
