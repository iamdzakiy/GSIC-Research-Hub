import Link from "next/link";
import { TransitionLink } from "@/components/motion/ViewTransitions";
import { ArrowRight } from "lucide-react";
import { daysLeft } from "@/lib/opportunity-status";
import { cn } from "@/lib/cn";

export interface RailItem { href: string; title: string; org: string; deadline: string; tag: string }

/** "Closes in 5 days" wording, used by every rail and card. */
export function closesIn(deadline: string): string {
  const d = daysLeft(deadline);
  return d < 0 ? "Closed" : d === 0 ? "Closes today" : d === 1 ? "Closes tomorrow" : `Closes in ${d} days`;
}

/** One short horizontal snap rail. Several of these beat one long list. */
export default function OppRail({ title, kicker, href, cta, items, empty }: {
  title: string; kicker?: string; href: string; cta: string; items: RailItem[]; empty: string;
}) {
  return (
    <section className="py-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          {kicker && <p className="label-mono text-brand-700">{kicker}</p>}
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
        </div>
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">{cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
      {items.length ? (
        <ul className="rail -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0" tabIndex={0} aria-label={title}>
          {items.map((i) => {
            const urgent = daysLeft(i.deadline) <= 7;
            return (
              <li key={i.href} data-vt-card className="w-[78%] shrink-0 snap-start sm:w-72">
                <TransitionLink href={i.href} className="lift flex h-full min-h-[10.5rem] flex-col rounded-xl border border-slate-200 bg-white p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                  <span className="label-mono text-ink-3">{i.tag}</span>
                  <span data-vt="title" className="mt-2 line-clamp-2 font-display text-lg font-semibold leading-snug text-ink">{i.title}</span>
                  <span className="mt-1 truncate text-sm text-ink-3">{i.org}</span>
                  <span className={cn("mt-auto pt-3 text-sm font-semibold", urgent ? "text-danger-700" : "text-ink-2")}>{closesIn(i.deadline)}</span>
                </TransitionLink>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-ink-3">{empty}</p>
      )}
    </section>
  );
}
