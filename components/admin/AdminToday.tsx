"use client";
import { m } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { STAGGER } from "@/lib/motion";

export interface QueueItem { key: string; tab: string; count: number; label: string; hint: string }

/** The first admin screen: only what is waiting for a decision, each row leading to where it is handled. */
export default function AdminToday({ queue, error, onOpen, onRetry }: { queue: QueueItem[] | null; error: string; onOpen: (tab: string) => void; onRetry: () => void }) {
  if (error) return (
    <div role="alert" className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
      <p>{error}</p>
      <button type="button" onClick={onRetry} className="mt-3 h-10 rounded-lg border border-slate-300 px-4 font-semibold text-slate-800 hover:bg-slate-50">Try again</button>
    </div>
  );
  if (!queue) return <div role="status" className="space-y-3"><span className="sr-only">Loading what needs attention</span>{[0, 1, 2].map((i) => <div key={i} className="skeleton h-20 rounded-2xl" aria-hidden="true" />)}</div>;
  const open = queue.filter((q) => q.count > 0);
  return (
    <section aria-labelledby="today-h">
      <h2 id="today-h" className="font-display text-xl font-bold tracking-tight text-slate-900">Needs your attention</h2>
      {open.length === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-mint-700" aria-hidden="true" />
          <p className="text-sm text-slate-700">Nothing is waiting. A good moment to add an opportunity or send the weekly message.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {open.map((q, i) => (
            <m.li key={q.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * STAGGER }}>
              <button type="button" onClick={() => onOpen(q.tab)} className="group flex w-full items-center gap-4 p-4 text-left transition-colors duration-150 hover:bg-slate-50 sm:p-5">
                <span className="w-12 shrink-0 text-right font-display text-3xl font-bold tabular-nums text-brand-700">{q.count}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-slate-900">{q.label}</span>
                  <span className="mt-0.5 block text-sm text-slate-600">{q.hint}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </m.li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        {[["tabInbox", "Import an opportunity"], ["tabBlog", "Write an article"], ["tabGrowth", "Copy the weekly message"]].map(([tab, label]) => (
          <button key={tab} type="button" onClick={() => onOpen(tab)} className="h-11 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:border-brand-400 hover:text-brand-800">{label}</button>
        ))}
      </div>
    </section>
  );
}
