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

function spawn(moment: ConfettiMoment, w: number, h: number): P[] {
  const out: P[] = [];
  const mk = (o: Partial<P> & Pick<P, "x" | "y" | "vx" | "vy" | "shape" | "c">): P => ({ g: 0.25, drag: 0.985, s: rand(6, 11), r: rand(0, 6.28), vr: rand(-0.25, 0.25), life: 0, max: rand(110, 170), wob: rand(0, 6.28), ...o });
  if (moment === "signup") { // two cannons from the bottom corners, mixed shapes
    for (let i = 0; i < 110; i++) {
      const left = i % 2 === 0, a = (left ? rand(-80, -50) : rand(-130, -100)) * Math.PI / 180, v = rand(11, 20);
      out.push(mk({ x: left ? w * 0.08 : w * 0.92, y: h + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, shape: pick<Shape>(["rect", "rect", "circle", "star"]), c: pick(PAL.signup), max: rand(150, 210) }));
    }
  } else if (moment === "signin") { // soft streamer rain from the top
    for (let i = 0; i < 70; i++) out.push(mk({ x: rand(0, w), y: rand(-60, -8), vx: rand(-1, 1), vy: rand(2, 5), g: 0.05, shape: "streamer", c: pick(PAL.signin), s: rand(8, 14), max: rand(120, 170) }));
  } else if (moment === "profile") { // gold stars, radial burst from the centre
    for (let i = 0; i < 46; i++) {
      const a = rand(0, 6.28), v = rand(4, 11);
      out.push(mk({ x: w / 2, y: h * 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.18, shape: "star", c: pick(PAL.profile), s: rand(9, 16), max: rand(90, 130) }));
    }
  } else { // photo: pastel dots pop from the upper third, ring-shaped
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 6.28, v = rand(5, 9);
      out.push(mk({ x: w / 2, y: h * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.12, drag: 0.96, shape: "circle", c: pick(PAL.photo), s: rand(5, 9), max: rand(80, 120) }));
    }
  }
  return out;
}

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
  let ps = spawn(moment, w, h);
  const tick = () => {
    ctx.clearRect(0, 0, w, h);
    ps = ps.filter((p) => p.life < p.max && p.y < h + 40);
    for (const p of ps) {
      p.life++; p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx + Math.sin(p.life * 0.15 + p.wob) * 0.6; p.y += p.vy; p.r += p.vr;
      draw(ctx, p);
    }
    if (ps.length) requestAnimationFrame(tick); else cv.remove();
  };
  requestAnimationFrame(tick);
}
