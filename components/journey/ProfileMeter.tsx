"use client";
// Completeness meter for the settings page: what is left, one tap each.
import Link from "next/link";
import { m, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { profileProgress } from "@/lib/journey";
import type { UserProfile } from "@/lib/types";

export default function ProfileMeter({ profile }: { profile: UserProfile | null }) {
  const reduce = useReducedMotion();
  const { pct, items, missing } = profileProgress(profile);
  return (
    <section aria-label="Profile completeness" className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold text-ink">{pct >= 100 ? "Your profile is complete. Nice work." : `Your profile is ${pct}% complete`}</p>
        <span className="tnum label-mono text-ink-3">{items.length - missing.length}/{items.length}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <m.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: reduce ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-logo-gradient" />
      </div>
      {missing.length > 0 && (
        <>
          <p className="mt-3 text-sm text-ink-2">A complete profile means better teammate matches and a quicker event sign-up. Still missing:</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {missing.map((i) => <li key={i.key}><Link href={i.href} className="inline-flex h-8 items-center rounded-full border border-slate-300 px-3 text-[13px] font-medium text-ink-2 hover:border-brand-600 hover:text-brand-700">+ {i.label}</Link></li>)}
          </ul>
        </>
      )}
      {missing.length === 0 && <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-2"><Check className="h-4 w-4 text-mint-700" aria-hidden="true" /> Everything is filled in.</p>}
    </section>
  );
}
