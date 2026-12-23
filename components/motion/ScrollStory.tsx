"use client";
// Two scroll-storytelling sets for the home page.
//  - ScrollStory: a pinned stage. The page stops, and scrolling advances through chapters (text, live items, number).
//  - StackCards: sections that pin one after another, each sliding over the last while the one underneath shrinks.
// Transform and opacity only. Under prefers-reduced-motion the pinning stays (it is plain scrolling) but movement becomes fades.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, animate, m, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

export type Chapter = { kicker: string; title: string; body: string; stat: { value: number; label: string }; items: string[]; href: string; cta: string };

function Num({ value }: { value: number }) {
  const [n, setN] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { setN(value); return; }
    const c = animate(0, value, { duration: 0.9, ease: [0.22, 1, 0.36, 1], onUpdate: (x) => setN(Math.round(x)) });
    return () => c.stop();
  }, [value, reduce]);
  return <span className="tnum">{n}</span>;
}

export function ScrollStory({ chapters }: { chapters: Chapter[] }) {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setI(Math.min(chapters.length - 1, Math.max(0, Math.floor(p * chapters.length * 0.999)))));
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });
  const glow = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const c = chapters[i]!;
  const y = reduce ? 0 : 22;
  return (
    <section ref={track} style={{ height: `${chapters.length * 50 + 60}svh` }} className="relative bg-navy text-white" aria-label="How GSIC Hub works">
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center overflow-hidden">
        <div className="bp-grid-dark absolute inset-0 opacity-70" aria-hidden="true" />
        <m.div aria-hidden="true" style={{ left: glow }} className="pointer-events-none absolute -top-40 h-80 w-80 -translate-x-1/2 rounded-full bg-mint/15 blur-3xl" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 right-2 select-none font-display text-[16rem] font-bold leading-none tracking-tighter text-white/[0.04] sm:text-[24rem]">{String(i + 1).padStart(2, "0")}</span>

        <div className="relative mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:px-8">
          <div>
            <div className="mb-6 flex items-center gap-3" aria-hidden="true">
              <div className="h-px w-24 overflow-hidden bg-white/15 sm:w-40"><m.div style={{ scaleX: fill }} className="h-full origin-left bg-logo-gradient" /></div>
              <span className="label-mono text-slate-400">{String(i + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={i} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -y }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                <p className="label-mono text-mint">{c.kicker}</p>
                <h2 className="mt-3 font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">{c.title}</h2>
                <p className="mt-5 max-w-lg text-base leading-7 text-slate-300 sm:text-lg">{c.body}</p>
                <Link href={c.href} className="press mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-mint px-5 text-sm font-semibold text-navy hover:bg-mint-300">{c.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </m.div>
            </AnimatePresence>
          </div>

          <div className="relative">
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={i} initial={{ opacity: 0, y, scale: reduce ? 1 : 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -y }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="corner border border-white/15 bg-navy-800/80 p-5 backdrop-blur-sm sm:p-7">
                <p className="font-display text-6xl font-bold tracking-tight text-mint sm:text-7xl"><Num value={c.stat.value} /></p>
                <p className="label-mono mt-1 text-slate-400">{c.stat.label}</p>
                <ul className="mt-6 space-y-2">
                  {c.items.slice(0, 3).map((t, k) => (
                    <m.li key={t} initial={{ opacity: 0, x: reduce ? 0 : 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + k * 0.08, duration: 0.35 }} className="flex items-center gap-3 border border-white/10 px-3.5 py-3 text-sm">
                      <span className="tnum label-mono text-slate-500">{String(k + 1).padStart(2, "0")}</span><span className="min-w-0 truncate font-medium">{t}</span>
                    </m.li>
                  ))}
                </ul>
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export type StackItem = { kicker: string; title: string; body: string; href: string; cta: string; tone: "navy" | "brand" | "mint" | "cream" | "slate"; chips: string[] };
const TONE: Record<StackItem["tone"], string> = {
  navy: "bg-navy text-white border-white/10",
  brand: "bg-brand-700 text-white border-white/10",
  mint: "bg-mint text-navy border-navy/10",
  cream: "bg-cream text-navy border-navy/10",
  slate: "bg-slate-800 text-white border-white/10",
};

const CHIP: Record<StackItem["tone"], string> = {
  navy: "border-white/30", brand: "border-white/30", mint: "border-navy/30", cream: "border-navy/30", slate: "border-white/30",
};

function StackCard({ item, index, total }: { item: StackItem; index: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // As the next card slides over this one, this one settles back and dims.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce || index === total - 1 ? 1 : 0.92]);
  const dim = useTransform(scrollYProgress, [0, 1], [0, reduce || index === total - 1 ? 0 : 0.35]);
  return (
    <div ref={ref} className="w-[82%] shrink-0 snap-start sm:sticky sm:w-auto" style={{ top: `${4.5 + index * 0.75}rem` }}>
      <m.article style={{ scale }} className={cn("relative h-full origin-top overflow-hidden rounded-3xl border p-6 shadow-pop sm:p-10", TONE[item.tone])}>
        <m.div aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 hidden bg-black sm:block" />
        <div className="relative grid h-full gap-8 sm:min-h-[20rem] lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div className="flex h-full flex-col justify-between">
            <p className="label-mono opacity-70">{String(index + 1).padStart(2, "0")} · {item.kicker}</p>
            <div>
              <h3 className="mt-8 font-display text-2xl font-bold leading-[1.05] tracking-tight sm:mt-10 sm:text-5xl">{item.title}</h3>
              <p className="mt-4 max-w-md text-base leading-7 opacity-80">{item.body}</p>
              <Link href={item.href} className="press mt-6 inline-flex h-11 items-center gap-2 px-0 text-sm font-semibold underline decoration-2 underline-offset-8">{item.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          </div>
          <ul className="hidden flex-wrap content-end sm:flex gap-2 lg:justify-end" aria-hidden="true">
            {item.chips.map((t, k) => (
              <m.li key={t} initial={{ opacity: 0, y: reduce ? 0 : 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-20%" }} transition={{ delay: k * 0.07, duration: 0.4 }}
                className={cn("rounded-full border px-4 py-2 text-sm font-medium backdrop-blur-sm", CHIP[item.tone])}>{t}</m.li>
            ))}
          </ul>
        </div>
      </m.article>
    </div>
  );
}

/** A swipe rail on phones. From 640 px up, cards pin in turn. Give the wrapper normal page flow: each card's height plus the stagger is what you scroll through. */
export function StackCards({ items }: { items: StackItem[] }) {
  return (
    <div className="rail -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-6 sm:mx-0 sm:block sm:space-y-[8vh] sm:overflow-visible sm:px-0 sm:pb-[6vh]">
      {items.map((it, i) => <StackCard key={it.href} item={it} index={i} total={items.length} />)}
    </div>
  );
}
