"use client";
// The first admin screen. Every group opens in place and each item is finished right here.
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ChevronDown, ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";
import { apiFetch } from "@/lib/apiFetch";
import { STORY_SERIES } from "@/lib/validation/story";
import { useToast } from "@/components/ui/Toast";
import { Rows, control, day, endOfDayWib, readJson, smallBtn, smallPrimary, tomorrow } from "@/components/admin/ui";
import { useOppActions } from "@/components/admin/useOppActions";

export interface QueueItem { key: string; tab: string; count: number; label: string; hint: string }
interface Draft { id: string; slug: string; title: string; organizer: string; type: string; deadline: string; link: string | null; fundingAmount: string | null; sourceUrl: string | null; sourceText: string | null; summary: string | null; missingFields: string[]; submittedById: string | null; duplicateOf: string | null }
interface Inbox { drafts: Draft[]; stale: { id: string; slug: string; title: string; deadline: string }[]; reports: { id: string; reason: string; createdAt: string; opportunity: { slug: string; title: string } }[] }
interface Story { id: string; title: string; excerpt: string | null; series?: string | null; author?: { name?: string | null } | null }
interface TeamPost { id: string; title: string; hiddenAt: string | null; owner: { name: string | null }; reports: { reason: string | null }[] }
interface Outbox { failed: number; last: { kind: string; lastError: string | null } | null }

const Line = ({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children: React.ReactNode }) => (
  <li className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
    <div className="min-w-0"><p className="break-words text-sm font-semibold text-ink">{title}</p>{sub && <p className="mt-0.5 break-words text-sm text-ink-3">{sub}</p>}</div>
    <div className="flex shrink-0 flex-wrap gap-2">{children}</div>
  </li>
);
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline">{children}<ExternalLink className="ml-1 inline h-3.5 w-3.5 text-ink-3" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>;

function DateFix({ id, label, busy, onSave }: { id: string; label: string; busy: boolean; onSave: (iso: string) => void }) {
  const [v, setV] = useState("");
  return (
    <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (v) onSave(endOfDayWib(v)); }}>
      <div><label htmlFor={`d-${id}`} className="mb-1 block text-xs font-medium text-ink-2">{label}</label><input id={`d-${id}`} type="date" min={tomorrow()} value={v} onChange={(e) => setV(e.target.value)} className={cn(control, "h-10 w-40")} /></div>
      <button type="submit" disabled={!v || busy} className={smallBtn}>Set date</button>
    </form>
  );
}

