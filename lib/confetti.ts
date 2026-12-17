// Tiny canvas confetti, no dependency. One overlay on <body>, one rAF loop, removed when the last piece lands.
// Each moment has its own look: shape, colours and where it sprays from. Skipped under prefers-reduced-motion.
export type ConfettiMoment = "signup" | "signin" | "profile" | "photo";

type Shape = "rect" | "circle" | "star" | "streamer";
type P = { x: number; y: number; vx: number; vy: number; g: number; drag: number; s: number; r: number; vr: number; c: string; shape: Shape; life: number; max: number; wob: number };

const PAL = {
  signup: ["#2DD4BF", "#5EEAD4", "#FDE68A", "#F9A8D4", "#A5B4FC", "#FFFFFF"],
  signin: ["#2DD4BF", "#99F6E4", "#E2E8F0", "#FFFFFF"],
  profile: ["#FDE68A", "#FCD34D", "#FFF7E0", "#F5D0A9"],
  photo: ["#F9A8D4", "#C4B5FD", "#93C5FD", "#86EFAC", "#FDBA74"],
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]!;

/** One wave of particles. `k` scales the count (phones get fewer). */
function spawn(moment: ConfettiMoment, w: number, h: number, wave: number, k: number): P[] {
  const out: P[] = [];
  const n = (x: number) => Math.round(x * k);
  const mk = (o: Partial<P> & Pick<P, "x" | "y" | "vx" | "vy" | "shape" | "c">): P => ({ g: 0.25, drag: 0.985, s: rand(6, 12), r: rand(0, 6.28), vr: rand(-0.25, 0.25), life: 0, max: rand(130, 200), wob: rand(0, 6.28), ...o });
  if (moment === "signup") { // wave 0-1: cannons from both bottom corners; wave 2: centre blast; wave 3: gold rain
    if (wave < 2) {
      for (let i = 0; i < n(110); i++) {
        const left = i % 2 === 0, a = (left ? rand(-85, -45) : rand(-135, -95)) * Math.PI / 180, v = rand(13, 24);
        out.push(mk({ x: left ? w * 0.06 : w * 0.94, y: h + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, shape: pick<Shape>(["rect", "rect", "circle", "star"]), c: pick(PAL.signup), max: rand(170, 240) }));
      }
    } else if (wave === 2) {
      for (let i = 0; i < n(90); i++) { const a = rand(0, 6.28), v = rand(5, 15); out.push(mk({ x: w / 2, y: h * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, g: 0.2, shape: pick<Shape>(["star", "circle", "rect"]), c: pick(PAL.signup), s: rand(7, 14) })); }
    } else {
      for (let i = 0; i < n(80); i++) out.push(mk({ x: rand(0, w), y: rand(-80, -10), vx: rand(-1.5, 1.5), vy: rand(2, 5), g: 0.07, shape: pick<Shape>(["rect", "streamer", "star"]), c: pick(["#FDE68A", "#FCD34D", "#FFFFFF", "#5EEAD4"]), max: rand(170, 230) }));
    }
  } else if (moment === "signin") { // streamers sweep in from the top, then a second softer rain, then a mint sparkle
    if (wave < 2) {
      for (let i = 0; i < n(90); i++) out.push(mk({ x: rand(0, w), y: rand(-80, -8), vx: rand(-1.2, 1.2), vy: rand(2.5, 6), g: 0.06, shape: pick<Shape>(["streamer", "streamer", "rect"]), c: pick(PAL.signin), s: rand(8, 16), max: rand(150, 210) }));
    } else {
      for (let i = 0; i < n(36); i++) { const a = rand(0, 6.28), v = rand(3, 8); out.push(mk({ x: w / 2, y: h * 0.28, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.1, shape: "star", c: pick(["#2DD4BF", "#99F6E4", "#FFFFFF"]), s: rand(8, 13), max: rand(80, 120) })); }
    }
  } else if (moment === "profile") { // gold star bursts from the centre, then from both upper corners
    const origins = wave === 0 ? [[w / 2, h * 0.42]] : wave === 1 ? [[w * 0.2, h * 0.3], [w * 0.8, h * 0.3]] : [[w / 2, h * 0.5]];
    for (const [ox, oy] of origins as [number, number][]) {
      for (let i = 0; i < n(wave === 2 ? 50 : 46); i++) { const a = rand(0, 6.28), v = rand(4, wave === 2 ? 14 : 11); out.push(mk({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.18, shape: pick<Shape>(["star", "star", "circle"]), c: pick(PAL.profile), s: rand(9, 17), max: rand(100, 150) })); }
    }
  } else { // photo: expanding pastel rings, three in a row
    const count = n(64), speed = 5 + wave * 2.2;
    for (let i = 0; i < count; i++) { const a = (i / count) * 6.28 + wave * 0.2; out.push(mk({ x: w / 2, y: h * 0.32, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, g: 0.1, drag: 0.955, shape: wave === 1 ? "star" : "circle", c: PAL.photo[(i + wave) % PAL.photo.length]!, s: rand(5, 10), max: rand(90, 130) })); }
  }
  return out;
}

const WAVES: Record<ConfettiMoment, number[]> = { signup: [0, 260, 620, 1000], signin: [0, 320, 760], profile: [0, 280, 640], photo: [0, 240, 480] };

function draw(ctx: CanvasRenderingContext2D, p: P) {
  const fade = Math.max(0, Math.min(1, (p.max - p.life) / 30));
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.r);
  ctx.fillStyle = p.c;
  if (p.shape === "circle") { ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, 6.28); ctx.fill(); }
  else if (p.shape === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const rad = i % 2 ? p.s * 0.22 : p.s * 0.55, a = (i * Math.PI) / 5; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
    ctx.closePath(); ctx.fill();
  } else if (p.shape === "streamer") { ctx.fillRect(-1.5, -p.s, 3, p.s * 2); }
  else ctx.fillRect(-p.s / 2, -p.s / 3, p.s, (p.s * 2) / 3);
  ctx.restore();
}

export function confetti(moment: ConfettiMoment): void {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = window.innerWidth, h = window.innerHeight;
  const cv = document.createElement("canvas");
  cv.width = w * dpr; cv.height = h * dpr;
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:200";
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  document.body.appendChild(cv);
  const k = w < 640 ? 0.6 : 1;
  const waves = WAVES[moment];
  let ps: P[] = [];
  let spawned = 0;
  const t0 = performance.now();
  const tick = (now: number) => {
    while (spawned < waves.length && now - t0 >= waves[spawned]!) ps.push(...spawn(moment, w, h, spawned++, k));
    ctx.clearRect(0, 0, w, h);
    ps = ps.filter((p) => p.life < p.max && p.y < h + 40);
    for (const p of ps) {
      p.life++; p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx + Math.sin(p.life * 0.15 + p.wob) * 0.6; p.y += p.vy; p.r += p.vr;
      draw(ctx, p);
    }
    if (ps.length || spawned < waves.length) requestAnimationFrame(tick); else cv.remove();
  };
  requestAnimationFrame(tick);
}
