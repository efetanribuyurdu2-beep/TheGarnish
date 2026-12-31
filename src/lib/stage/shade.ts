/**
 * The shadow a glass throws on the bar: its own outline in black, soft, darker towards its foot. Painted once for each
 * picture, small (a third of the size it is laid out at), instead of asking the browser to blur a large picture whenever
 * the light changes.
 */
const made = new Map<string, HTMLCanvasElement>();
const SMALL = 3;
/** blur's radius in px of the layout */
const SOFT = 7;

export function shade(cast: HTMLCanvasElement, url: string, img: HTMLImageElement, w: number, h: number) {
  const s = made.get(url) ?? paint(img, w, h);
  if (!s) return;
  made.set(url, s);
  cast.width = s.width;
  cast.height = s.height;
  cast.getContext("2d")?.drawImage(s, 0, 0);
}
function paint(img: HTMLImageElement, w: number, h: number): HTMLCanvasElement | null {
  const W = Math.max(1, Math.round(w / SMALL));
  const H = Math.max(1, Math.round(h / SMALL));
  const sheet = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return c;
  };
  const a = sheet();
  const x = a.getContext("2d");
  const b = sheet();
  const y = b.getContext("2d");
  if (!x || !y) return null;
  x.drawImage(img, 0, 0, W, H);
  x.globalCompositeOperation = "source-in";
  x.fillRect(0, 0, W, H);
  // a bell curve along the width, then along the height, laid from shifted copies
  const r = SOFT / SMALL;
  const steps = [-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8];
  const bell = steps.map((k) => Math.exp((-k * k) / 2));
  const all = bell.reduce((p, q) => p + q, 0);
  const smear = (from: HTMLCanvasElement, to: CanvasRenderingContext2D, dx: number, dy: number) => {
    to.globalCompositeOperation = "copy";
    steps.forEach((k, i) => {
      to.globalAlpha = bell[i] / all;
      to.drawImage(from, k * dx, k * dy);
      to.globalCompositeOperation = "lighter";
    });
  };
  smear(a, y, r, 0);
  smear(b, x, 0, r);
  x.globalAlpha = 1;
  x.globalCompositeOperation = "destination-in";
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.08, "rgba(0,0,0,0)");
  g.addColorStop(0.9, "#000");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  return a;
}
