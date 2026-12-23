"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Upload } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { cn } from "@/lib/cn";
import { ADMIN_FILTERS, type AdminFilter } from "@/lib/admin-opportunities";
import { typeLabel } from "@/lib/opportunity-config";
import { deleteOpportunity } from "@/services/opportunities";
import { deleteCurated, getCurated } from "@/services/curated";
import type { CuratedOpportunity } from "@/lib/types";
import { chip } from "@/components/hub/buttons";
import { useToast } from "@/components/ui/Toast";
import { promptDialog } from "@/components/ui/Dialogs";
import { Empty, Labeled, Panel, Rows, control, dangerBtn, day, deleteWithConfirm, endOfDayWib, readJson, smallBtn, smallPrimary, tomorrow } from "@/components/admin/ui";
import { useOppActions } from "@/components/admin/useOppActions";

interface Row { id: string; slug: string; title: string; organizer: string; type: string; deadline: string; status: string; isPublished: boolean; link: string | null; verifiedAt: string | null; missingFields: string[] }
interface Page { items: Row[]; total: number; page: number; pageSize: number; counts: Record<string, number> }

const askDate = () => promptDialog({ title: "Move the deadline", body: "The listing closes at 23.59 WIB on this day.", action: "Move it", field: { label: "New deadline", type: "date", value: tomorrow() } });

