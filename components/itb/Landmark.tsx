// Line-and-fill drawings of the ITB Ganesha campus, one per stop of the walk. Every scene shares a 400 x 300 frame with the ground at y = 262, so scenes placed side by side read as one street.
// Colour comes from tokens. Movement is CSS only (.lm-* in globals.css), transform, opacity and dash offset, and stops under reduced motion.
import type { PlaceId } from "@/lib/itb-facts";
import { cn } from "@/lib/cn";

const c = { sky: "rgb(var(--navy-700))", wall: "rgb(var(--navy-800))", line: "rgb(var(--mint-300))", soft: "rgb(var(--logo-periwinkle))", roof: "rgb(var(--brand-700))", roof2: "rgb(var(--brand-800))", mint: "rgb(var(--mint-400))", mint2: "rgb(var(--mint-700))", cream: "rgb(var(--cream-200))", cream2: "rgb(var(--cream-300))", glass: "rgb(var(--brand-500))", glass2: "rgb(var(--brand-400))", stone: "rgb(var(--ink-3))", white: "rgb(var(--mint-50))", red: "rgb(var(--danger-500))", orange: "rgb(var(--warning-500))" };
const G = 262;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Tree({ x, s = 1, d = 0 }: { x: number; s?: number; d?: number }) {
  return (
    <g transform={`translate(${x} ${G}) scale(${s})`}>
      <path d="M0 0 V-38 M0 -22 L-9 -34 M0 -28 L8 -38" stroke={c.stone} strokeWidth={4} />
      <g className="lm-sway" style={{ animationDelay: `${d}s` }}>
        <path d="M-30 -40 a18 18 0 0 1 10 -26 a22 22 0 0 1 40 -4 a17 17 0 0 1 8 32 q-30 8 -58 -2z" fill={c.mint2} stroke={c.line} strokeWidth={1.5} />
        <path d="M-14 -52 q8 -8 18 -4 M4 -44 q8 -6 14 -2" stroke={c.line} strokeWidth={1.2} opacity={0.7} />
      </g>
    </g>
  );
}
const Cloud = ({ x, y, d = 0 }: { x: number; y: number; d?: number }) => <path className="lm-drift" style={{ animationDelay: `${d}s` }} d={`M${x} ${y} h54 a9 9 0 0 0 -6 -16 a15 15 0 0 0 -28 -5 a11 11 0 0 0 -20 21z`} fill={c.soft} opacity={0.22} />;
const Birds = ({ x, y }: { x: number; y: number }) => <g className="lm-fly" stroke={c.white} strokeWidth={1.6} opacity={0.8}><path d={`M${x} ${y} q5 -6 9 0 q5 -6 9 0`} /><path d={`M${x + 26} ${y - 11} q4 -5 7 0 q4 -5 7 0`} /></g>;
const Ground = () => <path d={`M0 ${G} H400`} stroke={c.line} strokeWidth={2} />;
const Mountain = ({ y = 150, o = 0.55 }: { y?: number; o?: number }) => <path d={`M-10 ${y + 62} L92 ${y + 8} Q108 ${y - 2} 132 ${y + 1} L268 ${y - 3} Q290 ${y - 4} 304 ${y + 8} L410 ${y + 58} V${G} H-10z`} fill={c.roof2} opacity={o} />;

/** Stone columns, the signature of the two halls and the twin labs. */
const Columns = ({ x, y, n, gap, h, w = 7 }: { x: number; y: number; n: number; gap: number; h: number; w?: number }) => (
  <g>{range(n).map((i) => <g key={i}><rect x={x + i * gap} y={y} width={w} height={h} fill={c.stone} /><path d={`M${x + i * gap} ${y + h * 0.35} h${w * 0.6} M${x + i * gap + w * 0.4} ${y + h * 0.62} h${w * 0.6}`} stroke={c.wall} strokeWidth={1.2} /></g>)}</g>
);

