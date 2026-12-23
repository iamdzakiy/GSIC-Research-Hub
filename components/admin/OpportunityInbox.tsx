"use client";
// Admin inbox: paste many announcements, review each draft beside its source, publish by hand. Also CSV import, stale queue, reports and stats.
import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { apiFetch, extractError } from "@/lib/apiFetch";
import { cn } from "@/lib/cn";

interface Draft { id: string; title: string; organizer: string; type: string; deadline: string; link: string | null; summary: string | null; levels: string[]; requiredDocuments: string[]; fundingType: string | null; fundingAmount: string | null; sourceUrl: string | null; sourceText: string | null; missingFields: string[]; submittedById: string | null; duplicateOf: string | null }
interface Data {
  drafts: Draft[];
  stale: { id: string; slug: string; title: string; deadline: string; verifiedAt: string | null }[];
  reports: { id: string; reason: string; createdAt: string; opportunity: { slug: string; title: string } }[];
  top: { id: string; title: string; views: number; clicks: number; _count: { savedBy: number } }[];
}
interface CsvRow { line: number; title: string; action: string; errors: string[]; duplicateOf?: string }

const card = "rounded-2xl border border-slate-200 bg-white p-5 text-slate-800";
const btn = "press inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:border-brand-600 disabled:opacity-50";
const primary = "press inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50";
const area = "w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none";
const day = (s: string) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

const readImage = (file: File) => new Promise<{ data: string; mediaType: string }>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve({ data: String(r.result).split(",")[1] ?? "", mediaType: file.type });
  r.onerror = () => reject(r.error);
  r.readAsDataURL(file);
});

