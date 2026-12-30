/**
 * The room behind the page: the rendered picture and its depth, moved a little with the pointer or the hand, with the
 * one thing that lives in each room (water, aurora, a flame, city lights, smoke, a blossom branch). W is the world's
 * place in WORLD_IDS, L how much light is on, K how close we stand.
 */
export const ROOM_FS = `precision highp float;
uniform sampler2D A,Z;uniform vec2 R,I,C,S,M;uniform float K,L,T,W;uniform vec3 G;uniform vec2 F;uniform vec3 H;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*n(p)+.3*n(p*2.1+3.)+.2*n(p*4.3+7.);}
bool is(float a){return abs(W-a)<.5;}
void main(){
 vec2 s=gl_FragCoord.xy/R;s.y=1.-s.y;float ca=R.x/R.y,ia=I.x/I.y;vec2 span=ca>ia?vec2(1.,ia/ca):vec2(ca/ia,1.);
 vec2 b=C+(s-S)*span/1.035,q=b;float d=.6;
 for(int i=0;i<6;i++){d=texture2D(Z,clamp(q,0.,1.)).r;float k=1.+(K-1.)*mix(.84,1.02,smoothstep(0.,.75,d));q=C+(s-S)*span/1.035/k+M*(d-.62);}
 float far=1.-smoothstep(.03,.09,d);vec2 as=vec2(ia,1.);
 if(is(6.)||is(8.)){float w=far*smoothstep(G.z+.005,G.z+.05,q.y);q.x+=w*.0035*(sin(q.y*330.+T*1.7)+sin(q.y*190.-T*1.1));}
 if(is(7.)){float w=far*(1.-smoothstep(G.z-.16,G.z-.08,q.y));q.x+=w*.030*(fb(vec2(q.x*3.+T*.10,T*.07))-.5);q.y+=w*.03*(fb(vec2(q.x*4.-T*.06,3.+T*.05))-.5);}
 if(is(4.)){float w=smoothstep(.36,.12,q.y)*smoothstep(.35,.5,d);q+=w*.0045*vec2(sin(T*.7+q.x*4.),sin(T*.9+q.x*6.));}
 if(is(6.)||is(7.)){vec2 e=(q-F)*as;float w=exp(-dot(e,e)*900.);q.x+=w*.006*(n(vec2(T*3.,q.y*30.-T*5.))-.5)*2.;}
 vec3 c=texture2D(A,clamp(q,0.,1.)).rgb;float l=max(c.r,max(c.g,c.b));
 if(F.x>0.){vec2 e=(q-F)*as;float fl=n(vec2(T*2.3,1.))*.6+n(vec2(T*7.,4.))*.4-.5;c*=1.+fl*(is(0.)?.05:.16)*(.35+.65*exp(-dot(e,e)*7.));}
 if(is(2.)){c*=1.+far*step(q.y,G.z)*smoothstep(.3,.5,l)*(1.-smoothstep(.02,.1,c.b-c.r))*(sin(T*(1.+3.*h(floor(q*vec2(90.,190.))))+40.*h(floor(q*vec2(90.,190.))+3.))*.55);
  vec2 g=floor(q*I/3.);float t=pow(max(0.,sin(T*1.3+6.28*h(g))),24.);c+=vec3(.7,.75,1.)*t*smoothstep(.45,.6,d)*smoothstep(.25,.5,c.b)*step(.9,h(g+9.))*.9;}
 if(is(7.)){float w=far*(1.-smoothstep(G.z-.16,G.z-.08,q.y));c*=1.+w*(fb(vec2(q.x*5.-T*.16,T*.12))-.5)*1.1;}
 if(is(3.)){float sm=fb(vec2(q.x*4.+T*.05,q.y*5.*(1./ia)*.5+T*.12));c+=vec3(1.,.5,.32)*.11*smoothstep(.46,.8,sm)*(1.-smoothstep(.2,.5,d))*smoothstep(.62,.2,q.y);}
 c*=1.+M.x*18.*(s.x-.5)*smoothstep(.45,1.,l);
 float gl=s.x*.8+s.y*.45-G.x;c+=c*smoothstep(.09,0.,abs(gl))*smoothstep(.42,.6,d)*1.1;
 vec3 o=c;float k=mix(smoothstep(1.02-L*1.25,1.45-L*1.25,l+.12),1.,L*L);c*=k*min(1.,L*1.6);
 if(H.z>0.){vec2 e=(s-H.xy)*vec2(ca,1.);float w=exp(-dot(e,e)*9.)*H.z;c=max(c,o*w*(1.1+.9*smoothstep(0.,.5,d))*vec3(1.08,1.,.86));}
 gl_FragColor=vec4(c,1.);}`;