function Gerbang() {
  const flowers: [number, number][] = [[62, 168], [74, 160], [88, 166], [98, 156], [111, 164], [70, 176], [104, 174], [292, 164], [304, 156], [316, 166], [328, 158], [340, 168], [298, 176], [330, 175]];
  return (<>
    <Mountain y={118} /><Cloud x={40} y={86} /><Cloud x={286} y={66} d={-9} /><Birds x={176} y={84} />
    <path d={`M150 ${G} L188 205 H212 L250 ${G}z`} fill={c.soft} opacity={0.25} />
    <path d={`M0 ${G} V214 H56 M400 ${G} V214 H344`} stroke={c.soft} strokeWidth={2} />
    <g stroke={c.soft} strokeWidth={1.6}>{range(5).map((i) => <path key={i} d={`M${8 + i * 11} 214 V${G} M${392 - i * 11} 214 V${G}`} />)}</g>
    {[56, 286].map((x) => <g key={x}><rect x={x} y={178} width={58} height={84} fill={c.wall} stroke={c.line} strokeWidth={2} /><path d={`M${x} 200 h58 M${x} 222 h58 M${x} 242 h58 M${x + 20} 178 v22 M${x + 40} 200 v22 M${x + 14} 222 v20 M${x + 36} 242 v20`} stroke={c.stone} strokeWidth={1.4} /></g>)}
    <path d="M52 178 q32 -26 66 0z M282 178 q32 -26 66 0z" fill={c.mint2} />
    <g className="lm-sway">{flowers.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 4.5 : 6} fill={i % 2 ? c.glass2 : c.orange} />)}</g>
    <g stroke={c.line} strokeWidth={2}><path d={`M118 ${G} V198 M282 ${G} V198`} />{range(4).map((i) => <path key={i} d={`M${126 + i * 9} ${G} V206 M${274 - i * 9} ${G} V206`} strokeWidth={1.4} />)}<path d="M118 206 H156 M282 206 H244" strokeWidth={1.4} /></g>
    <g><path d={`M200 ${G} V196`} stroke={c.line} strokeWidth={4} /><circle cx={200} cy={182} r={17} fill={c.white} stroke={c.mint} strokeWidth={3} /><path d="M200 182 V171" stroke={c.wall} strokeWidth={2.4} /><path className="lm-hand" d="M200 182 H209" stroke={c.wall} strokeWidth={2.4} style={{ transformOrigin: "200px 182px" }} /></g>
  </>);
}

/** The long saddle roofs of both halls: a high ridge with raised ends over a wide lower eave. */
const HallRoof = () => (<>
  <path d="M30 146 Q200 188 370 146 L346 196 H54z" fill={c.roof} stroke={c.line} strokeWidth={2} />
  <path d="M70 78 Q200 138 330 78 L322 150 Q200 174 78 150z" fill={c.roof2} stroke={c.line} strokeWidth={2} />
  <path d="M74 98 Q200 152 326 98 M76 122 Q200 164 324 122" stroke={c.soft} strokeWidth={1.2} opacity={0.6} />
  <g stroke={c.soft} strokeWidth={1.1} opacity={0.45}>{range(11).map((i) => <path key={i} d={`M${70 + i * 26} ${172 + Math.sin((i / 10) * Math.PI) * 7} V192`} />)}</g>
</>);

/** From outside: an open gallery of river-stone columns, lights on inside. */
function AulaBarat() {
  return (<>
    <Cloud x={24} y={64} /><Birds x={296} y={52} /><Tree x={14} s={0.8} /><Tree x={388} s={0.8} d={-2} />
    <HallRoof />
    <rect x={62} y={196} width={276} height={66} fill={c.wall} />
    <g>{range(7).map((i) => <path key={i} className="lm-glow" style={{ animationDelay: `${i * -0.9}s` }} d={`M${77 + i * 36.5} ${G} V222 q13 -18 26 0 V${G}z`} fill={c.cream2} opacity={0.75} />)}</g>
    <Columns x={58} y={196} n={8} gap={39.3} h={66} w={9} />
    <path d={`M46 ${G} H354`} stroke={c.line} strokeWidth={5} />
  </>);
}