export default function OpportunityInbox({ onEdit, refreshKey }: { onEdit: (draft: unknown) => void; refreshKey: number }) {
  const [data, setData] = useState<Data | null>(null);
  const [paste, setPaste] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const [csv, setCsv] = useState("");
  const [rows, setRows] = useState<CsvRow[] | null>(null);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    const r = await apiFetch("/api/admin/inbox");
    if (r.ok) setData(await r.json()); else setNote(await extractError(r));
  }, []);
  useEffect(() => { load(); }, [load, refreshKey]);

  const act = useCallback(async (action: string, ids: string[]) => {
    if (!ids.length) return;
    const r = await apiFetch("/api/admin/inbox", { method: "PATCH", body: JSON.stringify({ action, ids }) });
    if (!r.ok) return setNote(await extractError(r));
    const b = await r.json();
    setNote(b.skipped ? `${b.done} done, ${b.skipped} held back because the deadline is missing.` : `${b.done} done.`);
    setPicked([]); load();
  }, [load]);

  // Keyboard review: J and K move, E edits, P publishes. Ignored while typing.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(t.tagName) || document.querySelector("[role=dialog]")) return;
      const list = data?.drafts ?? [];
      if (e.key === "j") setAt((x) => Math.min(x + 1, list.length - 1));
      else if (e.key === "k") setAt((x) => Math.max(x - 1, 0));
      else if (e.key === "e" && list[at]) onEdit(list[at]);
      else if (e.key === "p" && list[at]) act("publish", [list[at]!.id]);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [data, at, onEdit, act]);

  const run = async () => {
    // Announcements are separated by a line with only ---. A lone link is fetched.
    const texts = paste.split(/^\s*---+\s*$/m).map((t) => t.trim()).filter(Boolean);
    const sources: { label: string; body: () => Promise<Record<string, unknown>> }[] = [
      ...texts.map((t, i) => ({ label: `Text ${i + 1}`, body: async () => (/^https?:\/\/\S+$/.test(t) ? { url: t } : { text: t }) })),
      ...files.map((f) => ({ label: f.name, body: async () => ({ image: await readImage(f) }) })),
    ];
    if (!sources.length) return;
    setBusy(true); setLog([]);
    let failed = 0;
    for (const s of sources) {
      try {
        const r = await apiFetch("/api/admin/inbox", { method: "POST", body: JSON.stringify(await s.body()) });
        const line = r.ok ? `${s.label}: draft "${(await r.json()).title}"` : `${s.label}: ${await extractError(r)}`;
        if (!r.ok) failed++;
        setLog((l) => [...l, line]);
      } catch { failed++; setLog((l) => [...l, `${s.label}: could not be sent`]); }
    }
    if (!failed) { setPaste(""); setFiles([]); }
    setBusy(false); load();
  };

  const runCsv = async (apply: boolean) => {
    setBusy(true);
    const r = await apiFetch("/api/admin/opportunities/csv", { method: "POST", body: JSON.stringify({ csv, apply }) });
    if (r.ok) { const b = await r.json(); setRows(b.rows); if (apply) { setNote("Import saved."); load(); } } else setNote(await extractError(r));
    setBusy(false);
  };

  const count = (a: string) => rows?.filter((r) => r.action === a).length ?? 0;
  return (
    <div className="space-y-6">
      {note && <p role="status" className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm text-slate-800">{note}</p>}

      <section className={card}>
        <h3 className="font-semibold">Add announcements</h3>
        <p className="mt-1 text-xs text-slate-500">Paste text or links. Put a line with --- between announcements. Each becomes a draft; nothing is published by itself.</p>
        <textarea rows={6} value={paste} onChange={(e) => setPaste(e.target.value)} aria-label="Announcements" className={cn(area, "mt-3")} />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="text-sm">Posters <input type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} className="text-xs" /></label>
          <button type="button" onClick={run} disabled={busy || (!paste.trim() && !files.length)} className={primary}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Make drafts</button>
        </div>
        {log.length > 0 && <ul className="mt-3 space-y-1 text-xs text-slate-600" aria-live="polite">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Drafts to review ({data?.drafts.length ?? 0})</h3>
          <div className="flex items-center gap-2"><span className="text-xs text-slate-500">J / K move, E edit, P publish</span><button type="button" onClick={() => act("publish", picked)} disabled={!picked.length} className={primary}>Publish {picked.length || ""} selected</button></div>
        </div>
        {!data ? <p className="mt-3 text-sm text-slate-500">Loading…</p> : !data.drafts.length ? <p className="mt-3 text-sm text-slate-500">The inbox is empty. Student submissions also arrive here.</p> : (
          <ul className="mt-3 space-y-3">
            {data.drafts.map((d, i) => (
              <li key={d.id} className={cn("grid gap-4 rounded-xl border p-4 lg:grid-cols-2", i === at ? "border-brand-600" : "border-slate-200")} onClick={() => setAt(i)}>
                <div className="min-w-0">
                  <label className="flex items-start gap-2">
                    <input type="checkbox" checked={picked.includes(d.id)} onChange={() => setPicked((p) => (p.includes(d.id) ? p.filter((x) => x !== d.id) : [...p, d.id]))} className="mt-1" />
                    <span className="font-semibold">{d.title}</span>
                  </label>
                  <p className="text-sm text-slate-500">{d.organizer} · {d.type}{d.submittedById ? " · student submission" : ""}</p>
                  {d.duplicateOf && <p className="mt-2 rounded-md bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700">Possible duplicate of: {d.duplicateOf}</p>}
                  {d.missingFields.length > 0 && <p className="mt-2 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-800">Not found in the source: {d.missingFields.join(", ")}</p>}
                  <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <div><dt className="text-xs text-slate-500">Check the date</dt><dd><mark className="rounded bg-amber-100 px-1">{d.missingFields.includes("deadline") ? "No deadline yet" : day(d.deadline)}</mark></dd></div>
                    <div><dt className="text-xs text-slate-500">Check the amount</dt><dd><mark className="rounded bg-amber-100 px-1">{d.fundingAmount || "Not stated"}</mark></dd></div>
                  </dl>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => onEdit(d)} className={btn}>Review and edit</button>
                    <button type="button" onClick={() => act("publish", [d.id])} disabled={d.missingFields.includes("deadline")} className={primary}>Publish</button>
                    <button type="button" onClick={() => act("archive", [d.id])} className={btn}>Discard</button>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">Source</p>
                  {d.sourceUrl && <a href={d.sourceUrl} target="_blank" rel="noopener noreferrer" className="block break-all text-xs text-brand-700 underline">{d.sourceUrl}</a>}
                  <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs">{d.sourceText ?? d.summary ?? "No source text stored."}</pre>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={card}>
        <h3 className="font-semibold">CSV or Google Sheet import</h3>
        <p className="mt-1 text-xs text-slate-500">First row: type, title, organizer, deadline, link, slug, summary… Lists are separated by ; . Same slug updates that listing. Always do the dry run first.</p>
        <textarea rows={5} value={csv} onChange={(e) => { setCsv(e.target.value); setRows(null); }} aria-label="CSV rows" className={cn(area, "mt-3 font-mono text-xs")} />
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => runCsv(false)} disabled={busy || !csv.trim()} className={btn}>Dry run</button>
          <button type="button" onClick={() => runCsv(true)} disabled={busy || !rows || !(count("create") + count("update"))} className={primary}>Save {count("create")} new, {count("update")} updates</button>
        </div>
        {rows && <ul className="mt-3 max-h-60 space-y-1 overflow-auto text-xs">{rows.map((r) => <li key={r.line} className={r.errors.length ? "text-rose-700" : "text-slate-700"}>Row {r.line}: {r.action} · {r.title}{r.duplicateOf ? ` · looks like ${r.duplicateOf}` : ""}{r.errors.length ? ` · ${r.errors.join("; ")}` : ""}</li>)}</ul>}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h3 className="font-semibold">Reports ({data?.reports.length ?? 0})</h3>
          <ul className="mt-3 space-y-2 text-sm">{data?.reports.map((r) => <li key={r.id} className="flex items-center justify-between gap-2"><a href={`/opportunities/${r.opportunity.slug}`} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate underline">{r.opportunity.title}</a><span className="shrink-0 text-xs text-rose-700">{r.reason.replace("_", " ")}</span><button type="button" onClick={() => act("resolve", [r.id])} className={btn}>Done</button></li>)}</ul>
          {data && !data.reports.length && <p className="mt-2 text-sm text-slate-500">No open reports.</p>}
        </section>
        <section className={card}>
          <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Stale ({data?.stale.length ?? 0})</h3></div>
          <p className="text-xs text-slate-500">Past deadline, or not verified in 30 days.</p>
          <ul className="mt-3 max-h-72 space-y-2 overflow-auto text-sm">{data?.stale.map((s) => <li key={s.id} className="flex items-center justify-between gap-2"><span className="min-w-0"><a href={`/opportunities/${s.slug}`} target="_blank" rel="noopener noreferrer" className="block truncate underline">{s.title}</a><span className="text-xs text-slate-500">{new Date(s.deadline) < new Date() ? "Past deadline" : "Needs verification"} · {day(s.deadline)}</span></span><span className="flex shrink-0 gap-1"><button type="button" onClick={() => act("verify", [s.id])} className={btn}>Verified</button><button type="button" onClick={() => act("archive", [s.id])} className={btn}>Archive</button></span></li>)}</ul>
        </section>
      </div>

      <section className={card}>
        <h3 className="font-semibold">Most viewed</h3>
        <div className="mt-3 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-500"><th className="py-1">Listing</th><th>Views</th><th>Saves</th><th>Outbound clicks</th></tr></thead>
          <tbody>{data?.top.map((t) => <tr key={t.id} className="border-t border-slate-100"><td className="max-w-xs truncate py-1.5">{t.title}</td><td>{t.views}</td><td>{t._count.savedBy}</td><td>{t.clicks}</td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
