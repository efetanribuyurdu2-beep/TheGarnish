/**
 * Jazz: the stage curtains as cloth. Two panels of crimson velvet and a swagged valance, drawn from a height field:
 * a fixed number of folds per panel (so they bunch up as the panel draws aside), deeper towards the hem, bent where
 * a finger presses, the hem swinging with the panel's speed (`uSway`, a spring in Velvet.tsx). Lit as velvet: dark
 * where the cloth faces you, bright where it turns away (the sheen at the edge of every fold), a warm footlight from
 * below, gold trim down the inner edge, a gold fringe at the hem. Outside the cloth it is transparent; a soft shadow
 * falls from the inner edges onto the stage.
 */
export const VELVET = `
uniform vec2 uRes;
uniform float uTime;
uniform float uOpen;    // 0 closed .. 1 drawn off the screen
uniform float uSway;    // the hem's swing, -1..1
uniform vec2 uTouch2;   // the finger in canvas pixels, y down
uniform float uPress;   // 0..1: how hard the finger presses the cloth

const float PI = 3.14159265;
const float FOLDS = 8.5;

float hash(float x) { return fract(sin(x * 91.17) * 43758.5453); }

// velvet, lit: n the cloth's normal, h its height (-1 valley .. 1 crest), y down the screen (0..1)
vec3 shade(vec3 n, float h, float y) {
  vec3 L = normalize(vec3(-0.35, -0.55, 0.76));
  float diff = max(dot(n, L), 0.0);
  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.6);
  vec3 base = vec3(0.30, 0.015, 0.04);
  vec3 sheen = vec3(0.95, 0.22, 0.26);
  float ao = 0.5 + 0.5 * (0.5 + 0.5 * h);
  vec3 c = base * (0.35 + 0.9 * diff) * ao + sheen * rim * 0.75 * (0.6 + 0.4 * ao);
  // the footlights from below, the shadow under the valance above
  c += vec3(1.0, 0.55, 0.25) * 0.10 * smoothstep(0.55, 1.0, y) * (0.5 + 0.5 * diff);
  c *= mix(0.55, 1.0, smoothstep(0.0, 0.3, y));
  return c;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float W = uRes.x, H = uRes.y;
  float y = px.y / H;
  float side = px.x < W * 0.5 ? 0.0 : 1.0;
  // fold everything onto the left panel: the right one is its mirror (with its sway mirrored too)
  float x = side < 0.5 ? px.x : W - px.x;
  float sway = side < 0.5 ? uSway : -uSway;
  vec2 touch = vec2(side < 0.5 ? uTouch2.x : W - uTouch2.x, uTouch2.y);

  // the panel's inner edge: half the screen when closed, nothing when open; the hem swings further than the top
  float halfW = W * 0.5 * (1.0 - uOpen);
  float edge = halfW + sway * W * 0.06 * y * y + (1.0 - uOpen) * 2.0;
  vec4 outc = vec4(0.0);

  if (x < edge && edge > 0.5) {
    float u = x / edge;
    // the finger pushes the cloth: a bulge, and the folds around it pulled aside
    float g = exp(-dot(px - uTouch2, px - uTouch2) / (W * W * 0.012)) * uPress;
    // folds of uneven width, fanning a little towards the hem, breathing slowly
    float uw = u + 0.035 * sin(u * 13.0 + 1.7) + 0.02 * sin(u * 31.0 + 0.4) + 0.012 * sin(u * 7.0 + y * 2.5) * y;
    float phase = uw * FOLDS * 2.0 * PI + 0.7 * sin(y * 3.1 + u * 4.0) * y + g * 2.2 + uTime * 0.15 * (1.0 - uOpen) * sin(u * 9.0);
    // a fold is round at its crest and pinched in its valley, like hanging cloth
    float h = (sin(phase) + 0.25 * sin(2.0 * phase + 1.0)) * (0.7 + 0.3 * sin(u * 23.0 + y * 2.0));
    // the slope across: a fold's depth keeps pace with its width, so bunched cloth stays as round
    float depth = 0.32 + 0.22 * y;
    float sx = (cos(phase) + 0.5 * cos(2.0 * phase + 1.0)) * depth * 2.0 * PI;
    vec2 gp = (px - uTouch2) / (W * 0.11);
    vec3 n = normalize(vec3(-sx + gp.x * g * 1.5, 0.35 * cos(phase) * 0.3 + gp.y * g * 1.5, 1.0));
    vec3 c = shade(n, h, y);
    // gold trim down the inner edge
    float trim = smoothstep(edge - 11.0, edge - 9.0, x) * (1.0 - smoothstep(edge - 3.0, edge - 1.0, x));
    vec3 gold = mix(vec3(0.45, 0.30, 0.08), vec3(0.98, 0.82, 0.45), 0.5 + 0.5 * n.y + 0.4 * h);
    c = mix(c, gold * (0.6 + 0.5 * max(dot(n, normalize(vec3(-0.3, -0.5, 0.8))), 0.0)), trim);
    // the fringe at the hem: gold threads, swinging a little
    float fr = smoothstep(H - 18.0, H - 15.0, px.y);
    float thread = 0.5 + 0.5 * sin((x + sway * 6.0 * (px.y - H + 18.0)) * 1.3);
    c = mix(c, vec3(0.85, 0.66, 0.3) * (0.4 + 0.7 * thread), fr);
    outc = vec4(c, 1.0);
  } else if (x < edge + 40.0 && edge > 0.5) {
    // the shadow the panel throws onto the stage
    float a = 0.55 * (1.0 - (x - edge) / 40.0);
    outc = vec4(0.0, 0.0, 0.0, a * a);
  }

  // the valance: a swagged band across the top with a gold rope, lifting away as the curtains open
  float lift = smoothstep(0.75, 1.0, uOpen);
  float vh = H * 0.11 - lift * H * 0.16;
  float swags = 4.0;
  float sw = abs(sin(px.x / W * PI * swags));
  float bottom = vh + H * 0.03 * sw;
  if (px.y < bottom && vh > -H * 0.05) {
    float v = clamp(px.y / max(bottom, 1.0), 0.0, 1.0);
    float ph = v * 5.0 * PI + sw * 2.0;
    float hh = sin(ph);
    vec3 n = normalize(vec3(0.15 * cos(px.x / W * PI * swags * 2.0), -cos(ph) * 0.6, 1.0));
    vec3 c = shade(n, hh, 0.25 + v * 0.2);
    float rope = smoothstep(bottom - 9.0, bottom - 6.0, px.y) * (1.0 - smoothstep(bottom - 3.0, bottom, px.y));
    float twist = 0.5 + 0.5 * sin((px.x + px.y * 1.5) * 0.9);
    c = mix(c, vec3(0.92, 0.74, 0.36) * (0.5 + 0.6 * twist), rope);
    outc = vec4(c, 1.0);
  } else if (px.y < bottom + 22.0 && vh > -H * 0.05) {
    float a = 0.5 * (1.0 - (px.y - bottom) / 22.0);
    outc = vec4(outc.rgb * (1.0 - a * a), max(outc.a, a * a));
  }
  gl_FragColor = outc;
}
`;
