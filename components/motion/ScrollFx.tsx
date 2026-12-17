"use client";
// Scroll-linked motion for the home page. Transform and opacity only, all driven by one scroll value
// per component, and every effect collapses to nothing under prefers-reduced-motion.
import { useRef } from "react";
import { m, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/cn";

/** Hero: the background drifts slower than the page and the copy lifts and fades as you leave it. */
export function ScrollHero({ bg, children, className }: { bg: React.ReactNode; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const fgY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -70]);
  const fgOpacity = useTransform(scrollYProgress, [0, 0.85], [1, reduce ? 1 : 0.15]);
  // A soft mint light follows the pointer (mouse only: touch never fires pointermove), over two slow drifting orbs.
  const px = useMotionValue(640), py = useMotionValue(280);
  const light = useMotionTemplate`radial-gradient(520px circle at ${px}px ${py}px, rgb(45 212 191 / 0.16), transparent 62%)`;
  return (
    <section ref={ref} className={className} onPointerMove={reduce ? undefined : (e) => { const r = e.currentTarget.getBoundingClientRect(); px.set(e.clientX - r.left); py.set(e.clientY - r.top); }}>
      <m.div aria-hidden="true" style={{ backgroundImage: light }} className="pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="orb orb-a pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-mint/15 blur-3xl" />
      <div aria-hidden="true" className="orb orb-b pointer-events-none absolute -right-20 bottom-16 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
      <m.div style={{ y: bgY }} className="absolute inset-x-0 -top-10 bottom-0 will-change-transform">{bg}</m.div>
      <m.div style={{ y: fgY, opacity: fgOpacity }} className="relative will-change-transform">{children}</m.div>
    </section>
  );
}

/** A thin line down the left margin that fills as you read through the sections it wraps, tying them into one path. Wide screens only. */
export function ScrollSpine({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.3 });
  return (
    <div ref={ref} className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-8 top-0 hidden w-px bg-slate-200 2xl:block">
        <m.div style={{ scaleY }} className="relative h-full w-px origin-top bg-logo-gradient">
          <span className="absolute -bottom-1 -left-[3px] h-[7px] w-[7px] rounded-full bg-mint shadow-[0_0_0_4px_rgb(var(--mint-400)/0.25)]" />
        </m.div>
      </div>
      {children}
    </div>
  );
}

/** Slides sideways a little as the block crosses the viewport. Use on big display words and panels. */
export function Drift({ children, distance = 40, className }: { children: React.ReactNode; distance?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : distance, reduce ? 0 : -distance]);
  return <m.div ref={ref} style={{ x }} className={cn("will-change-transform", className)}>{children}</m.div>;
}

/** A band of big outlined words that slides sideways as you scroll past, two rows in opposite directions. */
export function ScrollMarquee({ words, className }: { words: string[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const a = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : "6%", reduce ? 0 : "-26%"]);
  const b = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : "-26%", reduce ? 0 : "6%"]);
  const row = (words.join("  ·  ") + "  ·  ").repeat(3);
  return (
    <div ref={ref} aria-hidden="true" className={cn("select-none overflow-hidden py-6 sm:py-10", className)}>
      <m.p style={{ x: a }} className="whitespace-nowrap font-display text-5xl font-bold uppercase leading-none tracking-tight text-transparent [-webkit-text-stroke:1.5px_rgb(var(--navy-900)/0.55)] sm:text-8xl will-change-transform">{row}</m.p>
      <m.p style={{ x: b }} className="mt-2 whitespace-nowrap font-display text-5xl font-bold uppercase leading-none tracking-tight text-brand-600/90 sm:mt-4 sm:text-8xl will-change-transform">{row}</m.p>
    </div>
  );
}
