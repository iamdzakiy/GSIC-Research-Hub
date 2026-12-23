"use client";
import { useId, useState } from "react";
import { Plus, Search, X } from "lucide-react";

const SHOWN = 8;

/** A long list made short: what you picked sits on top, a search box finds the rest, and only a few suggestions show until you type. */
export default function SkillPicker({ title, items, selected, max, onChange }: {
  title: string; items: readonly { id: string; label: string }[]; selected: string[]; max: number; onChange: (next: string[]) => void;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const full = selected.length >= max;
  const rest = items.filter((i) => !selected.includes(i.id));
  const hits = q.trim() ? rest.filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase())) : rest.slice(0, SHOWN);
  const add = (v: string) => { if (!full) { onChange([...selected, v]); setQ(""); } };
  return (
    <div role="group" aria-labelledby={`${id}-t`}>
      <p id={`${id}-t`} className="text-sm font-medium text-ink">{title} <span className="tnum font-normal text-ink-3">{selected.length} of {max}</span></p>
      {selected.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label={`${title}, chosen`}>
          {selected.map((s) => (
            <li key={s}><button type="button" onClick={() => onChange(selected.filter((x) => x !== s))} className="press inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand-600 px-3.5 text-sm font-medium text-white">
              {items.find((i) => i.id === s)?.label ?? s}<X className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only">, remove</span>
            </button></li>
          ))}
        </ul>
      )}
      {full ? <p className="mt-2 text-xs text-ink-3">That is the maximum. Remove one to add another.</p> : (
        <>
          {rest.length > SHOWN && (
            <label className="relative mt-2 block">
              <span className="sr-only">Search {title.toLowerCase()}</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hits[0]) add(hits[0].id); } }} placeholder={`Search ${rest.length} more`} autoComplete="off"
                className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-ink focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20" />
            </label>
          )}
          <ul className="mt-2 flex flex-wrap gap-2" aria-label={`${title}, suggestions`}>
            {hits.map((i) => <li key={i.id}><button type="button" onClick={() => add(i.id)} className="press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 text-sm text-ink-2 hover:border-brand-600"><Plus className="h-3.5 w-3.5" aria-hidden="true" />{i.label}</button></li>)}
            {q && !hits.length && <li className="text-sm text-ink-3" role="status">Nothing matches &ldquo;{q}&rdquo;.</li>}
          </ul>
        </>
      )}
    </div>
  );
}
