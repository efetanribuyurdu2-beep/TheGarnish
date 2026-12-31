# the passport of the worlds, standing open a little on the bar (the Mastery Path). node covers.cjs passport first (bk/passport-foil.png). python passport.py <width> <samples> → se/passport.png + .json
import sys, os
import book as B
from book import *
import drink as DR
W,H=B.W,B.H; BD=.022; R=.14
B.BK['passport']=dict(skin='morocco',a='#4a0c18',b='#651624',r=.44,leaf='#eac173',leaf2='#c18b3c',ribbon=None,bands=0,coat=.06,rub=.72,win=2.1,sp=.32)
def board(name,w,h,t,mat,r=R,bev=.006):
    """a board, its two outer corners round, its origin in its middle (the cover's art is laid by it)"""
    P=[(-w/2,-h/2)]+[(w/2-r+r*cos(a),-h/2+r+r*sin(a)) for a in [(-90+90*k/12)*pi/180 for k in range(13)]]+[(w/2-r+r*cos(a),h/2-r+r*sin(a)) for a in [90*k/12*pi/180 for k in range(13)]]+[(-w/2,h/2)]
    n=len(P); V=[(x,-t/2,z) for x,z in P]+[(x,t/2,z) for x,z in P]; F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(k,k+n,(k+1)%n+n,(k+1)%n) for k in range(n)]
    o=fixn(obj(name,V,F,mat,False)); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=radians(50); return o
def build(d,part='all',col=None):
    env(.7); f=cover('passport'); back=cover('passport',False)
    pg=M('pg'); s=pg.sep(pg.co()); n=pg.noise(pg.comb(pg.math('MULTIPLY',s[1],190),pg.math('MULTIPLY',s[0],.6),pg.math('MULTIPLY',s[2],.6)),1,3,.6); pg.p(col=pg.ramp(n,[(.3,'#b7a283'),(.55,'#e6dac0'),(.75,'#f6eeda')]),rough=.85,nor=pg.bump(n,.7,.006))
    # two halves of the book, each its board and a gathering of pages, hinged at the spine
    def half(sg,a,front):
        h=link(bpy.data.objects.new('h',None)); O=[board('cv',W,H,BD,front),board('pg',W-.05-(0 if sg>0 else .063),H-.08,.052,pg.m,R-.02,.002)]
        O[0].location=(W/2,-BD/2*sg,H/2); in_=.012 if sg>0 else .075; O[1].location=(in_+(W-.05-(0 if sg>0 else .063))/2,.028*sg,H/2) # the back's pages keep clear of the front board at the hinge
        for k in range(5): # leaves a little loose, their edges not quite level
            q=board('lf',W-.06-.012*k-(0 if sg>0 else .063),H-.084,.0035,pg.m,R-.02,.0008); t=radians(1.5+2.6*k); c=(W-.06-.012*k-(0 if sg>0 else .063))/2; q.location=(in_+c*cos(t),(.056+c*sin(t))*sg,H/2); q.rotation_euler=(0,0,t*sg); O.append(q)
        for o in O: o.parent=h
        h.rotation_euler=(0,0,radians(a)); h.location=(-W/2,0,0); return h
    par=link(bpy.data.objects.new('pp',None)); A=[half(1,0,f),half(-1,50,back)]
    sp=lathe('spine',[(.0,0),(.040,0),(.042,.01),(.042,H-.01),(.040,H),(.0,H)],back,40,loc=(-W/2-.004,.026,0)); A.append(sp)
    for o in A: o.parent=par
    par.rotation_euler=(0,0,radians(17)); par.location=(.06,-.12,0); light(dict(w='all',gl='book'),H,.5,None)
    m=M('win'); s=m.sep(m.co()); g=m.ramp(m.noise(m.co((.9,.9,.9),loc=(2,1,0)),1.2,3,.55),[(.30,.10),(.52,1),(.70,.38)]); e=m.n('ShaderNodeEmission',i={0:'#ffeacb',1:m.math('MULTIPLY',g,2.1)}); m.t.links.new(e.outputs[0],m.out.inputs['Surface'])
    st=plane('card',4.6,4.2,(2.6,-2.9,.15),m.m,(pi/2,0,.60)); st.visible_camera=st.visible_diffuse=st.visible_shadow=st.visible_transmission=False
    area((1.5,-4.4,3.0),(0,0,1.0),1.4,120,'#fff0dd',1.8)
DR.build=build
if __name__=='__main__': os.makedirs('se',exist_ok=True); shoot(dict(id='passport',w='all',gl='book',ice='none',g='none',m='build'),'se/passport.png',int(sys.argv[1]),int(sys.argv[2]))
