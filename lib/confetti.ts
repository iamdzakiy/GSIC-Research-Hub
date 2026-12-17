// Tiny canvas confetti, no dependency. One overlay on <body>, one rAF loop, removed when the last piece lands.
// Each moment has its own look: shape, colours and where it sprays from. Skipped under prefers-reduced-motion.
export type ConfettiMoment = "signup" | "signin" | "profile" | "photo" | "event" | "waitlist" | "post" | "match" | "sent" | "saved" | "welcome";

type Shape = "rect" | "circle" | "star" | "streamer" | "heart";
type P = { x: number; y: number; vx: number; vy: number; g: number; drag: number; s: number; r: number; vr: number; c: string; shape: Shape; life: number; max: number; wob: number };

const PAL = {
  signup: ["#2DD4BF", "#5EEAD4", "#FDE68A", "#F9A8D4", "#A5B4FC", "#FFFFFF"],
  signin: ["#2DD4BF", "#99F6E4", "#E2E8F0", "#FFFFFF"],
  profile: ["#FDE68A", "#FCD34D", "#FFF7E0", "#F5D0A9"],
  event: ["#2DD4BF", "#FDE68A", "#FFFFFF", "#A5B4FC", "#F9A8D4"],
  waitlist: ["#A5B4FC", "#C7D2FE", "#FFFFFF"],
  post: ["#2DD4BF", "#5EEAD4", "#FDBA74", "#FFFFFF"],
  match: ["#F9A8D4", "#FDA4AF", "#FDE68A", "#FFFFFF"],
  sent: ["#93C5FD", "#BFDBFE", "#FFFFFF"],
  saved: ["#FDE68A", "#FCD34D"],
  welcome: ["#2DD4BF", "#99F6E4", "#FDE68A", "#FFFFFF", "#A5B4FC"],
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
  } else if (moment === "event") { // ticket confetti: fountain from the bottom centre, side cannons, then a golden shower
    if (wave === 0) {
      for (let i = 0; i < n(130); i++) { const a = rand(-110, -70) * Math.PI / 180, v = rand(15, 27); out.push(mk({ x: w / 2, y: h + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, shape: pick<Shape>(["rect", "rect", "circle", "star"]), c: pick(PAL.event), max: rand(190, 250) })); }
    } else if (wave === 1) {
      for (let i = 0; i < n(100); i++) { const left = i % 2 === 0, a = (left ? rand(-60, -25) : rand(-155, -120)) * Math.PI / 180, v = rand(14, 24); out.push(mk({ x: left ? -6 : w + 6, y: h * 0.75, vx: Math.cos(a) * v, vy: Math.sin(a) * v, shape: pick<Shape>(["rect", "star", "circle"]), c: pick(PAL.event) })); }
    } else {
      for (let i = 0; i < n(90); i++) out.push(mk({ x: rand(0, w), y: rand(-90, -10), vx: rand(-1.5, 1.5), vy: rand(2, 5), g: 0.07, shape: pick<Shape>(["rect", "streamer", "star"]), c: pick(["#FDE68A", "#FCD34D", "#FFFFFF", "#2DD4BF"]), max: rand(180, 240) }));
    }
  } else if (moment === "waitlist") { // gentle: slow lavender dots drifting down
    for (let i = 0; i < n(60); i++) out.push(mk({ x: rand(0, w), y: rand(-60, -8), vx: rand(-0.8, 0.8), vy: rand(1.5, 3.5), g: 0.03, shape: "circle", c: pick(PAL.waitlist), s: rand(5, 10), max: rand(160, 220) }));
  } else if (moment === "post") { // launch: a column shoots up from the bottom centre and fans out
    for (let i = 0; i < n(110); i++) { const a = rand(-100, -80) * Math.PI / 180, v = rand(18, 30); out.push(mk({ x: w / 2 + rand(-20, 20), y: h + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.3, shape: pick<Shape>(["rect", "circle", "star"]), c: pick(PAL.post), max: rand(170, 230) })); }
  } else if (moment === "match") { // hearts float up from the whole width
    for (let i = 0; i < n(55); i++) out.push(mk({ x: rand(0, w), y: h + 10, vx: rand(-1.2, 1.2), vy: rand(-9, -4.5), g: -0.01, drag: 0.992, shape: "heart", c: pick(PAL.match), s: rand(12, 22), vr: rand(-0.04, 0.04), r: rand(-0.4, 0.4), max: rand(150, 210) }));
  } else if (moment === "sent") { // paper-plane streaks fly off to the upper right
    for (let i = 0; i < n(50); i++) { const a = rand(-70, -20) * Math.PI / 180, v = rand(10, 20); out.push(mk({ x: rand(0, w * 0.4), y: h * 0.85, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.05, shape: pick<Shape>(["streamer", "circle"]), c: pick(PAL.sent), s: rand(8, 14), max: rand(80, 120) })); }
  } else if (moment === "welcome") { // greeting: two small side bursts, then sparkles drifting down from the top
    if (wave === 0) {
      for (let i = 0; i < n(70); i++) { const left = i % 2 === 0, a = (left ? rand(-75, -40) : rand(-140, -105)) * Math.PI / 180, v = rand(12, 20); out.push(mk({ x: left ? w * 0.1 : w * 0.9, y: h * 0.9, vx: Math.cos(a) * v, vy: Math.sin(a) * v, shape: pick<Shape>(["rect", "circle", "star"]), c: pick(PAL.welcome), max: rand(150, 210) })); }
    } else {
      for (let i = 0; i < n(60); i++) out.push(mk({ x: rand(0, w), y: rand(-70, -8), vx: rand(-1, 1), vy: rand(1.8, 4), g: 0.05, shape: pick<Shape>(["star", "circle", "streamer"]), c: pick(PAL.welcome), s: rand(7, 13), max: rand(160, 220) }));
    }
  } else if (moment === "saved") { // tiny pop of gold stars
    for (let i = 0; i < n(22); i++) { const a = rand(0, 6.28), v = rand(3, 7); out.push(mk({ x: w / 2, y: h * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: 0.14, shape: "star", c: pick(PAL.saved), s: rand(8, 13), max: rand(60, 90) })); }
  } else { // photo: expanding pastel rings, three in a row
    const count = n(64), speed = 5 + wave * 2.2;
    for (let i = 0; i < count; i++) { const a = (i / count) * 6.28 + wave * 0.2; out.push(mk({ x: w / 2, y: h * 0.32, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, g: 0.1, drag: 0.955, shape: wave === 1 ? "star" : "circle", c: PAL.photo[(i + wave) % PAL.photo.length]!, s: rand(5, 10), max: rand(90, 130) })); }
  }
  return out;
}

const WAVES: Record<ConfettiMoment, number[]> = { welcome: [0, 280, 700], event: [0, 220, 560], waitlist: [0], post: [0, 200], match: [0, 300, 650], sent: [0, 160], saved: [0], signup: [0, 260, 620, 1000], signin: [0, 320, 760], profile: [0, 280, 640], photo: [0, 240, 480] };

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
  } else if (p.shape === "heart") { const q = p.s / 2; ctx.beginPath(); ctx.moveTo(0, q * 0.9); ctx.bezierCurveTo(-q * 1.6, -q * 0.2, -q * 0.7, -q * 1.3, 0, -q * 0.4); ctx.bezierCurveTo(q * 0.7, -q * 1.3, q * 1.6, -q * 0.2, 0, q * 0.9); ctx.fill();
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
