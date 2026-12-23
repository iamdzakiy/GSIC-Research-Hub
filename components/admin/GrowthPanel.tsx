"use client";
import { useEffect, useState } from "react";
import { Copy, ExternalLink, Send } from "lucide-react";
import { apiFetch, extractError } from "@/lib/apiFetch";

interface Goal { label: string; value: number; target?: number; note?: string }
interface Data { goals: Goal[]; pendingStories: number; digest: string }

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

  if (error) return <p role="alert" className="glass rounded-2xl p-6 text-sm text-red-300">{error}</p>;
  if (!data) return <p className="glass rounded-2xl p-6 text-sm text-white/40">Loading…</p>;
  return (
    <div className="space-y-6">
      <section className="glass rounded-2xl p-6">
        <h3 className="font-semibold font-heading">Goals</h3>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.goals.map((g) => (
            <li key={g.label} className="rounded-xl bg-white/5 p-4">
              <p className="text-3xl font-bold tabular-nums">{g.value}{g.target ? <span className="text-base font-medium text-white/40"> / {g.target}</span> : null}</p>
              <p className="mt-1 text-xs text-white/60">{g.label}</p>
              {g.note && <p className="mt-1 text-xs text-white/40">{g.note}</p>}
              {g.target ? <div className="mt-2 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-mint" style={{ width: `${Math.min(100, (g.value / g.target) * 100)}%` }} /></div> : null}
            </li>
          ))}
        </ul>
        <a href="https://vercel.com/hohoho1/gsic-research-hub/analytics" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm text-mint underline">Visitors and page views in Vercel <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>
      </section>

      <section className="glass rounded-2xl p-6">
        <h3 className="font-semibold font-heading">Weekly message for the group</h3>
        <p className="mt-1 text-xs text-white/50">Three open opportunities and the newest article. Edit it, then send it yourself. Nothing is sent from here.</p>
        <textarea aria-label="Weekly message" value={text} onChange={(e) => setText(e.target.value)} rows={16} className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white focus:border-mint focus:outline-none" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => void navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })} className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-sm font-semibold text-navy"><Copy className="h-4 w-4" aria-hidden="true" />{copied ? "Copied" : "Copy"}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold"><Send className="h-4 w-4" aria-hidden="true" />Open in WhatsApp</a>
        </div>
      </section>

      <section className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-6">
        <p className="text-sm"><strong>{data.pendingStories}</strong> student {data.pendingStories === 1 ? "story" : "stories"} waiting for review (drafts in the Blog tab).</p>
        <button type="button" onClick={onReviewStories} className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold">Open the Blog tab</button>
      </section>
    </div>
  );
}
