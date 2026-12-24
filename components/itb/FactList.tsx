"use client";
import { useState } from "react";
import { FactBadge, FactSource } from "@/components/itb/FactBadge";
import { chip } from "@/components/hub/buttons";
import { PLACES, type Fact } from "@/lib/itb-facts";

const FILTERS = [["", "Semua"], ["fakta", "Fakta"], ["mitos", "Kata orang"]] as const;

export default function FactList({ facts }: { facts: Fact[] }) {
  const [kind, setKind] = useState<"" | Fact["kind"]>("");
  const shown = facts.filter((f) => !kind || f.kind === kind);
  return (
    <>
      <div role="group" aria-label="Saring cerita" className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)} className={`${chip(kind === id)} min-h-11 px-4`}>{label} <span className="tnum opacity-90">{id ? facts.filter((f) => f.kind === id).length : facts.length}</span></button>)}
      </div>
      <ul className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
        {shown.map((f) => (
          <li key={f.id} className="fade-in mb-4 break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><FactBadge kind={f.kind} /><span className="text-xs text-ink-3">{PLACES.find((p) => p.id === f.place)!.name}</span></div>
            <h3 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight text-ink">{f.title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-ink-2">{f.text}</p>
            <FactSource fact={f} className="mt-3 text-ink-3" />
          </li>
        ))}
      </ul>
    </>
  );
}
