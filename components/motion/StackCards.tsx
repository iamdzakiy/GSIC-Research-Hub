"use client";
// Cards that pile up: each one pins under the header and the next slides over it while the ones below shrink back.
// Same behaviour on phones and desktop. Pinning is plain CSS sticky, so it survives reduced motion and no JavaScript; only the shrinking is animated.
import { useRef } from "react";
import Link from "next/link";
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface StackItem { kicker: string; title: string; body: string; href: string; cta: string; tone: "navy" | "brand" | "mint" | "cream" | "white"; chips: string[]; figure?: { value: number; label: string } }

const TONE: Record<StackItem["tone"], string> = {
  navy: "bg-navy text-white border-white/15",
  brand: "bg-brand-700 text-white border-white/15",
  mint: "bg-mint text-navy border-navy/10",
  cream: "bg-cream text-navy border-navy/10",
  white: "bg-white text-navy border-slate-300",
};
const DARK = new Set<StackItem["tone"]>(["navy", "brand"]);

function Card({ item, index, total, progress }: { item: StackItem; index: number; total: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const depth = total - 1 - index;
  const from = index / Math.max(1, total - 1);
  const scale = useTransform(progress, [Math.min(from, 0.999), 1], [1, reduce ? 1 : 1 - depth * 0.035]);
  const line = DARK.has(item.tone) ? "border-white/30" : "border-navy/25";
  return (
    <li className="sticky mb-[22svh] last:mb-0" style={{ top: `calc(4.75rem + ${index * 0.7}rem)` }}>
      <m.article style={{ scale }} className={cn("grid min-h-[25rem] origin-top grid-cols-1 gap-6 rounded-3xl border p-6 shadow-pop will-change-transform sm:p-10 lg:min-h-[27rem] lg:grid-cols-[1.25fr_1fr] lg:gap-12", TONE[item.tone])}>
        <div className="flex h-full flex-col justify-between gap-8">
          <p className="text-sm font-semibold opacity-80">{item.kicker}</p>
          <div>
            <h3 className="max-w-xl text-balance font-display text-3xl font-bold leading-[1.04] tracking-tight sm:text-5xl">{item.title}</h3>
            <p className="mt-4 max-w-md text-base leading-7 opacity-90">{item.body}</p>
            <Link href={item.href} className="press mt-4 inline-flex min-h-11 items-center gap-2 text-base font-semibold underline decoration-2 underline-offset-8">{item.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="flex flex-col justify-end gap-5">
          {item.figure && item.figure.value > 0 && <p><span className="tnum block font-display text-6xl font-bold leading-none tracking-tight sm:text-8xl">{item.figure.value}</span><span className="mt-1 block text-sm opacity-80">{item.figure.label}</span></p>}
          <ul className={cn("flex-col", item.figure && item.figure.value > 0 ? "hidden sm:flex" : "flex")}>
            {item.chips.slice(0, 3).map((t) => <li key={t} className={cn("truncate border-t py-2.5 text-sm font-medium", line)}>{t}</li>)}
          </ul>
        </div>
      </m.article>
    </li>
  );
}

export default function StackCards({ items, label }: { items: StackItem[]; label: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80px", "end end"] });
  return (
    <ol ref={ref} aria-label={label} className="relative">
      {items.map((it, i) => <Card key={it.href} item={it} index={i} total={items.length} progress={scrollYProgress} />)}
    </ol>
  );
}
