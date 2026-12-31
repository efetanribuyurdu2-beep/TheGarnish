/**
 * The live glass (WebGL2): an empty vessel (A), the same vessel full of plain light (B), the ice (I), and a liquid drawn
 * between them. Beer's law gives the colour its depth: thin at the edge, deep in the middle; P is the vessel's profile
 * (height, half width, how round the ring looks, ml under it) in 41 steps, measured from the model.
 */
export const GLASS_FS = `#version 300 es
precision highp float;
uniform sampler2D A,B,I;uniform vec4 P[41];uniform float L,T,V,O,N;uniform vec2 S;uniform vec3 C[4];uniform float E[4];uniform float Q;uniform float X;uniform float K;uniform vec2 G[41];uniform vec2 D;
in vec2 q;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec4 at(float t){t=clamp(t,0.,1.)*40.;int i=int(min(39.,floor(t)));return mix(P[i],P[i+1],t-float(i));}
// G: the outline's half width at 41 heights, x of the liquid alone (from its lowest point D.x to its surface), y of the whole glass (from D.y)
float wd(float t,int c){t=clamp(t,0.,1.)*40.;int i=int(min(39.,floor(t)));vec2 g=mix(G[i],G[i+1],t-float(i));return c==0?g.x:g.y;}
// froth: 0 on the wall between two bubbles, higher inside one
float bub(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int k=-1;k<2;k++){vec2 g=vec2(k,y),d=g+vec2(h(i+g),h((i+g).yx+vec2(19.7,3.1)))-f;float l=dot(d,d);if(l<a){b=a;a=l;}else b=min(b,l);}return sqrt(b)-sqrt(a);}
float mot(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
 vec4 a=texture(A,q);float v0=P[0].x,v1=P[40].x;
 float x=q.x-.5,t=(v0-q.y)/(v0-v1);
 vec4 s=at(L);float tilt=S.x*x/max(s.y,.02)*.02+S.y*sin(x*60.+T*9.)*.0016;
 float cy=s.x+tilt,all=wd((D.y-q.y)/(D.y-v1),1),w=q.y<cy?all:wd((D.x-q.y)/max(D.x-cy,.0001),0);
 // tipped to pour: the drink lies along the wall, and nothing of it stands over the lip
 float tip=smoothstep(1.2,2.6,abs(S.x));w=mix(w,all,tip);
 float lx=x/max(P[40].y,.001),lip=smoothstep(-.0015,.0015,q.y-v1+P[40].z*sqrt(max(0.,1.-lx*lx)))*step(abs(lx),mix(9.,1.02,step(q.y,v1+P[40].z)));lip=mix(1.,lip,tip);
 float e=x/max(s.y,.001),r=sqrt(max(0.,1.-e*e)),fr=cy+s.z*r,bk=cy-s.z*r;
 float px=1.2/928.;
 float side=1.-smoothstep(w-.0035,w+.0015,abs(x)),wide=1.-smoothstep(all-.0035,all+.0015,abs(x));
 float bot=1.-smoothstep(D.x-.002,D.x+.001,q.y);
 float body=side*bot*smoothstep(fr-px,fr+px,q.y)*step(.002,L)*lip;
 float surf=step(abs(e),1.)*smoothstep(bk-px,bk+px,q.y)*(1.-smoothstep(fr-px,fr+px,q.y))*step(.004,L)*bot*wide*lip;
 float mouth=0.;if(K>.5){vec2 m=vec2(x/max(P[40].y*.955,.001),(q.y-v1)/max(P[40].z*.93,.001));mouth=1.-smoothstep(.96,1.02,length(m));body=0.;surf*=mouth;}
 float R=max(w,.01),th=2.*sqrt(max(0.,1.-min(1.,(x/R)*(x/R))))*R/.2;
 int k=0;for(int i=0;i<3;i++)if(t>E[i])k=i+1;vec3 c=C[k];
 vec3 ab=-log(clamp(c,vec3(.012),vec3(.985)));
 float cl=(1.-O)*(1.-Q)*(1.-smoothstep(.05,.32,max(ab.r,max(ab.g,ab.b))));
 vec4 f=texture(B,q);f.rgb=mix(vec3(.82),f.rgb/max(f.a,.001),smoothstep(.02,.35,f.a));float lum=dot(f.rgb,vec3(.33,.45,.22));
 vec3 lit=pow(vec3(max(lum,.0)),vec3(.9))*1.16;
 vec3 tr=exp(-ab*(.35+.65*th)*mix(1.,.82,O));
 vec3 sol=c*(.34+.72*sqrt(max(0.,1.-pow(x/R,2.)*.8)))*(.82+.25*smoothstep(.5,-.6,x/R));
 vec3 g=mix(lit*tr+pow(lum,5.)*.35*(.3+.7*max(c.r,max(c.g,c.b))),sol+pow(lum,6.)*.25,O);
 float dep=clamp((q.y-fr)/max(.001,v0-s.x),0.,1.);g*=1.06-.2*dep;
 if(N>.5){vec2 u=q*vec2(640.,928.)/5.;u.y+=T*(9.+7.*h(vec2(floor(u.x),2.)));vec2 i=floor(u),z=fract(u)-.5;float b=step(.93,h(i))*smoothstep(.34,.2,length(z))*smoothstep(.1,.25,length(z));g+=b*.42;}
 vec4 ic=texture(I,q);vec3 icc=ic.rgb/max(ic.a,.001);float under=body;
 vec4 col=vec4(0.);
 col=vec4(icc,1.)*ic.a*(1.-max(under,surf))*wide;
 vec3 gi=mix(g,mix(g*(.5+icc*.6),icc*tr*1.05+g*.2,.42*(1.-O)),ic.a*(1.-O*.85));gi=mix(gi,.78+.2*(1.-exp((.78-gi)/.2)),step(.78,gi));
 // crushed ice (V) fills the glass: white against the wall, the drink in its gaps and between it and the eye
 vec3 thin=exp(-ab*(.3+.4*th));
 gi=mix(gi,mix(g*.55,min(icc*1.12,1.)*mix(thin,c*1.05,O*.8),ic.a*(1.-O*.55)),V);
 // a clear drink is seen by its edges and the light it gathers at the foot, never as a grey veil; ice in it keeps its bright edges
 float ed=min(1.,abs(x)/R),ib=ic.a*mix(smoothstep(.3,.9,dot(icc,vec3(.33))),1.,V),ca=clamp(.17+.4*ed*ed*ed*ed+.2*dep*dep+.25*pow(lum,6.)+ib*mix(.5,.78,V),0.,.97);
 vec3 cw=mix(vec3(.97,.96,.93)*c*(.8+.2*ed),mix(icc*.42+.58,icc*1.1,V),ib*.8);
 gi=mix(gi,cw,cl);
 col=mix(col,vec4(gi,1.),under*mix(.97,ca,cl));
 vec3 sc=mix(c*(.76+.22*smoothstep(-1.,.6,e))+.07,c*.98+.05,O)+pow(max(0.,1.-abs(e+.35)*1.7),3.)*.22*(1.-O);if(Q>.5){vec2 u=vec2(x,(q.y-cy)*max(s.y,.02)/max(s.z,.004));float m=mot(u*22.)*.6+mot(u*61.+9.)*.4;sc=mix(vec3(.90,.855,.775),c,.07)*(.90+.12*m+.05*e)*(1.-.10*smoothstep(.10,.0,bub(u*44.+m))*smoothstep(.45,.75,m));}
 sc=mix(sc,sc*mix(.55+icc*.7,.8+icc*.3,cl),ic.a*.6*(1.-Q)*(1.-V));sc=mix(sc,min(icc*1.12,1.)*mix(mix(vec3(1.),thin,.5),c,O*.35),ic.a*V*(1.-Q));
 float rim=smoothstep(.86,1.,length(vec2(e,(q.y-cy)/max(s.z,.001))));sc+=rim*.13;
 col=mix(col,vec4(sc*mix(1.,.8,cl),1.),surf*mix(mix(mix(.66,.15,cl)+rim*.34,1.,max(O,Q)),max(.9*ic.a,.25),V*(1.-Q)));
 // its side against the wall: bubbles small as silk above, larger where it rests on the drink and lets the drink through
 if(Q>.5){float ax=asin(clamp(x/R,-1.,1.))*R,u=(q.y-fr)/.034,big=bub(vec2(ax,(q.y-fr)*1.45)*88.),fb=side*smoothstep(fr-px,fr+px,q.y)*(1.-smoothstep(.78,1.06,u+.12*(.5-mot(vec2(ax,1.)*46.))))*step(.03,L);
  float wall=smoothstep(.16,.0,big)*smoothstep(.3,1.,u)*.42+.10*mot(vec2(ax,q.y*.69)*120.);
  vec3 warm=mix(vec3(.91,.865,.785),c,.05),low=mix(warm*.8,c*.75+.2,.6);
  col=mix(col,vec4(mix(mix(warm,low,wall),low,.55*smoothstep(.72,1.05,u))*(.7+.32*sqrt(max(0.,1.-pow(x/R,2.)))),1.),fb);}
 // the vessel's own light lies over everything
 vec3 as=a.rgb/max(a.a,.001);float hi=max(as.r,max(as.g,as.b));float inside=max(under,surf);
 float al=mix(a.a,a.a*smoothstep(.42,.95,hi)*.85,inside);
 col=vec4(col.rgb*(1.-al)+as*al,1.*(col.a+al*(1.-col.a)));col.rgb*=1.;
 float A2=max(max(under*mix(1.,ca,cl),surf*mix(mix(1.,.22,cl),.7,V))*.985,max(a.a,ic.a*wide*(1.-inside*cl)));
 vec3 rgb=col.rgb;if(inside<.99){vec3 e2=as*a.a*(1.+1.5*(1.-a.a))+icc*ic.a*wide*(1.-a.a);rgb=mix(e2,col.rgb,inside);}
 // a cup you cannot see into: its ice stands in the mouth, behind the front of the rim
 if(K>.5){float up=ic.a*max(mouth,step(q.y,v1)*step(abs(x),P[40].y*.97));vec3 wet=mix(vec3(1.),mix(thin,c,.45),(1.-Q)*smoothstep(v1-P[40].z*.6,v1+P[40].z,q.y)*.8);rgb=mix(rgb,min(icc*1.08,1.)*wet,up);A2=max(A2,up);}
 o=vec4(rgb*X,A2);
}`;