/** Its twin, cut open to show the laminated arches. */
function AulaTimur() {
  return (<>
    <Cloud x={300} y={56} d={-6} /><Tree x={390} s={0.8} d={-1} /><Tree x={10} s={0.7} d={-3} />
    <HallRoof />
    <path d={`M62 ${G} Q68 112 200 110 Q332 112 338 ${G}z`} fill={c.wall} />
    <g className="lm-draw" stroke={c.cream2} strokeWidth={4}>
      <path pathLength={1} d={`M62 ${G} Q68 112 200 110 Q332 112 338 ${G}`} />
      <path pathLength={1} d={`M90 ${G} Q96 142 200 140 Q304 142 310 ${G}`} strokeWidth={3.2} opacity={0.85} />
      <path pathLength={1} d={`M118 ${G} Q124 172 200 170 Q276 172 282 ${G}`} strokeWidth={2.6} opacity={0.65} />
    </g>
    <g stroke={c.cream} strokeWidth={1.2} opacity={0.6}><path d="M200 110 V170 M136 124 L152 178 M264 124 L248 178 M92 156 L124 206 M308 156 L276 206" /></g>
    <g fill={c.cream}>{range(3).map((i) => <circle key={i} className="lm-glow" style={{ animationDelay: `${i * -1.3}s` }} cx={160 + i * 40} cy={196 - (i === 1 ? 6 : 0)} r={4} />)}</g>
    <rect x={172} y={236} width={56} height={26} fill={c.mint2} /><path d="M190 236 l3 -14 h14 l3 14z" fill={c.mint} /><path d="M200 222 l5 -9" stroke={c.white} strokeWidth={2} />
    <g fill={c.soft}>{range(8).map((i) => <circle key={i} cx={138 + i * 17.5} cy={254 + (i % 2) * 3} r={4.5} />)}</g>
    <Columns x={48} y={196} n={1} gap={1} h={66} w={11} /><Columns x={341} y={196} n={1} gap={1} h={66} w={11} />
  </>);
}

/** The sunken-Indonesia pool with its fountain, and the Soekarno monument with a shadow that turns. */
function Plawid() {
  return (<>
    <Mountain y={128} o={0.4} /><Cloud x={36} y={66} /><Birds x={250} y={70} />
    <g><path d={`M306 ${G - 30} L314 92 Q322 84 330 92 L338 ${G - 30}z`} fill={c.white} stroke={c.line} strokeWidth={2} /><path d={`M322 92 V${G - 30}`} stroke={c.soft} strokeWidth={1.5} /><rect x={292} y={G - 30} width={60} height={8} fill={c.stone} />
      <path className="lm-shadow" d={`M322 ${G - 22} l-10 34 h20z`} fill="black" opacity={0.35} style={{ transformOrigin: `322px ${G - 22}px` }} /></g>
    <ellipse cx={168} cy={246} rx={150} ry={34} fill={c.stone} /><ellipse cx={168} cy={243} rx={140} ry={29} fill={c.glass} />
    <ellipse cx={168} cy={243} rx={140} ry={29} stroke={c.line} strokeWidth={2} />
    <g fill={c.mint}><path d="M52 236 l22 -7 l16 9 l14 10 l-12 4 l-20 -8z" /><path d="M106 254 l36 3 l16 4 l-6 3 l-40 -4z" /><path d="M124 232 l22 -5 l14 8 l-6 11 l-22 1z" /><path d="M172 238 l8 -6 l12 1 l-10 4 l8 9 l-8 1 l-8 -6z" /><path d="M206 240 l6 -4 l3 8 l-6 2z" /><path d="M224 238 l14 -3 l30 6 l12 10 l-24 -2 l-14 -6z" /><path d="M170 258 l20 1 l-4 2 l-16 -1z" /></g>
    <g fill={c.red}><circle cx={118} cy={258} r={2} /><circle cx={78} cy={236} r={2} /><circle cx={144} cy={236} r={2} /><circle cx={182} cy={244} r={2} /><circle cx={256} cy={243} r={2} /></g>
    <g stroke={c.white} strokeWidth={2.4} className="lm-water"><path d="M168 240 V170" /><path d="M168 176 Q150 164 140 236" /><path d="M168 176 Q186 164 196 236" /><path d="M168 170 Q134 148 118 234" opacity={0.7} /><path d="M168 170 Q202 148 218 234" opacity={0.7} /></g>
    <g className="lm-rainbow" strokeWidth={4} opacity={0.75}><path d="M86 214 A86 86 0 0 1 250 214" stroke={c.red} /><path d="M92 214 A80 80 0 0 1 244 214" stroke={c.orange} /><path d="M98 214 A74 74 0 0 1 238 214" stroke={c.mint} /><path d="M104 214 A68 68 0 0 1 232 214" stroke={c.glass2} /></g>
  </>);
}

