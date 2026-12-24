"use client";
// The home page corner about ITB: one landmark, one fact, and a button for the next one. The first fact is chosen by day, so the server and the browser agree.
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ArrowRight, Shuffle } from "lucide-react";
import Landmark from "@/components/itb/Landmark";
import InView from "@/components/itb/InView";
import { FactBadge, FactSource } from "@/components/itb/FactBadge";
import { FACTS, PLACES } from "@/lib/itb-facts";
import { DUR, EASE_OUT } from "@/lib/motion";

export default function FactDeck({ start }: { start: number }) {
  const [n, setN] = useState(start % FACTS.length);
  const reduce = useReducedMotion();
  const f = FACTS[n]!;
  const place = PLACES.find((p) => p.id === f.place)!;
  return (
    <section aria-labelledby="tahukah" lang="id" className="bg-navy text-white">
      <InView className="mx-auto grid max-w-7xl items-center gap-x-12 gap-y-6 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:py-20">
        <div className="relative aspect-[4/3] overflow-hidden">
          <AnimatePresence initial={false}>
            <m.div key={f.place} className="absolute inset-0" initial={{ opacity: 0, x: reduce ? 0 : 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduce ? 0 : -60 }} transition={{ duration: DUR.slow, ease: EASE_OUT }}>
              <Landmark id={f.place} />
            </m.div>
          </AnimatePresence>
        </div>
        <div>
          <h2 id="tahukah" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Tahukah kamu?</h2>
          {/* Every fact shares one grid cell, so the tallest sets the height and nothing below moves. */}
          <div className="mt-5 grid" aria-live="polite">
            {FACTS.map((x, i) => (
              <div key={x.id} aria-hidden={i !== n} className={`col-start-1 row-start-1 transition-[opacity,transform] duration-[var(--dur-slow)] ${i === n ? "opacity-100" : "invisible translate-y-3 opacity-0 motion-reduce:translate-y-0"}`}>
                <div className="flex flex-wrap items-center gap-2"><FactBadge kind={x.kind} dark /><span className="text-sm text-slate-300">{PLACES.find((p) => p.id === x.place)!.name}</span></div>
                <p className="mt-3 font-display text-xl font-bold leading-snug tracking-tight sm:text-2xl">{x.title}</p>
                <p className="mt-2 max-w-lg text-base leading-7 text-slate-300">{x.text}</p>
                <FactSource fact={x} className="mt-2 text-slate-400" />
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setN((n + 5) % FACTS.length)} className="press inline-flex h-12 items-center gap-2 rounded-lg bg-mint px-5 text-sm font-semibold text-navy hover:bg-mint-300"><Shuffle className="h-4 w-4" aria-hidden="true" />Fakta lain</button>
            <Link href="/itb" className="press inline-flex h-12 items-center gap-2 rounded-lg border border-white/25 px-5 text-sm font-semibold hover:border-mint">Jalan-jalan di ITB <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <p className="sr-only">Gambar: {place.name}</p>
        </div>
      </InView>
    </section>
  );
}
