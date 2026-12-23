"use client";
// The home page's one set piece: a pinned stage. The page stops, and scrolling advances through chapters (text, live items, number).
// Used from 1024 px up. Phones and tablets get JourneyPath.
// Transform and opacity only. Under prefers-reduced-motion the pinning stays (it is plain scrolling) but movement becomes fades.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, animate, m, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { DUR, EASE_OUT, STAGGER } from "@/lib/motion";

export type Chapter = { kicker: string; title: string; body: string; stat: { value: number; label: string }; items: string[]; href: string; cta: string };

function Num({ value }: { value: number }) {
  const [n, setN] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { setN(value); return; }
    const c = animate(0, value, { duration: DUR.setPiece, ease: EASE_OUT, onUpdate: (x) => setN(Math.round(x)) });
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
              <m.div key={i} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -y }} transition={{ duration: DUR.slow, ease: EASE_OUT }}>
                <p className="label-mono text-mint">{c.kicker}</p>
                <h2 className="mt-3 font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">{c.title}</h2>
                <p className="mt-5 max-w-lg text-base leading-7 text-slate-300 sm:text-lg">{c.body}</p>
                <Link href={c.href} className="press mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-mint px-5 text-sm font-semibold text-navy hover:bg-mint-300">{c.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </m.div>
            </AnimatePresence>
          </div>

          <div className="relative">
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={i} initial={{ opacity: 0, y, scale: reduce ? 1 : 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -y }} transition={{ duration: DUR.slow, ease: EASE_OUT }}
                className="corner border border-white/15 bg-navy-800/80 p-5 backdrop-blur-sm sm:p-7">
                <p className="font-display text-6xl font-bold tracking-tight text-mint sm:text-7xl"><Num value={c.stat.value} /></p>
                <p className="label-mono mt-1 text-slate-400">{c.stat.label}</p>
                <ul className="mt-6 space-y-2">
                  {c.items.slice(0, 3).map((t, k) => (
                    <m.li key={t} initial={{ opacity: 0, x: reduce ? 0 : 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * STAGGER, duration: DUR.slow }} className="flex items-center gap-3 border border-white/10 px-3.5 py-3 text-sm">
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
