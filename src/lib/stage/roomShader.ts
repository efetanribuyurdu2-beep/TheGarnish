/**
 * The room behind the page: the rendered picture and its depth, moved a little with the pointer or the hand, with the
 * things that live in each room (water, aurora and snow, a flame, a town's windows, stars, smoke, falling petals). W is the world's
 * place in WORLD_IDS, L how much light is on, K how close we stand.
 *
 * It is drawn on every phone that opens the site, so nothing is worked out twice (roomGl.ts):
 *  - where a point of the picture lands is solved at the corners of a fine net (ROOM_VS) and only corrected in each pixel;
 *  - what does not change is painted once when the room is hung (HANG_FS): its depth, the light around each point, its phase;
 *  - noise and snow are a tile painted once (TILE_FS), looked up instead of being computed;
 *  - petals are nine small pictures of their own (PETAL_VS), not a question asked in every pixel.
 */
const HASH = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`;

/** a triangle over everything */
export const FULL_VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

/** 512 × 512, repeating: r three octaves of noise, g one (32 cells across), b a sky of snowflakes (16 cells) */
export const TILE_FS = `precision highp float;
${HASH}
float n(vec2 p,float z){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(mod(i,z)),h(mod(i+vec2(1,0),z)),f.x),mix(h(mod(i+vec2(0,1),z)),h(mod(i+1.,z)),f.x),f.y);}
void main(){vec2 v=gl_FragCoord.xy/16.;
 vec2 u=v*.5,g=floor(u),f=fract(u)-.5;float r=h(g+17.);vec2 e=f-(vec2(h(g+3.),h(g+7.))-.5)*.62;
 gl_FragColor=vec4(.5*n(v,32.)+.3*n(v*2.+3.,64.)+.2*n(v*4.+7.,128.),n(v,32.),step(.62,r)*(1.-smoothstep(.02,.075+.05*r,length(e))),1.);}`;

/** once for each room: r its depth, g the brightest light beside this point, b the phase it twinkles in */
export const HANG_FS = `precision highp float;
uniform sampler2D A,Z,N;uniform vec2 R;uniform float I;
float lum(vec2 q){vec3 c=texture2D(A,clamp(q,0.,1.)).rgb;return max(c.r,max(c.g,c.b));}
void main(){vec2 q=gl_FragCoord.xy/R;float o=.006;
 gl_FragColor=vec4(texture2D(Z,q).r,max(max(lum(q+vec2(o,0.)),lum(q-vec2(o,0.))),max(lum(q+vec2(0.,o*I)),lum(q-vec2(0.,o*I)))),texture2D(N,q*vec2(I,1.)*26./32.).g,1.);}`;

/** P: how much of the picture the screen shows, divided by 1.035 */
const LAND = `uniform vec2 P,C,S,M;uniform float K;
vec2 land(vec2 s,float d){return C+(s-S)*P/(1.+(K-1.)*mix(.84,1.02,smoothstep(0.,.75,d)))+M*(d-.62);}`;

export const ROOM_VS = `precision highp float;
attribute vec2 p;uniform sampler2D Z;${LAND}
varying vec2 s,v;
void main(){s=p;v=land(p,.6);for(int i=0;i<4;i++)v=land(p,texture2D(Z,clamp(v,0.,1.)).r);gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}`;

export const ROOM_FS = `precision highp float;
uniform sampler2D A,Z,N;uniform vec2 F;uniform float L,T,W,Y,ca,ia;uniform vec3 G,H;${LAND}
varying vec2 s,v;
float n(vec2 p){return texture2D(N,p/32.).g;}
float fb(vec2 p){return texture2D(N,p/32.).r;}
bool is(float a){return abs(W-a)<.5;}
void main(){
 vec3 z=texture2D(Z,clamp(v,0.,1.)).rgb;float d=z.r;vec2 q=land(s,d),as=vec2(ia,1.);
 float far=1.-smoothstep(.03,.09,d),sky=0.;
 if(is(1.)||is(6.)||is(7.)||is(8.)){float w=far*smoothstep(G.z+.004,G.z+.03,q.y);q.x+=w*(is(6.)||is(7.)?.0026:.0009)*(sin(q.y*330.+T*1.7)+sin(q.y*190.-T*1.1));}
 if(is(7.)){sky=far*(1.-smoothstep(G.z-.16,G.z-.08,q.y));if(sky>0.)q+=sky*.03*vec2(fb(vec2(q.x*3.+T*.10,T*.07))-.5,fb(vec2(q.x*4.-T*.06,3.+T*.05))-.5);}
 if(is(4.)||is(8.)){float w=(1.-smoothstep(.12,.36,q.y))*smoothstep(.35,.5,d);q+=w*.004*vec2(sin(T*.7+q.x*4.),sin(T*.9+q.x*6.));}
 vec2 e=(q-F)*as;float fe=dot(e,e);
 if(is(5.)||is(6.)||is(7.))q.x+=exp(-fe*900.)*.006*(n(vec2(T*3.,q.y*30.-T*5.))-.5)*2.;
 vec3 c=texture2D(A,clamp(q,0.,1.)).rgb;float l=max(c.r,max(c.g,c.b));
 if(F.x>0.)c*=1.+Y*(is(0.)||is(3.)?.05:.16)*(.35+.65*exp(-fe*7.));
 // points of light far off: stars, a town's windows, the chandelier's bulbs
 if(is(0.)||is(1.)||is(2.)||is(8.))c*=1.+(is(0.)?.5:far)*smoothstep(.04,.25,l-z.g)*sin(T*(.8+2.*z.b)+30.*z.b)*.55;
 if(is(2.)){float t=pow(max(0.,sin(T*.9-q.x*9.+q.y*5.)),40.);c+=vec3(.45,.55,1.)*t*smoothstep(.45,.6,d)*smoothstep(.45,.8,c.b);}
 if(is(7.)){if(sky>0.)c*=1.+sky*(fb(vec2(q.x*5.-T*.16,T*.12))-.5)*1.1;
  float o=1.-smoothstep(.13,.2,d);if(o>0.){float w=sin(q.y*7.+T*.35)*.45,sn=0.;for(int i=0;i<3;i++){float k=float(i);sn+=texture2D(N,(q*as*(15.+11.*k)+vec2(w*(1.-k*.4)+T*.12,-T*(1.1+.25*k))+k*5.37)/16.).b*(.8-.17*k);}c+=vec3(.75,.88,1.)*sn*o*.55;}}
 if(is(5.))c+=vec3(1.,.62,.3)*.05*smoothstep(.45,.8,fb(vec2(q.x*7.+T*.04,q.y*7.-T*.03)))*(1.-smoothstep(.2,.5,d));
 if(is(3.))c+=vec3(1.,.5,.32)*.09*smoothstep(.46,.8,fb(vec2(q.x*4.+T*.05,q.y*2.5/ia+T*.12)))*(1.-smoothstep(.2,.5,d))*(1.-smoothstep(.2,.62,q.y));
 c*=1.+clamp(M.x,-.025,.025)*18.*(s.x-.5)*smoothstep(.45,1.,l);
 float gl=abs(s.x*.8+s.y*.45-G.x);if(gl<.09)c+=c*(1.-smoothstep(0.,.09,gl))*smoothstep(.42,.6,d)*1.1;
 vec3 o=c;c*=mix(smoothstep(1.02-L*1.25,1.45-L*1.25,l+.12),1.,L*L)*min(1.,L*1.6);
 if(H.z>0.){vec2 g=(s-H.xy)*vec2(ca,1.);float w=exp(-dot(g,g)*9.)*H.z;c=max(c,o*w*(1.1+.9*smoothstep(0.,.5,d))*vec3(1.08,1.,.86));}
 gl_FragColor=vec4(c,1.);}`;

/** how many petals are in the air in Sakura's room */
export const PETALS = 9;
/** k: which petal, p: a corner of it */
export const PETAL_VS = `precision highp float;
attribute vec3 p;uniform float T,ca;varying vec2 e;varying float m;
${HASH}
void main(){float k=p.z,t=T*(.045+.03*h(vec2(k,1.)))+h(vec2(k,2.)),y=fract(t),r=floor(t),an=T*(.7+.5*h(vec2(k,4.)))+k;
 e=p.xy*1.3;m=.5+.5*sin(an+k);
 vec2 g=e*(.0055+.0065*h(vec2(k,5.)));g.y*=.28+.5*abs(sin(T*1.1+k*1.7));g=mat2(cos(an),sin(an),-sin(an),cos(an))*g;
 vec2 s=vec2(h(vec2(k,r))*1.2-.1+.05*sin(T*.8+k*2.),y*1.1-.05)+g/vec2(ca,1.);gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}`;
export const PETAL_FS = `precision mediump float;
uniform float L;varying vec2 e;varying float m;
void main(){float w=(1.-smoothstep(.72,1.,length(vec2(e.x*(1.+.35*e.y),e.y))))*.9;gl_FragColor=vec4(mix(vec3(.96,.70,.76),vec3(1.,.90,.92),m)*min(1.,L*1.6),w);}`;