function Twin({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={flip ? `translate(${x + 128} 0) scale(-1 1)` : `translate(${x} 0)`}>
      <path d="M-8 128 L22 78 H106 L136 128z" fill={c.roof} stroke={c.line} strokeWidth={2} />
      <path d="M36 78 L50 58 H78 L92 78z" fill={c.roof2} stroke={c.line} strokeWidth={2} />
      <path d="M8 100 H120 M0 114 H128" stroke={c.soft} strokeWidth={1} opacity={0.55} />
      <rect x={4} y={128} width={120} height={90} fill={c.wall} stroke={c.line} strokeWidth={2} />
      {range(3).map((r) => range(6).map((k) => <rect key={`${r}${k}`} className={(r * 5 + k * 3) % 4 === 0 ? "lm-glow" : undefined} style={{ animationDelay: `${(r + k) * -0.7}s` }} x={12 + k * 19} y={136 + r * 27} width={12} height={17} fill={(r * 5 + k * 3) % 4 === 0 ? c.cream2 : c.glass} opacity={(r * 5 + k * 3) % 4 === 0 ? 0.9 : 0.55} />))}
      <Columns x={6} y={218} n={5} gap={27} h={44} w={8} />
      <path d="M126 128 V262 M2 128 V218" stroke={c.red} strokeWidth={3} />
    </g>
  );
}
function LabtekKembar() {
  return (<>
    <Cloud x={176} y={54} /><Mountain y={150} o={0.3} />
    <Twin x={14} /><Twin x={258} flip />
    <g><path d="M140 176 H260 M140 194 H260" stroke={c.line} strokeWidth={2} /><rect x={140} y={176} width={120} height={18} fill={c.glass} opacity={0.35} />{range(7).map((i) => <path key={i} d={`M${148 + i * 17} 176 l8 18 l9 -18`} stroke={c.soft} strokeWidth={1.2} />)}
      <circle className="lm-cross" cx={150} cy={187} r={4} fill={c.mint} /></g>
    <Tree x={200} s={0.62} />
  </>);
}

/** Benches shaped like mitochondria under the big tree, with sound rings from the echo point. */
function Dpr() {
  return (<>
    <Cloud x={20} y={64} /><path d={`M204 ${G} V150 M204 206 L166 160 M204 190 L248 148`} stroke={c.stone} strokeWidth={13} />
    <g className="lm-sway"><path d="M92 156 a34 34 0 0 1 14 -58 a48 48 0 0 1 82 -36 a50 50 0 0 1 88 26 a36 36 0 0 1 20 66 q-104 30 -204 2z" fill={c.mint2} stroke={c.line} strokeWidth={2} /><path d="M136 112 q16 -16 34 -6 M206 88 q20 -12 36 4 M168 140 q20 -10 40 0 M240 130 q14 -8 26 2" stroke={c.line} strokeWidth={1.6} opacity={0.6} /></g>
    {[84, 262].map((x, i) => <g key={x} transform={`translate(${x} 232)`}><rect x={0} y={0} width={82} height={30} rx={15} fill={c.orange} /><path d="M10 15 q6 -13 12 0 t12 0 t12 0 t12 0 t12 0" stroke={c.wall} strokeWidth={3} /><g className="lm-spark" style={{ animationDelay: `${i * -1.4}s` }} stroke={c.cream} strokeWidth={2.4}><path d="M40 -8 l-6 10 h9 l-6 10" /></g></g>)}
    <g stroke={c.mint} strokeWidth={2}>{range(3).map((i) => <circle key={i} className="lm-ring" style={{ animationDelay: `${i * -1}s`, transformOrigin: "46px 214px" }} cx={46} cy={214} r={26} />)}</g>
    <g><circle cx={46} cy={214} r={8} fill={c.cream} /><path d={`M38 ${G} v-20 q0 -16 8 -16 q8 0 8 16 v20z`} fill={c.glass2} /></g>
  </>);
}

