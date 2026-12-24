"use client";
// A walk through campus from the gate to the mountain, in the real order from south to north.
// From 1024 px up the street is pinned and scrolling down walks you along it. Below that it is a rail you swipe. One set of markup serves both.
import { useCallback, useEffect, useRef, useState } from "react";
import { m, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Landmark from "@/components/itb/Landmark";
import { FactBadge, FactSource } from "@/components/itb/FactBadge";
import { PLACES, factsAt } from "@/lib/itb-facts";
import { cn } from "@/lib/cn";

/** The student who does the walking. Legs move only while you scroll. */
function Walker({ moving }: { moving: boolean }) {
  return (
    <svg viewBox="0 0 40 64" width="40" height="64" fill="none" strokeLinecap="round" aria-hidden="true" className={cn("walker", moving && "walker-on")}>
      <path className="leg-a" d="M20 40 L20 60" stroke="rgb(var(--brand-400))" strokeWidth="5" /><path className="leg-b" d="M20 40 L20 60" stroke="rgb(var(--logo-periwinkle))" strokeWidth="5" />
      <rect x="8" y="20" width="9" height="17" rx="4" fill="rgb(var(--warning-500))" /><rect x="13" y="18" width="14" height="24" rx="6" fill="rgb(var(--mint-400))" />
      <path d="M21 24 L28 33" stroke="rgb(var(--mint-700))" strokeWidth="4" /><circle cx="20" cy="10" r="7" fill="rgb(var(--cream-200))" /><path d="M13 9 a7 7 0 0 1 14 -1 q-7 -3 -14 1z" fill="rgb(var(--navy-700))" />
    </svg>
  );
}

export default function CampusWalk() {
  const track = useRef<HTMLElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const stops = useRef<(HTMLLIElement | null)[]>([]);
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const [moving, setMoving] = useState(false);
  const still = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [range, setRange] = useState(0); // how far the pinned street travels, 0 when it is a rail
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -range]);
  const far = useTransform(scrollYProgress, [0, 1], [0, range && !reduce ? -160 : 0]);
  const progress = useMotionValue(0);
  const walkX = useTransform(progress, (p) => `${p * 100}%`);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const measure = () => setRange(window.matchMedia("(min-width: 1024px)").matches ? Math.max(0, el.scrollWidth - el.parentElement!.clientWidth) : 0);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement!);
    return () => { ro.disconnect(); if (still.current) clearTimeout(still.current); };
  }, []);

  // Pause every drawing except the current one and its neighbours.
  const step = useCallback((p: number) => {
    progress.set(p);
    setAt(Math.min(PLACES.length - 1, Math.max(0, Math.round(p * (PLACES.length - 1)))));
    setMoving(true);
    if (still.current) clearTimeout(still.current);
    still.current = setTimeout(() => setMoving(false), 140);
  }, [progress]);
  useMotionValueEvent(scrollYProgress, "change", (p) => { if (range) step(p); });

  const goTo = (i: number, smooth = true) => {
    const behavior = smooth && !reduce ? "smooth" : "auto";
    if (range && track.current) {
      const box = track.current;
      window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY + (box.offsetHeight - window.innerHeight) * (i / (PLACES.length - 1)), behavior });
    } else rail.current?.scrollTo({ left: (stops.current[i]?.offsetLeft ?? 0) - 16, behavior });
  };

  return (
    <section ref={track} aria-labelledby="jalan" lang="id" className="relative bg-navy text-white lg:h-[var(--walk)]" style={{ "--walk": `${PLACES.length * 62 + 60}svh` } as React.CSSProperties}>
      <div className="overflow-hidden py-10 lg:sticky lg:top-16 lg:flex lg:h-[calc(100svh-4rem)] lg:flex-col lg:justify-between lg:py-8">
        <div className="bp-grid-dark absolute inset-0 opacity-60" aria-hidden="true" />
        <m.div aria-hidden="true" style={{ x: far }} className="pointer-events-none absolute -left-10 bottom-24 hidden w-[130%] text-brand-800/60 lg:block">
          <svg viewBox="0 0 1600 220" fill="currentColor" className="w-full"><path d="M0 220 L180 120 L300 160 L520 60 Q560 44 610 50 L880 42 Q930 40 960 60 L1180 150 L1300 110 L1600 220z" /></svg>
        </m.div>

        <div className="relative mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <h2 id="jalan" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Dari gerbang sampai gunung</h2>
            <p className="mt-1.5 text-sm text-slate-300"><span className="lg:hidden">Geser ke samping untuk berjalan ke utara.</span><span className="hidden lg:inline">Gulir untuk berjalan ke utara.</span></p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => goTo(at - 1)} disabled={at === 0} aria-label="Tempat sebelumnya" className="press grid h-11 w-11 place-items-center rounded-full border border-white/25 hover:border-mint disabled:opacity-35"><ArrowLeft className="h-4 w-4" aria-hidden="true" /></button>
            <button type="button" onClick={() => goTo(at + 1)} disabled={at === PLACES.length - 1} aria-label="Tempat berikutnya" className="press grid h-11 w-11 place-items-center rounded-full border border-white/25 hover:border-mint disabled:opacity-35"><ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        </div>

        <m.ol ref={rail} style={{ x }} tabIndex={0} aria-labelledby="jalan"
          onScroll={(e) => { if (range) return; const el = e.currentTarget; step(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)); }}
          className="rail relative mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:px-6 lg:mt-0 lg:w-max lg:snap-none lg:gap-0 lg:overflow-visible lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {PLACES.map((p, i) => {
            const facts = factsAt(p.id).slice(0, 2);
            const near = Math.abs(i - at) <= 1;
            return (
              <li key={p.id} ref={(el) => { stops.current[i] = el; }} data-still={near ? undefined : ""}
                onFocus={(e) => { if (range && e.target !== e.currentTarget && i !== at && (e.target as HTMLElement).matches(":focus-visible")) goTo(i, false); }}
                className={cn("w-[86%] max-w-sm shrink-0 snap-start lg:flex lg:w-[56rem] lg:max-w-none lg:items-end lg:pr-16", i <= at && "in-view")}>
                <Landmark id={p.id} className="lg:w-[min(30rem,72svh)] lg:shrink-0" />
                <div className="mt-2 lg:mb-10 lg:ml-6 lg:mt-0">
                  <p className="text-sm text-mint"><span className="tnum">{i + 1}</span> dari {PLACES.length}, {p.where}</p>
                  <h3 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">{p.name}</h3>
                  <p className="mt-2 max-w-sm text-[15px] leading-6 text-slate-300">{p.intro}</p>
                  <ul className="mt-4 max-w-sm space-y-4 border-t border-white/15 pt-4">
                    {facts.map((f) => <li key={f.id}><FactBadge kind={f.kind} dark /><p className="mt-2 font-semibold">{f.title}</p><p className="mt-0.5 text-sm leading-6 text-slate-300">{f.text}</p><FactSource fact={f} className="mt-1 text-slate-400" /></li>)}
                  </ul>
                </div>
              </li>
            );
          })}
        </m.ol>

        <div className="relative mx-auto mt-6 w-full max-w-7xl px-4 sm:px-6 lg:mt-0 lg:px-8" aria-hidden="true">
          <div className="mr-10">
            <m.div style={{ x: walkX }} className="w-full"><span className="block h-16 w-10"><Walker moving={moving} /></span></m.div>
          </div>
          <div className="h-1 rounded-full bg-white/15"><m.div style={{ scaleX: progress }} className="h-full origin-left rounded-full bg-logo-gradient" /></div>
          <div className="mt-2 flex justify-between text-xs text-slate-400"><span>Selatan</span><span>Utara</span></div>
        </div>
      </div>
    </section>
  );
}