export default function OpportunitiesScreen({ refreshKey, onEdit, onImport, onChanged }: { refreshKey: number; onEdit: (id: string | null) => void; onImport: () => void; onChanged: () => void }) {
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [filter, setFilter] = useState<AdminFilter>("all");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("deadline");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [quick, setQuick] = useState<{ title: string; type: string; organizer: string; deadline: string; link: string } | null>(null);
  const [curated, setCurated] = useState<CuratedOpportunity[]>([]);
  const seq = useRef(0);

  useEffect(() => { const t = setTimeout(() => { setTerm(q.trim()); setPage(1); }, 250); return () => clearTimeout(t); }, [q]);
  const load = useCallback(async () => {
    const mine = ++seq.current;
    setError("");
    try {
      const p = new URLSearchParams({ filter, sort, page: String(page), ...(term ? { q: term } : {}), ...(type ? { type } : {}) });
      const d = await readJson<Page>(await apiFetch(`/api/admin/opportunities?${p}`));
      if (mine === seq.current) { setData(d); setPicked((s) => new Set(d.items.filter((i) => s.has(i.id)).map((i) => i.id))); }
    } catch (e) { if (mine === seq.current) setError(e instanceof Error ? e.message : "Could not load the list."); }
  }, [filter, sort, page, term, type]);
  useEffect(() => { void load(); }, [load, refreshKey]);
  useEffect(() => { void getCurated({ pageSize: 100 }).then(setCurated).catch(() => undefined); }, []);

  const refresh = useCallback(async () => { await load(); onChanged(); }, [load, onChanged]);
  const { act, busy } = useOppActions(refresh);
  const ids = [...picked];
  const bulk = async (a: "archive" | "publish" | "verify") => { if (await act(a, ids)) setPicked(new Set()); };
  const extend = async (list: string[], name?: string) => { const d = await askDate(); if (d && (await act("extend", list, { deadline: endOfDayWib(d), name }))) setPicked(new Set()); };
  const all = !!data?.items.length && data.items.every((i) => picked.has(i.id));
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  const addQuick = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quick) return;
    try {
      await readJson(await apiFetch("/api/opportunities", { method: "POST", body: JSON.stringify({ title: quick.title, type: quick.type, organizer: quick.organizer, description: quick.title, deadline: endOfDayWib(quick.deadline), link: quick.link, status: "active", scope: "external" }) }));
      toast("success", `"${quick.title}" is live.`); setQuick(null); await refresh();
    } catch (x) { toast("error", x instanceof Error ? x.message : "Could not add it."); }
  };

  return (
    <div className="space-y-6">
      <Panel title="Opportunities" count={data?.counts.all} action={
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onImport} className={smallBtn}><Upload className="h-4 w-4" aria-hidden="true" />Import</button>
          <button type="button" onClick={() => setQuick(quick ? null : { title: "", type: "research", organizer: "", deadline: "", link: "" })} aria-expanded={!!quick} className={smallBtn}>Quick add</button>
          <button type="button" onClick={() => onEdit(null)} className={smallPrimary}><Plus className="h-4 w-4" aria-hidden="true" />New opportunity</button>
        </div>}>
        {quick && (
          <form onSubmit={addQuick} className="fade-in mb-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <Labeled label="Title" className="sm:col-span-2">{(id) => <input id={id} required minLength={3} value={quick.title} onChange={(e) => setQuick({ ...quick, title: e.target.value })} className={control} />}</Labeled>
            <Labeled label="Type">{(id) => <select id={id} value={quick.type} onChange={(e) => setQuick({ ...quick, type: e.target.value })} className={control}>{["research", "scholarship", "competition", "career"].map((t) => <option key={t} value={t}>{typeLabel(t)}</option>)}</select>}</Labeled>
            <Labeled label="Organizer">{(id) => <input id={id} required value={quick.organizer} onChange={(e) => setQuick({ ...quick, organizer: e.target.value })} className={control} />}</Labeled>
            <Labeled label="Deadline">{(id) => <input id={id} required type="date" min={tomorrow()} value={quick.deadline} onChange={(e) => setQuick({ ...quick, deadline: e.target.value })} className={control} />}</Labeled>
            <Labeled label="Link">{(id) => <input id={id} required type="url" placeholder="https://" value={quick.link} onChange={(e) => setQuick({ ...quick, link: e.target.value })} className={control} />}</Labeled>
            <div className="flex gap-2 sm:col-span-2"><button type="submit" className={smallPrimary}>Publish</button><button type="button" onClick={() => setQuick(null)} className={smallBtn}>Cancel</button></div>
          </form>
        )}

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_11rem]">
          <input type="search" aria-label="Search title or organizer" placeholder="Search title or organizer" value={q} onChange={(e) => setQ(e.target.value)} className={control} />
          <select aria-label="Type" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} className={control}><option value="">Every type</option>{["scholarship", "competition", "research", "career"].map((t) => <option key={t} value={t}>{typeLabel(t)}</option>)}</select>
          <select aria-label="Sort" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className={control}><option value="deadline">Deadline, earliest</option><option value="latest">Deadline, latest</option><option value="newest">Newest added</option><option value="title">Title</option></select>
        </div>
        <div role="group" aria-label="Show" className="mt-3 flex flex-wrap gap-2">
          {ADMIN_FILTERS.map(([k, label]) => <button key={k} type="button" aria-pressed={filter === k} onClick={() => { setFilter(k); setPage(1); setPicked(new Set()); }} className={cn(chip(filter === k), "min-h-10")}>{label}<span className="tnum opacity-75">{data?.counts[k] ?? ""}</span></button>)}
        </div>

        {error ? <p role="alert" className="mt-5 text-sm text-ink-2">{error} <button type="button" onClick={() => void load()} className="font-semibold text-brand-700 underline">Try again</button></p>
          : !data ? <div className="mt-5"><Rows n={6} /></div>
          : !data.items.length ? <div className="mt-5"><Empty>Nothing matches. Clear the search or pick another filter.</Empty></div> : (
            <>
              <div className="sticky top-16 z-10 mt-4 flex min-h-14 flex-wrap items-center gap-2 border-b border-slate-200 bg-white py-2">
                <label className="flex min-h-10 items-center gap-2 text-sm font-medium"><input type="checkbox" checked={all} onChange={() => setPicked(all ? new Set() : new Set(data.items.map((i) => i.id)))} className="h-5 w-5 rounded border-slate-300 accent-brand-600" />{ids.length ? `${ids.length} selected` : "Select this page"}</label>
                {ids.length > 0 && <div className="fade-in flex flex-wrap gap-2" role="group" aria-label="Actions for selected">
                  <button type="button" disabled={busy} onClick={() => void bulk("archive")} className={smallBtn}>Archive</button>
                  <button type="button" disabled={busy} onClick={() => void bulk("publish")} className={smallBtn}>Publish</button>
                  <button type="button" disabled={busy} onClick={() => void extend(ids)} className={smallBtn}>Move deadline</button>
                  <button type="button" disabled={busy} onClick={() => void bulk("verify")} className={smallBtn}>Mark checked</button>
                </div>}
              </div>
              <ul className="divide-y divide-slate-100">
                {data.items.map((o) => {
                  const closed = new Date(o.deadline) < new Date();
                  const state = o.status === "archived" ? "Archived" : !o.isPublished ? "Draft" : closed ? "Closed" : "Live";
                  return (
                    <li key={o.id} className={cn("flex flex-col gap-3 py-3 md:flex-row md:items-center", picked.has(o.id) && "bg-brand-50/60")}>
                      <label className="flex min-w-0 flex-1 items-start gap-3">
                        <input type="checkbox" checked={picked.has(o.id)} onChange={() => setPicked((s) => { const n = new Set(s); if (n.has(o.id)) n.delete(o.id); else n.add(o.id); return n; })} className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 accent-brand-600" />
                        <span className="min-w-0"><span className="block break-words text-sm font-semibold">{o.title}</span>
                          <span className="mt-0.5 block text-sm text-ink-3">{typeLabel(o.type)}, {o.organizer}</span>
                          <span className="mt-1 flex flex-wrap gap-x-3 text-xs text-ink-3"><span className={cn("font-semibold", state === "Live" ? "text-mint-800" : state === "Draft" ? "text-warning-800" : "text-ink-3")}>{state}</span><span className={closed ? "text-rose-700" : ""}>{o.missingFields.includes("deadline") ? "No deadline yet" : `${closed ? "Closed" : "Closes"} ${day(o.deadline)}`}</span><span>{o.verifiedAt ? `Checked ${day(o.verifiedAt)}` : "Never checked"}</span>{!o.link && <span className="font-medium text-rose-700">No link</span>}</span></span>
                      </label>
                      <div className="flex flex-wrap gap-1 pl-8 md:pl-0">
                        <button type="button" onClick={() => onEdit(o.id)} className={smallBtn}>Edit<span className="sr-only"> {o.title}</span></button>
                        {o.status === "archived" || !o.isPublished ? <button type="button" disabled={busy} onClick={() => void act("publish", [o.id], { name: o.title })} className={smallBtn}>Publish<span className="sr-only"> {o.title}</span></button> : <button type="button" disabled={busy} onClick={() => void act("archive", [o.id], { name: o.title })} className={smallBtn}>Archive<span className="sr-only"> {o.title}</span></button>}
                        <button type="button" onClick={async () => { if (await deleteWithConfirm(o.title, () => deleteOpportunity(o.id), toast, "Everyone who saved it loses it too. Archive it instead to keep the page.")) await refresh(); }} className={dangerBtn}>Delete<span className="sr-only"> {o.title}</span></button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {pages > 1 && <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3"><button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className={smallBtn}>Previous</button><p className="tnum text-sm text-ink-3">Page {page} of {pages}, {data.total} listings</p><button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className={smallBtn}>Next</button></nav>}
            </>
          )}
      </Panel>

      {curated.length > 0 && (
        <Panel title="Yearly openings" count={curated.length} hint="Programs that open around the same month every year.">
          <ul className="divide-y divide-slate-100">{curated.map((c) => <li key={c.id} className="flex items-center justify-between gap-3 py-2"><span className="min-w-0"><span className="block truncate text-sm font-medium">{c.title}</span><span className="text-xs text-ink-3">Opens {c.monthOpen}</span></span><button type="button" onClick={async () => { if (await deleteWithConfirm(c.title, () => deleteCurated(c.id), toast)) setCurated((l) => l.filter((x) => x.id !== c.id)); }} className={dangerBtn}>Delete<span className="sr-only"> {c.title}</span></button></li>)}</ul>
        </Panel>
      )}
    </div>
  );
}