/** Two blue glass trapezoids on triangular frames; the stair inside turns like DNA. */
function LabtekBiru() {
  const helix = range(9).map((i) => { const t = i / 8; const w = Math.cos(t * Math.PI * 2.2) * 17; return { y: 122 + t * 118, a: 200 + w, b: 200 - w }; });
  return (<>
    <Cloud x={270} y={54} d={-4} /><Birds x={60} y={60} />
    <path d={`M30 236 L62 96 H338 L370 236z`} fill={c.glass} stroke={c.line} strokeWidth={2} />
    <g stroke={c.glass2} strokeWidth={1.4} opacity={0.8}>{range(4).map((i) => <path key={i} d={`M${56 - i * 6.5} ${124 + i * 28} H${344 + i * 6.5}`} />)}{range(9).map((i) => <path key={i} d={`M${84 + i * 29} 96 L${64 + i * 34} 236`} />)}</g>
    <path className="lm-sheen" d="M70 96 H120 L84 236 H34z" fill={c.white} opacity={0.18} />
    <g stroke={c.line} strokeWidth={3.4}>{range(5).map((i) => <path key={i} d={`M${44 + i * 66} 236 l24 26 l24 -26`} />)}</g>
    <rect x={166} y={112} width={68} height={136} rx={6} fill={c.wall} opacity={0.94} />
    <g>{helix.map((h) => <path key={h.y} d={`M${h.a} ${h.y} H${h.b}`} stroke={c.cream} strokeWidth={2} opacity={0.7} />)}
      <polyline className="lm-dash" points={helix.map((h) => `${h.a},${h.y}`).join(" ")} stroke={c.mint} strokeWidth={4} /><polyline points={helix.map((h) => `${h.b},${h.y}`).join(" ")} stroke={c.orange} strokeWidth={4} /></g>
    <Tree x={384} s={0.6} />
  </>);
}

function Perpustakaan() {
  const books: [number, number, string][] = [[52, 296, c.glass], [76, 248, c.mint2], [98, 204, c.roof], [122, 156, c.stone]];
  return (<>
    <Cloud x={40} y={70} /><Tree x={30} s={0.8} /><Tree x={374} s={0.7} d={-2} />
    {books.map(([x, w, fill], i) => { const y = 226 - i * 38; return (
      <g key={x} className="lm-book" style={{ animationDelay: `${i * 0.12}s` }}>
        <rect x={x} y={y} width={w} height={36} fill={fill} stroke={c.line} strokeWidth={2} />
        <path d={`M${x + 10} ${y} V${y + 36}`} stroke={c.line} strokeWidth={2} />
        {range(Math.floor((w - 34) / 18)).map((k) => <rect key={k} className={(k * 7 + i * 3) % 5 === 0 ? "lm-glow" : undefined} x={x + 20 + k * 18} y={y + 10} width={11} height={16} fill={(k * 7 + i * 3) % 5 === 0 ? c.cream2 : c.wall} opacity={0.85} />)}
      </g>); })}
    <path d="M166 112 L200 98 L234 112" stroke={c.cream} strokeWidth={3} /><path d={`M184 ${G} V240 h32 V${G}z`} fill={c.wall} stroke={c.line} strokeWidth={2} />
  </>);
}

function TangkubanPerahu() {
  return (<>
    <circle cx={302} cy={92} r={26} fill={c.cream} className="lm-glow" /><Cloud x={60} y={70} /><Cloud x={210} y={58} d={-11} /><Birds x={120} y={96} />
    <path d={`M-10 206 L86 128 Q100 116 126 118 L272 112 Q296 112 312 124 L410 196 V${G} H-10z`} fill={c.roof} stroke={c.line} strokeWidth={2} />
    <path d="M126 118 Q200 134 272 112 M86 128 L60 176 M312 124 L342 172 M150 128 L140 170 M246 124 L262 172" stroke={c.soft} strokeWidth={1.5} opacity={0.6} />
    <path className="lm-drift" d="M40 178 h150 a10 10 0 0 0 -8 -16 h-110 a14 14 0 0 0 -32 16z M230 190 h130 a9 9 0 0 0 -8 -14 h-100 a12 12 0 0 0 -22 14z" fill={c.white} opacity={0.18} />
    <path d={`M-10 ${G} V226 Q60 206 120 224 T250 220 T410 224 V${G}z`} fill={c.mint2} />
    <path d={`M178 ${G} L196 224 H204 L222 ${G}z`} fill={c.cream} opacity={0.5} />
  </>);
}

const SCENES: Record<PlaceId, () => React.ReactNode> = { gerbang: Gerbang, "aula-barat": AulaBarat, "aula-timur": AulaTimur, plawid: Plawid, "labtek-kembar": LabtekKembar, dpr: Dpr, "labtek-biru": LabtekBiru, perpustakaan: Perpustakaan, "tangkuban-perahu": TangkubanPerahu };

/** Decorative: the place is always named in text next to it. */
export default function Landmark({ id, className, ground = true }: { id: PlaceId; className?: string; ground?: boolean }) {
  const Scene = SCENES[id];
  return (
    <svg viewBox="0 0 400 300" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={cn("landmark block w-full", className)}>
      <Scene />{ground && <Ground />}
    </svg>
  );
}
