"use client";
// "Baru di sini?" on every feature page. Inline on purpose: the tour and onboarding already use the one popup a visit may have.
// Closed in the server HTML. On someone's first visit to the page a tiny script opens it before paint, so nothing jumps.
import { useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown, CircleHelp } from "lucide-react";
import { GUIDES, type Guide, type GuideId } from "@/lib/guides";
import { cn } from "@/lib/cn";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const keyOf = (id: GuideId) => `gsic_guide_${id}`;

/** `quiet` keeps it closed on the first visit too, for pages where something else already leads (a form, a card deck, the welcome card). */
export default function PageGuide({ id, className, quiet = false }: { id: GuideId; className?: string; quiet?: boolean }) {
  const g: Guide = GUIDES[id];
  const box = useRef<HTMLDetailsElement>(null);
  useIsoLayoutEffect(() => {
    if (quiet) return;
    try {
      if (localStorage.getItem(keyOf(id))) return;
      if (box.current) box.current.open = true;
      localStorage.setItem(keyOf(id), "1");
    } catch { /* storage is blocked: it stays closed */ }
  }, [id, quiet]);

  return (
    <div className={className} lang="id">
      <details ref={box} suppressHydrationWarning className="group rounded-xl border border-brand-200 bg-brand-50">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 [&::-webkit-details-marker]:hidden">
          <CircleHelp className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
          <span>Baru di sini? Cara pakai halaman ini</span>
          <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-ink-3 transition-transform duration-[var(--dur-base)] group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="px-4 pb-4 text-sm leading-6 text-ink-2">
          <p className="max-w-3xl">{g.what}</p>
          <GuideSteps steps={g.steps} className="mt-3" />
          {g.note && <p className="mt-3 max-w-3xl text-ink-3">{g.note}</p>}
          <p className="mt-2"><Link href={`/panduan#${id}`} className="inline-flex min-h-11 items-center font-semibold text-brand-700 underline sm:min-h-0">Panduan lengkap dari awal sampai akhir</Link></p>
        </div>
      </details>
      {!quiet && <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `try{if(!localStorage.getItem("${keyOf(id)}"))document.currentScript.previousElementSibling.open=true}catch(e){}` }} />}
    </div>
  );
}

export function GuideSteps({ steps, className }: { steps: readonly string[]; className?: string }) {
  return (
    <ol className={cn("max-w-3xl space-y-2", className)}>
      {steps.map((s, i) => (
        <li key={s} className="flex gap-3">
          <span className="tnum mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-navy text-[11px] font-bold text-white" aria-hidden="true">{i + 1}</span>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}
