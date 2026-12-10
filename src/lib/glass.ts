/**
 * The macro cylinders, drawn the way the app draws them (lib/widgets/satiety_engine_widget.dart, _LiquidPainter):
 * the back of the glass vessel, a living liquid column with bubbles and a meniscus, then the front glass optics.
 * Everything is drawn in the app's own 52 x 190 coordinate space and scaled to fit.
 */
const W = 52;
const H = 190;

type RGB = [number, number, number];

export interface Cylinder {
  el: HTMLCanvasElement;
  /** 0 to 1: how full. */
  progress: number;
  /** How much the surface is sloshing (0 to 1), while filling. */
  surge: number;
}

const cylinders: Cylinder[] = [];
let phase = 0;
let running = false;

const isDark = () => document.documentElement.dataset.theme === 'dark';
const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r},${g},${b},${a})`;
const white = (a: number) => `rgba(255,255,255,${a})`;
const black = (a: number) => `rgba(0,0,0,${a})`;
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t].map(Math.round) as RGB;

/** The cylinder's colour, read from the theme (its CSS --c). */
function colourOf(el: HTMLElement): RGB {
  const m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [110, 143, 102];
}

function draw(c: Cylinder) {
  const canvas = c.el;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth;
  if (!cssW) return;
  const cssH = (cssW * H) / W;
  if (canvas.width !== Math.round(cssW * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }
  const k = (cssW * dpr) / W;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const dark = isDark();
  const colour = colourOf(canvas);

  ctx.save();
  roundRect(ctx, 0, 0, W, H, 24.8);
  ctx.clip();
  backGlass(ctx, dark, colour);
  if (c.progress > 0.001) liquid(ctx, dark, colour, c);
  frontGlass(ctx, dark);
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function linear(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

function backGlass(ctx: CanvasRenderingContext2D, dark: boolean, colour: RGB) {
  // Cylindrical depth shading across the hollow inner wall.
  ctx.fillStyle = linear(ctx, 0, 0, W, 0, dark
    ? [[0, white(0.1)], [0.24, black(0.16)], [0.74, black(0.08)], [1, white(0.12)]]
    : [[0, rgba(hex('#9EB4AA'), 0.24)], [0.24, white(0.55)], [0.74, rgba(hex('#EAF2EE'), 0.45)], [1, rgba(hex('#8AA398'), 0.22)]]);
  ctx.fillRect(0, 0, W, H);

  // The chamber's colour, refracted in the thick glass base.
  ctx.fillStyle = linear(ctx, 0, H, 0, H - 46, [[0, rgba(colour, dark ? 0.18 : 0.12)], [1, rgba(colour, 0)]]);
  ctx.fillRect(0, H - 46, W, 46);

  // The rear of the top lip (an open, hollow cylinder).
  ctx.beginPath();
  ctx.ellipse(W / 2, 12.5, (W - 10) / 2, 5.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = dark ? white(0.06) : rgba(hex('#8AA398'), 0.1);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = dark ? white(0.16) : rgba(hex('#6B857A'), 0.24);
  ctx.stroke();

  // The thick curved glass floor.
  ctx.beginPath();
  ctx.ellipse(W / 2, H - 16, (W - 12) / 2, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = dark ? white(0.08) : white(0.65);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(W / 2, H - 16, (W - 12) / 2, 6, 0, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.strokeStyle = dark ? white(0.24) : rgba(hex('#7B948A'), 0.3);
  ctx.stroke();
}

function liquid(ctx: CanvasRenderingContext2D, _dark: boolean, colour: RGB, c: Cylinder) {
  const visual = Math.min(1, Math.max(0, c.progress));
  const fillHeight = H * visual * 0.9;
  const topY = H - fillHeight;
  const edgeDamp = Math.min(1, visual / 0.08);
  const amp = (visual >= 1 ? 2.8 : 3.6) * (1 + c.surge * 0.85) * edgeDamp;
  const water = mix(colour, hex('#D7F3FF'), 0.22);

  const surfaceY = (x: number, shift: number) => {
    const nx = x / W;
    return topY + Math.sin(nx * 1.7 * Math.PI + phase + shift) * amp + Math.sin(nx * 3.1 * Math.PI + phase * 0.85 + shift) * amp * 0.35;
  };
  const fillPath = (shift: number) => {
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, surfaceY(0, shift));
    for (let x = 1; x <= W; x++) ctx.lineTo(x, surfaceY(x, shift));
    ctx.lineTo(W, H);
    ctx.closePath();
  };

  // A second, offset surface behind: the liquid's depth.
  fillPath(Math.PI / 2);
  ctx.fillStyle = rgba(water, 0.2);
  ctx.fill();

  fillPath(0);
  ctx.fillStyle = linear(ctx, 0, H, 0, topY, [[0, rgba(water, 0.82)], [0.55, rgba(water, 0.52)], [1, rgba(mix(water, [255, 255, 255], 0.35), 0.3)]]);
  ctx.fill();

  bubbles(ctx, topY, fillHeight);

  // The bright meniscus line.
  ctx.beginPath();
  ctx.moveTo(0, surfaceY(0, 0));
  for (let x = 1; x <= W; x++) ctx.lineTo(x, surfaceY(x, 0));
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = white(0.85);
  ctx.stroke();
}

function bubbles(ctx: CanvasRenderingContext2D, topY: number, fillHeight: number) {
  const travel = fillHeight - 20;
  if (travel <= 12) return;
  for (let i = 0; i < 5; i++) {
    const speed = 0.18 + i * 0.05;
    const v = phase * speed / (2 * Math.PI) + i * 0.23;
    const t = v - Math.floor(v);
    const fade = Math.sin(t * Math.PI);
    if (fade <= 0.04) continue;
    const x = W * (0.24 + ((i * 0.13) % 0.52)) + Math.sin(phase * 0.6 + i) * 2.2;
    const y = H - 12 - t * travel;
    if (y < topY + 6) continue;
    const r = 1.3 + (i % 3) * 0.45;
    const a = 0.22 + fade * 0.35;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = white(a);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - r * 0.25, y - r * 0.28, r * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = white(a * 0.9);
    ctx.fill();
  }
}

function frontGlass(ctx: CanvasRenderingContext2D, dark: boolean) {
  // Etched graduation marks at 25, 50 and 75%.
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  ctx.strokeStyle = dark ? white(0.22) : rgba(hex('#567066'), 0.24);
  for (const frac of [0.25, 0.5, 0.75]) {
    const y = H - H * 0.9 * frac;
    const len = frac === 0.5 ? 9 : 5.5;
    ctx.beginPath();
    ctx.moveTo(W - 5 - len, y);
    ctx.lineTo(W - 5, y);
    ctx.stroke();
  }

  // The main curved light streak on the left wall.
  ctx.fillStyle = linear(ctx, 5.5, 0, 5.5 + W * 0.2, 0, [[0, white(dark ? 0.34 : 0.86)], [0.45, white(dark ? 0.14 : 0.42)], [1, white(0)]]);
  roundRect(ctx, 5.5, 18, W * 0.2, H - 36, 8);
  ctx.fill();

  // A crisp edge reflection on the right inner wall.
  ctx.fillStyle = linear(ctx, 0, 22, 0, H - 22, [[0, white(0)], [0.2, white(dark ? 0.22 : 0.62)], [0.8, white(dark ? 0.16 : 0.45)], [1, white(0)]]);
  roundRect(ctx, W - 7.5, 22, 3, H - 44, 2);
  ctx.fill();

  // The bright front of the top rim.
  ctx.beginPath();
  ctx.ellipse(W / 2, 12.5, (W - 10) / 2, 5.5, 0, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = white(dark ? 0.34 : 0.85);
  ctx.stroke();

  // The inner rim, catching light.
  ctx.lineWidth = 1;
  ctx.strokeStyle = linear(ctx, 0, 0, W, H, [[0, white(dark ? 0.36 : 0.85)], [0.5, white(0.05)], [1, white(dark ? 0.22 : 0.55)]]);
  roundRect(ctx, 0.8, 0.8, W - 1.6, H - 1.6, 24);
  ctx.stroke();
}

function tick() {
  if (!running) return;
  phase += 0.05;
  for (const c of cylinders) draw(c);
  requestAnimationFrame(tick);
}

/** Sets up every cylinder on the page, full (the finished state) until the film animates them. */
export function initCylinders(): Cylinder[] {
  for (const el of document.querySelectorAll<HTMLCanvasElement>('canvas[data-cylinder]')) {
    if (cylinders.some((c) => c.el === el)) continue;
    const c: Cylinder = { el, progress: Number(el.dataset.fill ?? 0), surge: 0 };
    (el as HTMLCanvasElement & { cylinder?: Cylinder }).cylinder = c;
    cylinders.push(c);
    draw(c);
  }
  // Redraw on theme change and resize; keep the liquid alive only while visible and motion is welcome.
  new MutationObserver(() => cylinders.forEach(draw)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', () => cylinders.forEach(draw), { passive: true });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && cylinders.length) {
    new IntersectionObserver((entries) => {
      const any = entries.some((e) => e.isIntersecting);
      if (any && !running) {
        running = true;
        tick();
      } else if (!any) running = false;
    }).observe(cylinders[0].el.closest('[data-film]') ?? cylinders[0].el);
  }
  return cylinders;
}
