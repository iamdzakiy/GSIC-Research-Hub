"use client";
import { useEffect, useState } from "react";
import { Copy, ExternalLink, Send } from "lucide-react";
import { Rows } from "@/components/admin/ui";
import { apiFetch, extractError } from "@/lib/apiFetch";

interface Goal { label: string; value: number; target?: number; note?: string; weeks: number[]; weekNote: string }
interface Data { goals: Goal[]; pendingStories: number; digest: string }

/** Eight weeks as one line. Every point is a count of real rows; an empty week is a zero, not a gap. */
function Weeks({ values, note }: { values: number[]; note: string }) {
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => [4 + (i * 152) / (values.length - 1), 36 - (v / max) * 30] as const);
  const last = pts[pts.length - 1]!;
  return (
    <figure className="mt-3">
      <svg viewBox="0 0 160 40" className="h-10 w-full text-brand-600" preserveAspectRatio="none" role="img" aria-label={`Last 8 weeks, oldest first: ${values.join(", ")}`}>
        <line x1="4" x2="156" y1="36" y2="36" stroke="#E2E8F0" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <line x1={last[0]} x2={last[0]} y1={last[1]} y2={last[1]} stroke="currentColor" strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="mt-1 flex justify-between gap-2 text-xs text-ink-3"><span>8 weeks, {note}</span><span className="tnum font-semibold text-ink-2">{values[values.length - 1]}</span></figcaption>
    </figure>
  );
}

export default function GrowthPanel({ onReviewStories }: { onReviewStories: () => void }) {
  const [data, setData] = useState<Data | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void (async () => {
      const r = await apiFetch("/api/admin/growth");
      if (!r.ok) return setError(await extractError(r));
      const d = (await r.json()) as Data;
      setData(d);
      setText(d.digest);
    })().catch(() => setError("Could not load the numbers."));
  }, []);

  if (error) return <p role="alert" className="border border-slate-200 bg-white rounded-2xl p-6 text-sm text-rose-700">{error}</p>;
  if (!data) return <Rows />;
  return (
    <div className="space-y-6">
      <section className="border border-slate-200 bg-white rounded-2xl p-6">
        <h3 className="font-semibold font-display">Goals</h3>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.goals.map((g) => (
            <li key={g.label} className="rounded-xl bg-slate-50 p-4">
              <p className="text-3xl font-bold tabular-nums">{g.value}{g.target ? <span className="text-base font-medium text-ink-3"> / {g.target}</span> : null}</p>
              <p className="mt-1 text-xs text-ink-3">{g.label}</p>
              {g.note && <p className="mt-1 text-xs text-ink-3">{g.note}</p>}
              {g.target ? <div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-mint" style={{ width: `${Math.min(100, (g.value / g.target) * 100)}%` }} /></div> : null}
              <Weeks values={g.weeks} note={g.weekNote} />
            </li>
          ))}
        </ul>
        <a href="https://vercel.com/hohoho1/gsic-research-hub/analytics" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm text-mint-800 underline">Visitors and page views in Vercel <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>
      </section>

      <section className="border border-slate-200 bg-white rounded-2xl p-6">
        <h3 className="font-semibold font-display">Weekly message for the group</h3>
        <p className="mt-1 text-xs text-ink-3">Three open opportunities and the newest article. Edit it, then send it yourself. Nothing is sent from here.</p>
        <textarea aria-label="Weekly message" value={text} onChange={(e) => setText(e.target.value)} rows={16} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-ink focus:border-brand-600 focus:outline-none" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => void navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })} className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-sm font-semibold text-navy"><Copy className="h-4 w-4" aria-hidden="true" />{copied ? "Copied" : "Copy"}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold"><Send className="h-4 w-4" aria-hidden="true" />Open in WhatsApp</a>
        </div>
      </section>

      <section className="border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 rounded-2xl p-6">
        <p className="text-sm"><strong>{data.pendingStories}</strong> student {data.pendingStories === 1 ? "story" : "stories"} waiting for review.</p>
        <button type="button" onClick={onReviewStories} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold">Review them in Today</button>
      </section>
    </div>
  );
}