export default function AdminToday({ queue, error, onOpen, onChanged, onEditDraft, onEditStory }: {
  queue: QueueItem[] | null; error: string; onOpen: (tab: string) => void; onChanged: () => void | Promise<void>; onEditDraft: (draft: unknown) => void; onEditStory: (id: string) => void;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [stories, setStories] = useState<Story[] | null>(null);
  const [team, setTeam] = useState<TeamPost[] | null>(null);
  const [outbox, setOutbox] = useState<Outbox | null>(null);
  const [failed, setFailed] = useState("");

  const waiting = queue?.filter((q) => q.count > 0) ?? [];
  const current = touched ? open : (waiting[0]?.key ?? null);

  const load = useCallback(async (key: string | null) => {
    if (!key) return;
    setFailed("");
    try {
      if (key === "drafts" || key === "reports" || key === "expired") setInbox(await readJson<Inbox>(await apiFetch("/api/admin/inbox")));
      else if (key === "stories") setStories((await readJson<{ posts: Story[] }>(await apiFetch("/api/blog?status=draft&pageSize=100"))).posts.filter((p) => p.series === STORY_SERIES));
      else if (key === "team") setTeam((await readJson<{ calls: TeamPost[] }>(await apiFetch("/api/admin/reports"))).calls);
      else if (key === "email") setOutbox(await readJson<Outbox>(await apiFetch("/api/admin/outbox")));
    } catch (e) { setFailed(e instanceof Error ? e.message : "Could not load this list."); }
  }, []);
  useEffect(() => { void load(current); }, [current, load]);
  const refresh = useCallback(async () => { await Promise.all([load(current), onChanged()]); }, [current, load, onChanged]);
  const { act, busy } = useOppActions(refresh);

  const story = async (s: Story, status: "published" | "draft") => {
    try {
      await readJson(await apiFetch(`/api/blog/${s.id}`, { method: "PUT", body: JSON.stringify({ status }) }));
      toast("success", status === "published" ? `"${s.title}" is on the blog.` : "Back to draft.", status === "published" ? { label: "Undo", onClick: () => void story(s, "draft") } : undefined);
      await refresh();
    } catch (e) { toast("error", e instanceof Error ? e.message : "Could not save."); }
  };
  const teamPost = async (p: TeamPost, action: "hide" | "restore") => {
    try {
      await readJson(await apiFetch("/api/admin/reports", { method: "POST", body: JSON.stringify({ id: p.id, action }) }));
      toast("success", action === "hide" ? `"${p.title}" is hidden.` : `"${p.title}" is visible and its reports are cleared.`);
      await refresh();
    } catch (e) { toast("error", e instanceof Error ? e.message : "Could not save."); }
  };

  const body = (key: string) => {
    if (failed) return <p role="alert" className="px-5 py-4 text-sm text-ink-2">{failed} <button type="button" onClick={() => void load(key)} className="font-semibold text-brand-700 underline">Try again</button></p>;
    if (key === "drafts") {
      if (!inbox) return <div className="p-4"><Rows /></div>;
      const ready = inbox.drafts.filter((d) => !d.missingFields.length && !d.duplicateOf && d.link);
      return (
        <>
          {ready.length > 1 && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3"><p className="text-sm text-ink-2">{ready.length} drafts have every fact and a link.</p><button type="button" disabled={busy} onClick={() => void act("publish", ready.map((d) => d.id))} className={smallPrimary}>Publish these {ready.length}</button></div>}
          <ul className="divide-y divide-slate-100">
            {inbox.drafts.map((d) => {
              const noDate = d.missingFields.includes("deadline");
              return (
                <li key={d.id} className="px-4 py-4 sm:px-5">
                  <p className="break-words font-semibold text-ink">{d.title}</p>
                  <p className="mt-0.5 text-sm text-ink-3">{d.organizer}, {d.type}{d.submittedById ? ", sent by a student" : ""}. {noDate ? "No deadline in the source" : `Closes ${day(d.deadline)}`}{d.fundingAmount ? `. ${d.fundingAmount}` : ""}</p>
                  {d.duplicateOf && <p className="mt-2 text-sm font-medium text-rose-700">Looks like {d.duplicateOf}, which is already published.</p>}
                  {d.missingFields.filter((f) => f !== "deadline").length > 0 && <p className="mt-2 text-sm text-warning-800">Not in the source: {d.missingFields.filter((f) => f !== "deadline").join(", ")}</p>}
                  <details className="mt-2 text-sm"><summary className="cursor-pointer font-medium text-brand-700">Compare with the source</summary>
                    {(d.link || d.sourceUrl) && <p className="mt-2 break-all"><Out href={(d.sourceUrl || d.link)!}>{d.sourceUrl || d.link}</Out></p>}
                    <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-sans text-sm text-ink-2">{d.sourceText || d.summary || "No source text was stored."}</pre>
                  </details>
                  <div className="mt-3 flex flex-wrap items-end gap-2">
                    {noDate ? <DateFix id={d.id} label="Real deadline" busy={busy} onSave={(deadline) => void act("extend", [d.id], { deadline, name: d.title })} />
                      : <button type="button" disabled={busy} onClick={() => void act("publish", [d.id], { name: d.title })} className={smallPrimary}>Publish<span className="sr-only"> {d.title}</span></button>}
                    <button type="button" onClick={() => onEditDraft(d)} className={smallBtn}>Edit<span className="sr-only"> {d.title}</span></button>
                    <button type="button" disabled={busy} onClick={() => void act("archive", [d.id], { name: d.title })} className={smallBtn}>Archive<span className="sr-only"> {d.title}</span></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      );
    }
    if (key === "reports") return !inbox ? <div className="p-4"><Rows /></div> : <ul className="divide-y divide-slate-100">{inbox.reports.map((r) => <Line key={r.id} title={<Out href={`/opportunities/${r.opportunity.slug}`}>{r.opportunity.title}</Out>} sub={`Reported as ${r.reason.replace(/_/g, " ")} on ${day(r.createdAt)}`}><button type="button" disabled={busy} onClick={() => void act("resolve", [r.id])} className={smallPrimary}>Fixed<span className="sr-only">: {r.opportunity.title}</span></button></Line>)}</ul>;
    if (key === "expired") {
      if (!inbox) return <div className="p-4"><Rows /></div>;
      const list = inbox.stale.filter((s) => new Date(s.deadline) < new Date());
      return (
        <>
          {list.length > 1 && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3"><p className="text-sm text-ink-2">Archiving keeps the page for anyone who saved it.</p><button type="button" disabled={busy} onClick={() => void act("archive", list.slice(0, 100).map((s) => s.id))} className={smallPrimary}>Archive {list.length > 100 ? "the first 100" : `all ${list.length}`}</button></div>}
          <ul className="divide-y divide-slate-100">{list.slice(0, 30).map((s) => <Line key={s.id} title={<Out href={`/opportunities/${s.slug}`}>{s.title}</Out>} sub={`Closed ${day(s.deadline)}`}><DateFix id={s.id} label="Extended to" busy={busy} onSave={(deadline) => void act("extend", [s.id], { deadline, name: s.title })} /><button type="button" disabled={busy} onClick={() => void act("archive", [s.id], { name: s.title })} className={cn(smallBtn, "self-end")}>Archive<span className="sr-only"> {s.title}</span></button></Line>)}</ul>
          {list.length > 30 && <p className="px-5 py-3 text-sm text-ink-3">And {list.length - 30} more.</p>}
        </>
      );
    }
    if (key === "stories") return !stories ? <div className="p-4"><Rows /></div> : <ul className="divide-y divide-slate-100">{stories.map((s) => <Line key={s.id} title={<span lang="id">{s.title}</span>} sub={s.excerpt && <span lang="id">{s.excerpt}</span>}><button type="button" onClick={() => onEditStory(s.id)} className={smallBtn}>Read and edit<span className="sr-only"> {s.title}</span></button><button type="button" onClick={() => void story(s, "published")} className={smallPrimary}>Publish<span className="sr-only"> {s.title}</span></button></Line>)}</ul>;
    if (key === "team") return !team ? <div className="p-4"><Rows /></div> : <ul className="divide-y divide-slate-100">{team.map((p) => <Line key={p.id} title={<Out href={`/partners/${p.id}`}>{p.title}</Out>} sub={`${p.owner.name ?? "Someone"}, ${p.reports.length} ${p.reports.length === 1 ? "report" : "reports"}${p.hiddenAt ? ", hidden now" : ""}. ${p.reports.map((r) => r.reason).filter(Boolean).join("; ")}`}><button type="button" onClick={() => void teamPost(p, "restore")} className={smallBtn}>Keep it<span className="sr-only">: {p.title}</span></button>{!p.hiddenAt && <button type="button" onClick={() => void teamPost(p, "hide")} className={smallPrimary}>Hide<span className="sr-only"> {p.title}</span></button>}</Line>)}</ul>;
    if (key === "email") return !outbox ? <div className="p-4"><Rows n={1} /></div> : <ul><Line title={`${outbox.failed} failed`} sub={outbox.last?.lastError ? `Last problem (${outbox.last.kind}): ${outbox.last.lastError}` : undefined}><button type="button" onClick={async () => { try { const r = await readJson<{ retried: number }>(await apiFetch("/api/admin/outbox", { method: "POST" })); toast("success", `Trying ${r.retried} again.`); await refresh(); } catch (e) { toast("error", e instanceof Error ? e.message : "Could not retry."); } }} className={smallPrimary}>Send again</button></Line></ul>;
    return null;
  };

  if (error) return <div role="alert" className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-ink-2"><p>{error}</p><button type="button" onClick={() => void onChanged()} className={cn(smallBtn, "mt-3")}>Try again</button></div>;
  if (!queue) return <div role="status"><span className="sr-only">Loading what needs attention</span><Rows n={3} /></div>;
  return (
    <section aria-labelledby="today-h">
      <h2 id="today-h" className="font-display text-xl font-bold tracking-tight text-ink">Needs your attention</h2>
      {waiting.length === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6"><CheckCircle2 className="h-6 w-6 shrink-0 text-mint-700" aria-hidden="true" /><p className="text-sm text-ink-2">Nothing is waiting. A good moment to add an opportunity or send the weekly message.</p></div>
      ) : (
        <div className="mt-4 space-y-3">
          {waiting.map((q) => {
            const on = current === q.key;
            return (
              <div key={q.key} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <h3><button type="button" aria-expanded={on} aria-controls={`q-${q.key}`} onClick={() => { setTouched(true); setOpen(on ? null : q.key); }} className="flex w-full items-center gap-4 p-4 text-left hover:bg-slate-50 sm:p-5">
                  <span className="tnum w-12 shrink-0 text-right font-display text-3xl font-bold text-brand-700">{q.count}</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold text-ink">{q.label}</span><span className="mt-0.5 block text-sm font-normal text-ink-3">{q.hint}</span></span>
                  <ChevronDown className={cn("h-5 w-5 shrink-0 text-ink-3 transition-transform", on && "rotate-180")} aria-hidden="true" />
                </button></h3>
                {on && <div id={`q-${q.key}`} className="fade-in border-t border-slate-200">{body(q.key)}</div>}
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        {[["tabInbox", "Import opportunities"], ["tabBlog", "Write an article"], ["tabGrowth", "Copy the weekly message"]].map(([tab, label]) => <button key={tab} type="button" onClick={() => onOpen(tab!)} className="press h-11 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-ink-2 hover:border-brand-400">{label}</button>)}
      </div>
    </section>
  );
}
