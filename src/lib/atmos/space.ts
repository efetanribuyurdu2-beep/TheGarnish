/**
 * Cosmos: the flashlight. The page goes dark and becomes the sky; where the finger (or the mouse) points, a beam
 * shows what the dark hides: denser stars, the colours of a nebula, the dust the light falls through. Outside the
 * beam only the brightest stars remain. The constellations are drawn over it in SVG (Flashlight.tsx).
 */
export const SPACE = `
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uBeam2;    // the beam's centre in canvas pixels, y down
uniform float uRadius;  // the beam's radius in canvas pixels
uniform float uOpen;    // 0..1: the dark coming down, and lifting again

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + 11.0; a *= 0.5; }
  return v;
}
// one layer of stars: a star in some cells of a grid, at a random place in its cell, twinkling
float stars(vec2 p, float cell, float keep, float t) {
  vec2 g = floor(p / cell);
  vec2 f = fract(p / cell) - 0.5;
  float h = hash(g);
  if (h < keep) return 0.0;
  vec2 o = vec2(hash(g + 1.7), hash(g + 9.1)) - 0.5;
  float d = length((f - o * 0.7) * cell);
  float tw = 0.65 + 0.35 * sin(t * (1.0 + 3.0 * hash(g + 4.4)) + h * 40.0);
  return exp(-d * d * 0.9) * tw * (0.4 + 0.6 * hash(g + 2.3));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float s = min(uRes.x, uRes.y);
  vec2 q = px / s;
  float d = length(px - uBeam2);
  // the beam: full inside, a soft edge, the faint halo of light in dust beyond it
  float beam = smoothstep(uRadius, uRadius * 0.35, d);
  float halo = exp(-d / (uRadius * 1.6)) * 0.35;
  float seen = max(beam, halo * 0.5);

  vec3 col = vec3(0.004, 0.006, 0.02);
  // the nebula: violet and rose clouds with a cold blue edge, slowly drifting
  float n = fbm(q * 2.2 + vec2(uTime * 0.01, 0.0));
  float m = fbm(q * 4.5 - vec2(0.0, uTime * 0.015) + n);
  vec3 neb = mix(vec3(0.24, 0.13, 0.55), vec3(0.8, 0.27, 0.58), m) * smoothstep(0.3, 0.8, n);
  neb += vec3(0.25, 0.75, 1.0) * smoothstep(0.58, 0.9, m) * 0.45;
  col += neb * (0.05 + 1.5 * seen);

  // stars: the brightest everywhere, the rest only in the light
  float bright = stars(px, 46.0, 0.93, uTime);
  float mid = stars(px + 13.0, 17.0, 0.8, uTime);
  float faint = stars(px + 5.0, 7.0, 0.7, uTime * 0.7);
  col += vec3(0.9, 0.93, 1.0) * bright * (0.5 + 0.8 * seen);
  col += vec3(0.85, 0.9, 1.0) * mid * seen * 1.3;
  col += vec3(0.8, 0.85, 1.0) * faint * beam * 0.9;
  // the light itself: warm white in the dust, brightest at its heart
  col += vec3(1.0, 0.95, 0.85) * (beam * 0.05 + halo * 0.04 + exp(-d * d / (uRadius * uRadius * 0.08)) * 0.05);

  float a = uOpen;
  gl_FragColor = vec4(col * a, a);
}
`;
