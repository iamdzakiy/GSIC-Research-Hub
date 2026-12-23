import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Chapter } from "@/components/motion/ScrollStory";

/** The five steps as a swipe rail, for screens where pinning the page would cost three screens of scrolling. */
export default function JourneyPath({ chapters }: { chapters: Chapter[] }) {
  return (
    <section aria-labelledby="path-h" className="bg-navy py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 id="path-h" className="font-display text-2xl font-bold tracking-tight">From first look to submitted</h2>
        <p className="mt-1 text-sm text-slate-300">Five steps. Swipe to follow them.</p>
        <ol tabIndex={0} aria-labelledby="path-h" className="rail -mx-4 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3">
          {chapters.map((c, i) => (
            <li key={c.kicker} className="relative w-[78%] max-w-xs shrink-0 snap-start">
              <span aria-hidden="true" className="mb-4 flex items-center gap-2">
                <span className="tnum grid h-8 w-8 place-items-center rounded-full bg-mint font-display text-sm font-bold text-navy">{i + 1}</span>
                <span className="h-0.5 flex-1 bg-logo-gradient" />
              </span>
              <article className="flex h-[17rem] flex-col rounded-2xl border border-white/15 bg-navy-800 p-5">
                <p className="text-sm font-semibold text-mint">{c.kicker}</p>
                <h3 className="mt-2 font-display text-xl font-bold leading-tight tracking-tight">{c.title}</h3>
                <p className="mt-2 line-clamp-4 text-sm leading-6 text-slate-300">{c.body}</p>
                <p className="mt-auto text-sm text-slate-300"><span className="tnum font-semibold text-white">{c.stat.value}</span> {c.stat.label}</p>
                <Link href={c.href} className="press mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-mint">{c.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
