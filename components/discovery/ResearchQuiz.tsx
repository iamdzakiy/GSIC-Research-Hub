"use client";
import { useState } from "react";
import Link from "next/link";
import { PATHS, QUESTIONS, matchesPath, scoreFit, type Path } from "@/lib/research-fit";
import { closesIn, type RailItem } from "@/components/discovery/OppRail";

export default function ResearchQuiz({ items }: { items: (RailItem & { text: string })[] }) {
  const [answers, setAnswers] = useState<Path[]>([]);
  const done = answers.length === QUESTIONS.length;
  const q = QUESTIONS[answers.length];
  if (!done && q) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <p className="label-mono text-ink-3">Question {answers.length + 1} of {QUESTIONS.length}</p>
        <fieldset className="mt-2">
          <legend className="font-display text-xl font-bold text-ink">{q.q}</legend>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => (
              <button key={o.label} type="button" onClick={() => setAnswers([...answers, o.path])} className="press min-h-12 rounded-xl border border-slate-300 px-4 py-3 text-left text-sm font-medium text-ink-2 hover:border-brand-600 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">{o.label}</button>
            ))}
          </div>
        </fieldset>
        {answers.length > 0 && <button type="button" onClick={() => setAnswers(answers.slice(0, -1))} className="mt-3 text-sm font-semibold text-brand-700">Back</button>}
      </div>
    );
  }
  const path = scoreFit(answers);
  const p = PATHS[path];
  const matched = items.filter((i) => matchesPath(path, i.text));
  const list = (matched.length ? matched : items).slice(0, 3);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" role="status">
      <p className="label-mono text-brand-700">A good place to start</p>
      <h3 className="mt-1 font-display text-2xl font-bold text-ink">{p.title}</h3>
      <p className="mt-2 text-sm leading-6 text-ink-2">{p.why}</p>
      {list.length > 0 ? (
        <>
          <p className="mt-4 text-sm font-semibold text-ink">{matched.length ? "Open calls that look like a match" : "No exact match is open. These research calls are open now"}</p>
          <ul className="mt-2 divide-y divide-slate-200">
            {list.map((i) => <li key={i.href}><Link href={i.href} className="flex justify-between gap-3 py-2.5 text-sm hover:text-brand-700"><span className="font-medium">{i.title}</span><span className="shrink-0 text-ink-3">{closesIn(i.deadline)}</span></Link></li>)}
          </ul>
        </>
      ) : <p className="mt-4 text-sm text-ink-3">No research call is open right now. Take the first step below while you wait.</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={p.step.href} className="press inline-flex h-11 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">{p.step.label}</Link>
        <button type="button" onClick={() => setAnswers([])} className="text-sm font-semibold text-brand-700">Start over</button>
      </div>
    </div>
  );
}
