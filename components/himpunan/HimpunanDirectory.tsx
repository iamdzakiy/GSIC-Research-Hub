"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { AtSign, MapPin, Search } from "lucide-react";
import { btnSecondary, chip } from "@/components/hub/buttons";
import { RUMPUN, findHimpunan, type Campus, type Himpunan, type Rumpun } from "@/lib/himpunan";

/** A small jacket in the himpunan's own colours: outside on the body, inside on the open collar. */
function Jacket({ colors, shirt }: { colors: string[]; shirt: boolean }) {
  const [out, inside = out] = colors;
  // FSRD has no jacket: a black T-shirt with a red star.
  if (shirt) return (
    <svg viewBox="0 0 64 60" className="h-14 w-14 shrink-0 transition-transform duration-[var(--dur-base)] group-hover:-rotate-6" aria-hidden="true">
      <path d="M22 6 L4 18 L12 30 L16 27 V56 H48 V27 L52 30 L60 18 L42 6 Q32 15 22 6z" fill={out} stroke="rgb(var(--ink-3))" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 24 l2.9 6.1 6.6 .9 -4.8 4.6 1.2 6.6 -5.9 -3.2 -5.9 3.2 1.2 -6.6 -4.8 -4.6 6.6 -.9z" fill={inside} />
    </svg>
  );
  return (
    <svg viewBox="0 0 64 60" className="h-14 w-14 shrink-0 transition-transform duration-[var(--dur-base)] group-hover:-rotate-6" aria-hidden="true">
      <path d="M22 6 L6 15 L3 42 L12 44 L14 28 V56 H50 V28 L52 44 L61 42 L58 15 L42 6z" fill={out} stroke="rgb(var(--ink-3))" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M22 6 L32 26 L42 6 Q32 11 22 6z" fill={inside} stroke="rgb(var(--ink-3))" strokeWidth="1.5" strokeLinejoin="round" /><path d="M32 26 V56" stroke="rgb(var(--ink-3))" strokeWidth="1.5" />
    </svg>
  );
}

const CAMPUSES: Campus[] = ["Ganesha", "Jatinangor", "Cirebon"];
export default function HimpunanDirectory({ list }: { list: Himpunan[] }) {
  const [q, setQ] = useState("");
  const [rumpun, setRumpun] = useState<Rumpun | "">("");
  const [campus, setCampus] = useState<Campus | "">("");
  const dq = useDeferredValue(q);
  const found = useMemo(() => findHimpunan(list, { q: dq, rumpun, campus }), [list, dq, rumpun, campus]);
  const groups = (Object.keys(RUMPUN) as Rumpun[]).map((r) => ({ r, items: found.filter((h) => h.rumpun === r) })).filter((g) => g.items.length);
  const clear = () => { setQ(""); setRumpun(""); setCampus(""); };
  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,24rem)_1fr] lg:items-end">
        <div>
          <label htmlFor="cari-himpunan" className="text-sm font-semibold text-ink">Cari himpunan</label>
          <span className="relative mt-1.5 block"><Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <input id="cari-himpunan" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="geologi, maroon, Labtek V" autoComplete="off" className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-base text-ink focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20" /></span>
        </div>
        <div role="group" aria-label="Kampus" className="flex flex-wrap gap-2">
          {CAMPUSES.map((x) => <button key={x} type="button" aria-pressed={campus === x} onClick={() => setCampus(campus === x ? "" : x)} className={`${chip(campus === x)} min-h-11 px-4`}>{x}</button>)}
        </div>
      </div>
      <div role="group" aria-label="Rumpun" className="rail -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {(Object.entries(RUMPUN) as [Rumpun, { name: string }][]).map(([id, r]) => <button key={id} type="button" aria-pressed={rumpun === id} onClick={() => setRumpun(rumpun === id ? "" : id)} className={`${chip(rumpun === id)} min-h-11 shrink-0 px-4`}>{r.name}</button>)}
      </div>
      <p className="mt-4 text-sm text-ink-3" aria-live="polite"><span className="tnum font-semibold text-ink">{found.length}</span> himpunan</p>
      {groups.length === 0 && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8"><p className="font-display text-xl font-bold text-ink">Tidak ada yang cocok.</p><p className="mt-1 text-sm text-ink-2">Coba nama jurusannya, atau warna yang lebih umum seperti “biru”.</p><button type="button" onClick={clear} className={`${btnSecondary} mt-4`}>Hapus pencarian</button></div>
      )}
      {groups.map(({ r, items }) => (
        <section key={r} aria-labelledby={`r-${r}`} className="mt-10">
          <h2 id={`r-${r}`} className="font-display text-2xl font-bold tracking-tight text-ink">{RUMPUN[r].name}</h2>
          <p className="mt-1 text-sm text-ink-2">{RUMPUN[r].line}</p>
          <ul className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-3">
            {items.map((h) => (
              <li key={h.name} className="group flex gap-4 p-5 shadow-[0_0_0_1px_rgb(226_232_240)]">
                <Jacket colors={h.colors} shirt={h.rumpun === "sd"} />
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold leading-tight tracking-tight text-ink">{h.name}</h3>
                  <p className="mt-0.5 text-sm leading-5 text-ink-3">{h.full}</p>
                  <p className="mt-2 text-sm font-semibold leading-5 text-ink-2">{h.majors.join(", ")} <span className="font-normal text-ink-3">({h.faculty})</span></p>
                  <p className="mt-2 text-sm leading-5 text-ink-2">{h.jacket}</p>
                  <p className="mt-1.5 flex gap-1.5 text-sm leading-5 text-ink-2"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-3" aria-hidden="true" /><span>{h.base}</span></p>
                  {h.note && <p className="mt-1.5 text-sm leading-5 text-ink-3">{h.note}</p>}
                  {h.ig && <a href={`https://www.instagram.com/${h.ig}/`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-700 underline sm:min-h-0"><AtSign className="h-3.5 w-3.5" aria-hidden="true" />{h.ig}<span className="sr-only"> di Instagram (tab baru)</span></a>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
