/**
 * The room behind the page: the rendered picture and its depth, moved a little with the pointer or the hand, with the
 * things that live in each room (water, aurora and snow, a flame, a town's windows, stars, smoke, falling petals). W is the world's
 * place in WORLD_IDS, L how much light is on, K how close we stand.
 */
export const ROOM_FS = `precision highp float;
uniform sampler2D A,Z;uniform vec2 R,I,C,S,M;uniform float K,L,T,W;uniform vec3 G;uniform vec2 F;uniform vec3 H;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*n(p)+.3*n(p*2.1+3.)+.2*n(p*4.3+7.);}
vec3 px(vec2 q){return texture2D(A,clamp(q,0.,1.)).rgb;}
float lum(vec3 c){return max(c.r,max(c.g,c.b));}
bool is(float a){return abs(W-a)<.5;}
void main(){
 vec2 s=gl_FragCoord.xy/R;s.y=1.-s.y;float ca=R.x/R.y,ia=I.x/I.y;vec2 span=ca>ia?vec2(1.,ia/ca):vec2(ca/ia,1.);
 vec2 b=C+(s-S)*span/1.035,q=b;float d=.6;
 for(int i=0;i<6;i++){d=texture2D(Z,clamp(q,0.,1.)).r;float k=1.+(K-1.)*mix(.84,1.02,smoothstep(0.,.75,d));q=C+(s-S)*span/1.035/k+M*(d-.62);}
 float far=1.-smoothstep(.03,.09,d);vec2 as=vec2(ia,1.);bool wtr=is(1.)||is(6.)||is(7.)||is(8.);
 if(wtr){float w=far*smoothstep(G.z+.004,G.z+.03,q.y);q.x+=w*(is(6.)||is(7.)?.0026:.0009)*(sin(q.y*330.+T*1.7)+sin(q.y*190.-T*1.1));}
 if(is(7.)){float w=far*(1.-smoothstep(G.z-.16,G.z-.08,q.y));q.x+=w*.030*(fb(vec2(q.x*3.+T*.10,T*.07))-.5);q.y+=w*.03*(fb(vec2(q.x*4.-T*.06,3.+T*.05))-.5);}
 if(is(4.)||is(8.)){float w=smoothstep(.36,.12,q.y)*smoothstep(.35,.5,d);q+=w*.004*vec2(sin(T*.7+q.x*4.),sin(T*.9+q.x*6.));}
 if(is(5.)||is(6.)||is(7.)){vec2 e=(q-F)*as;float w=exp(-dot(e,e)*900.);q.x+=w*.006*(n(vec2(T*3.,q.y*30.-T*5.))-.5)*2.;}
 vec3 c=px(q);float l=lum(c);
 if(F.x>0.){vec2 e=(q-F)*as;float fl=n(vec2(T*2.3,1.))*.6+n(vec2(T*7.,4.))*.4-.5;c*=1.+fl*(is(0.)||is(3.)?.05:.16)*(.35+.65*exp(-dot(e,e)*7.));}
 if(is(0.)||is(1.)||is(2.)||is(8.)){ // points of light far off: stars, a town's windows, the chandelier's bulbs
  float o=.006,u=max(max(lum(px(q+vec2(o,0.))),lum(px(q-vec2(o,0.)))),max(lum(px(q+vec2(0.,o*ia))),lum(px(q-vec2(0.,o*ia))))),p=n(q*as*26.);
  c*=1.+(is(0.)?.5:far)*smoothstep(.04,.25,l-u)*sin(T*(.8+2.*p)+30.*p)*.55;}
 if(is(2.)){float t=pow(max(0.,sin(T*.9-q.x*9.+q.y*5.)),40.);c+=vec3(.45,.55,1.)*t*smoothstep(.45,.6,d)*smoothstep(.45,.8,c.b);}
 if(is(7.)){float w=far*(1.-smoothstep(G.z-.16,G.z-.08,q.y));c*=1.+w*(fb(vec2(q.x*5.-T*.16,T*.12))-.5)*1.1;
  float out_=1.-smoothstep(.13,.2,d),sn=0.;for(int i=0;i<3;i++){float k=float(i),z=15.+11.*k;vec2 v=q*as*z+vec2(sin(T*.35+k*2.+q.y*7.)*.45+T*.12,-T*(1.1+.25*k)),g=floor(v),f=fract(v)-.5;float r=h(g+k*17.);vec2 e=f-(vec2(h(g+3.),h(g+7.))-.5)*.62;sn+=step(.62,r)*smoothstep(.075+.05*r,.02,length(e))*(.8-.17*k);}c+=vec3(.75,.88,1.)*sn*out_*.55;}
 if(is(5.)){float du=fb(vec2(q.x*7.+T*.04,q.y*7.-T*.03));c+=vec3(1.,.62,.3)*.05*smoothstep(.45,.8,du)*(1.-smoothstep(.2,.5,d));}
 if(is(3.)){float sm=fb(vec2(q.x*4.+T*.05,q.y*5.*(1./ia)*.5+T*.12));c+=vec3(1.,.5,.32)*.09*smoothstep(.46,.8,sm)*(1.-smoothstep(.2,.5,d))*smoothstep(.62,.2,q.y);}
 if(is(4.)){for(int i=0;i<9;i++){float k=float(i),sp=.045+.03*h(vec2(k,1.)),t=T*sp+h(vec2(k,2.)),y=fract(t),r=floor(t);
  vec2 e=(s-vec2(h(vec2(k,r))*1.2-.1+.05*sin(T*.8+k*2.),y*1.1-.05))*vec2(ca,1.);float an=T*(.7+.5*h(vec2(k,4.)))+k;e=mat2(cos(an),-sin(an),sin(an),cos(an))*e;e.y/=.28+.5*abs(sin(T*1.1+k*1.7));
  float z=.0055+.0065*h(vec2(k,5.)),w=smoothstep(1.,.72,length(vec2(e.x*(1.+.35*e.y/z),e.y))/z);c=mix(c,mix(vec3(.96,.70,.76),vec3(1.,.90,.92),.5+.5*sin(an+k)),w*.9);}}
 c*=1.+clamp(M.x,-.025,.025)*18.*(s.x-.5)*smoothstep(.45,1.,l);
 float gl=s.x*.8+s.y*.45-G.x;c+=c*smoothstep(.09,0.,abs(gl))*smoothstep(.42,.6,d)*1.1;
 vec3 o=c;float k=mix(smoothstep(1.02-L*1.25,1.45-L*1.25,l+.12),1.,L*L);c*=k*min(1.,L*1.6);
 if(H.z>0.){vec2 e=(s-H.xy)*vec2(ca,1.);float w=exp(-dot(e,e)*9.)*H.z;c=max(c,o*w*(1.1+.9*smoothstep(0.,.5,d))*vec3(1.08,1.,.86));}
 gl_FragColor=vec4(c,1.);}`;
