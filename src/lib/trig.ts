/**
 * Sine and cosine rounded to 6 decimals, for SVG drawn on the server and hydrated in the
 * browser: Node and Chrome can disagree on the last digit of Math.sin/cos (33.860110532511925
 * against 33.86011053251191), which React reports as a mismatched attribute.
 */
export const sin = (a: number) => Math.round(Math.sin(a) * 1e6) / 1e6;
export const cos = (a: number) => Math.round(Math.cos(a) * 1e6) / 1e6;
