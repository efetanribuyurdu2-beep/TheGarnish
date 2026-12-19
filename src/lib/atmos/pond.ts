/**
 * Boreal: a still northern lake at the foot of the screen. The aurora hangs in it upside down, mirrored and soft;
 * a touch (or a flake landing now and then) starts rings that bend the reflection and catch the light.
 * Ripples are worked out in the shader from up to DROPS rings (where, when, how hard): no simulation texture, so it
 * runs on WebGL 1 everywhere. Drawn premultiplied, so above the water line the world's own backdrop shows.
 */
export const DROPS = 12;

export const POND = `
uniform vec2 uRes;
uniform float uTime;
uniform float uTop;      // the water line, from the canvas's top (0..1)
uniform vec3 uDrops3[${DROPS}]; // x, y in canvas pixels (y down), start time (negative: unused)
uniform float uPower1[${DROPS}];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}

// the aurora as it hangs in the sky: curtains of light, swaying slowly; q.x across, q.y up from the horizon
vec3 aurora(vec2 q, float t) {
  vec3 col = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float base = 0.30 + 0.16 * fk + 0.07 * sin(q.x * (1.1 + 0.4 * fk) + t * (0.05 + 0.02 * fk) + fk * 2.1) + 0.06 * (fbm(vec2(q.x * 1.6 + fk * 3.0, t * 0.03)) - 0.5);
    float d = q.y - base;
    // a curtain: bright at its lower hem, fading upwards, folded by vertical rays
    float hem = smoothstep(-0.015, 0.02, d) * exp(-max(d, 0.0) * (7.0 - 1.5 * fk));
    float rays = 0.45 + 0.55 * fbm(vec2(q.x * 11.0 + fk * 9.0 + t * 0.08, q.y * 1.2));
    vec3 tint = k == 0 ? vec3(0.50, 0.89, 0.77) : (k == 1 ? vec3(0.72, 0.83, 1.0) : vec3(0.79, 0.65, 1.0));
    col += tint * hem * rays * (0.9 - 0.2 * fk);
  }
  return col;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); // y down, as the page
  vec2 uv = px / uRes;
  float s = min(uRes.x, uRes.y);
  float top = uTop * uRes.y;
  if (px.y < top - 2.0) { gl_FragColor = vec4(0.0); return; }

  // the surface: the slope of every ring, summed
  vec2 slope = vec2(0.0);
  float glint = 0.0;
  for (int i = 0; i < ${DROPS}; i++) {
    vec3 d = uDrops3[i];
    if (d.z < 0.0) continue;
    float age = uTime - d.z;
    if (age < 0.0 || age > 6.0) continue;
    vec2 v = px - d.xy;
    v.y *= 2.4; // seen at a low angle: rings are ellipses
    float r = length(v) / s;
    float front = age * 0.16;
    float x = (r - front) * 60.0;
    float env = exp(-x * x * 0.05) * exp(-age * 0.75) * uPower1[i] * smoothstep(0.0, 0.25, age);
    float w = cos(x) * env;
    slope += normalize(v + 0.0001) * w;
    glint += max(0.0, sin(x)) * env;
  }

  // depth below the water line, 0 at the shore, 1 at the screen's foot
  float depth = clamp((px.y - top) / max(1.0, uRes.y - top), 0.0, 1.0);
  // the reflection: the sky seen in the water, mirrored, shortened by the angle, bent by the rings and a slow swell
  float swell = (fbm(vec2(uv.x * 3.0, depth * 9.0 - uTime * 0.12)) - 0.5) * 0.025;
  vec2 q = vec2(uv.x * (uRes.x / s) * 1.3 + slope.x * 0.05 + swell, depth * 0.9 + slope.y * 0.05);
  vec3 sky = aurora(q, uTime);
  float fres = mix(0.35, 0.85, depth); // a lake reflects more of the sky towards the viewer's feet... and less near the shore
  vec3 water = vec3(0.008, 0.026, 0.05) + vec3(0.015, 0.04, 0.06) * (1.0 - depth);
  vec3 col = water + sky * 0.95 * fres;
  // the stars, mirrored: points that tremble with the rings
  vec2 sp = (px + slope * 9.0) / 3.0;
  float star = step(0.9965, hash(floor(sp))) * (0.5 + 0.5 * sin(uTime * 2.0 + hash(floor(sp) + 3.0) * 30.0));
  col += vec3(0.85, 0.92, 1.0) * star * 0.5 * (1.0 - depth * 0.5);
  // light caught on the rings' crests, and the line of the far shore
  col += vec3(0.80, 0.93, 1.0) * glint * 0.55;
  col += vec3(0.6, 0.85, 0.95) * exp(-(px.y - top) * 0.35) * 0.18;
  // fade in at the water line so it meets the backdrop's shore softly
  float a = smoothstep(top - 2.0, top + 26.0, px.y) * 0.92;
  gl_FragColor = vec4(col * a, a);
}
`;
