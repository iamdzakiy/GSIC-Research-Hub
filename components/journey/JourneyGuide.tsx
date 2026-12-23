"use client";
// "Your GSIC path": five steps from new account to first event, with the next one spelled out.
// Group membership cannot be verified, so it is remembered on this device once the link is clicked.
import { useEffect, useState } from "react";
import Link from "next/link";
import { m, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { apiFetch } from "@/lib/apiFetch";
import { confetti } from "@/lib/confetti";
import { GROUP_FLAG, journeySteps, profileProgress } from "@/lib/journey";
import type { UserProfile } from "@/lib/types";
import { DUR, EASE_OUT } from "@/lib/motion";

const DONE_FLAG = "gsic_journey_done";

export default function JourneyGuide({ profile, eventCount, welcome }: { profile: UserProfile | null; eventCount: number; welcome?: boolean }) {
  const reduce = useReducedMotion();
  const [saved, setSaved] = useState(0);
  const [group, setGroup] = useState(false);

  useEffect(() => {
    try { setGroup(localStorage.getItem(GROUP_FLAG) === "1"); } catch { /* storage blocked */ }
    let live = true;
    apiFetch("/api/saved").then((r) => (r.ok ? r.json() : null)).then((b) => { if (live && Array.isArray(b?.saved)) setSaved(b.saved.length); }).catch(() => undefined);
    return () => { live = false; };
  }, []);

  const { pct } = profileProgress(profile);
  const steps = journeySteps({ profilePct: pct, groupJoined: group, savedCount: saved, eventCount });
  const doneCount = steps.filter((s) => s.done).length;
  const nextIdx = steps.findIndex((s) => !s.done);
  const next = nextIdx === -1 ? null : steps[nextIdx]!;

  useEffect(() => {
    if (nextIdx !== -1 || !profile) return;
    try { if (localStorage.getItem(DONE_FLAG)) return; localStorage.setItem(DONE_FLAG, "1"); } catch { return; }
    confetti("event");
  }, [nextIdx, profile]);

  const firstName = (profile?.name ?? "").split(/\s+/)[0] || "there";
  return (
    <section aria-label="Your GSIC path" className="overflow-hidden rounded-2xl bg-navy text-white">
      <div className="bp-grid-dark relative p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="label-mono text-mint">{welcome ? "Welcome aboard" : "Your GSIC path"}</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">{next ? (welcome ? `Hei ${firstName}, here is how to get the most out of GSIC.` : `Next up, ${firstName}: ${next.title.toLowerCase()}.`) : `You are all set, ${firstName}. Go make something great.`}</h2>
          </div>
          <p className="label-mono text-slate-400" aria-live="polite">{doneCount} / {steps.length} done</p>
        </div>

        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount}>
          <m.div initial={{ width: 0 }} animate={{ width: `${(doneCount / steps.length) * 100}%` }} transition={{ duration: reduce ? 0 : DUR.setPiece, ease: EASE_OUT }} className="h-full rounded-full bg-logo-gradient" />
        </div>

        <ol className="mt-6 grid gap-2 sm:grid-cols-5">
          {steps.map((s, i) => {
            const now = i === nextIdx;
            return (
              <li key={s.key} aria-current={now ? "step" : undefined}
                className={cn("rounded-xl border p-3.5 transition-colors", s.done ? "border-mint/30 bg-mint/10" : now ? "border-mint bg-white/10" : "border-white/10 bg-white/[0.03] opacity-70")}>
                <span className={cn("grid h-6 w-6 place-items-center rounded-full text-xs font-bold", s.done ? "bg-mint text-navy" : now ? "bg-white text-navy" : "bg-white/10 text-slate-300")}>
                  {s.done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
                </span>
                <p className="mt-2 text-sm font-semibold leading-tight">{s.title}</p>
              </li>
            );
          })}
        </ol>

        {next && (
          <m.div key={next.key} initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.slow, ease: EASE_OUT }} className="mt-5 flex flex-col gap-3 rounded-xl border border-white/15 bg-white/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-sm leading-6 text-slate-200">{next.hint}</p>
            {next.external ? (
              <a href={next.href} target="_blank" rel="noopener noreferrer" onClick={() => { try { localStorage.setItem(GROUP_FLAG, "1"); } catch { /* ignore */ } setGroup(true); }}
                className="press inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-mint px-5 text-sm font-semibold text-navy hover:bg-mint-300">{next.cta} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
            ) : (
              <Link href={next.href} className="press inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-mint px-5 text-sm font-semibold text-navy hover:bg-mint-300">{next.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            )}
          </m.div>
        )}
      </div>
    </section>
  );
}
