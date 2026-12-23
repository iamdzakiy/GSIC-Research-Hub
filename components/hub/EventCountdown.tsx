"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { T } from "@/lib/text";

const pad = (n: number) => String(n).padStart(2, "0");

/** Live d/h/m/s to the next dated event. Renders nothing server-side to avoid a clock mismatch, and nothing once it has started. */
export default function EventCountdown({ title, href, startIso }: { title: string; href: string; startIso: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const t = new Date(startIso).getTime();
    const tick = () => setLeft(t - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startIso]);
  if (left === null || left <= 0) return null;
  const s = Math.floor(left / 1000);
  const parts: [string, string][] = [[String(Math.floor(s / 86400)), T.home.d], [pad(Math.floor((s % 86400) / 3600)), T.home.h], [pad(Math.floor((s % 3600) / 60)), T.home.m], [pad(s % 60), T.home.s]];
  return (
    <Link href={href} className="hero-late mt-8 inline-flex max-w-full flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur transition-colors hover:border-mint">
      <span className="min-w-0">
        <span className="label-mono block text-mint">{T.home.nextEvent}</span>
        <span className="block max-w-[16rem] truncate text-sm font-semibold text-white">{title}</span>
      </span>
      <span className="flex gap-3" role="timer" aria-label={`${parts.map(([n, u]) => `${n} ${u}`).join(" ")} left`}>
        {parts.map(([n, u]) => (
          <span key={u} className="text-center" aria-hidden="true">
            <span className="tnum block font-display text-2xl font-bold leading-none text-white">{n}</span>
            <span className="label-mono text-[10px] text-slate-400">{u}</span>
          </span>
        ))}
      </span>
    </Link>
  );
}
