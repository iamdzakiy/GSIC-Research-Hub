"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import EventEditor from "@/components/admin/EventEditor";
import MarkCompleted, { CertificateToggle } from "@/components/admin/MarkCompleted";
import { Empty, Labeled, Panel, control, dangerBtn, deleteWithConfirm, endOfDayWib, readJson, smallBtn, smallPrimary } from "@/components/admin/ui";
import { useToast } from "@/components/ui/Toast";
import { useUnsavedGuard } from "@/lib/hooks/useUnsavedGuard";
import { apiFetch } from "@/lib/apiFetch";
import { deleteEvent } from "@/services/events";
import type { GSICEvent } from "@/lib/types";

const blank = { title: "", type: "bootcamp", shortDescription: "", description: "", startDate: "", endDate: "", registrationDeadline: "", location: "", maxParticipants: "", hasPreTest: false, hasPostTest: false, preTestExplanation: "", postTestExplanation: "" };

function NewEvent({ onDone, onCancel }: { onDone: (title: string) => void; onCancel: () => void }) {
  const { toast } = useToast();
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  useUnsavedGuard(JSON.stringify(f) !== JSON.stringify(blank));
  const set = (p: Partial<typeof blank>) => setF((x) => ({ ...x, ...p }));
  const text = (k: "title" | "shortDescription" | "location", label: string, req = false) => <Labeled label={label}>{(id) => <input id={id} required={req} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} className={control} />}</Labeled>;
  const date = (k: "startDate" | "endDate" | "registrationDeadline", label: string) => <Labeled label={label}>{(id) => <input id={id} type="date" required value={f[k]} onChange={(e) => set({ [k]: e.target.value })} className={control} />}</Labeled>;
  return (
    <form className="fade-in mb-6 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      try {
        await readJson(await apiFetch("/api/events", { method: "POST", body: JSON.stringify({ ...f, startDate: new Date(`${f.startDate}T00:00:00+07:00`).toISOString(), endDate: endOfDayWib(f.endDate), registrationDeadline: endOfDayWib(f.registrationDeadline), shortDescription: f.shortDescription || f.description.slice(0, 100), maxParticipants: Number(f.maxParticipants) || 50, currentParticipants: 0, status: "upcoming", clusters: [], modules: [], speakers: [] }) }));
        onDone(f.title);
      } catch (x) { toast("error", x instanceof Error ? x.message : "Could not create the event."); } finally { setBusy(false); }
    }}>
      <div className="grid gap-4 sm:grid-cols-2">
        {text("title", "Title", true)}
        <Labeled label="Type">{(id) => <select id={id} value={f.type} onChange={(e) => set({ type: e.target.value })} className={control}><option value="bootcamp">Bootcamp (PKM)</option><option value="sandbox">Sandbox</option></select>}</Labeled>
        <div className="sm:col-span-2">{text("shortDescription", "One-line summary")}</div>
        <Labeled label="Description" className="sm:col-span-2">{(id) => <textarea id={id} required rows={3} value={f.description} onChange={(e) => set({ description: e.target.value })} className={`${control} h-auto py-2.5`} />}</Labeled>
        {date("startDate", "Starts")}{date("endDate", "Ends")}{date("registrationDeadline", "Registration closes")}
        {text("location", "Location")}
        <Labeled label="Seats">{(id) => <input id={id} type="number" min={1} placeholder="50" value={f.maxParticipants} onChange={(e) => set({ maxParticipants: e.target.value })} className={control} />}</Labeled>
      </div>
      {([["hasPreTest", "preTestExplanation", "Pre-test before the event"], ["hasPostTest", "postTestExplanation", "Post-test after the event"]] as const).map(([on, why, label]) => (
        <div key={on}>
          <label className="flex min-h-10 items-center gap-2 text-sm font-medium"><input type="checkbox" checked={f[on]} onChange={(e) => set({ [on]: e.target.checked })} className="h-5 w-5 accent-brand-600" />{label}</label>
          {f[on] && <textarea aria-label={`What the ${label.toLowerCase()} is for`} rows={2} placeholder="Tell participants what it is for" value={f[why]} onChange={(e) => set({ [why]: e.target.value })} className={`${control} mt-1 h-auto py-2.5`} />}
        </div>
      ))}
      <div className="flex gap-2"><button type="submit" disabled={busy} className={smallPrimary}>{busy ? "Creating" : "Create event"}</button><button type="button" onClick={onCancel} className={smallBtn}>Cancel</button></div>
    </form>
  );
}

export default function EventsScreen({ events, setEvents, reload }: { events: GSICEvent[]; setEvents: (fn: (l: GSICEvent[]) => GSICEvent[]) => void; reload: () => Promise<void> }) {
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<GSICEvent | null>(null);
  const patch = (id: string, p: Partial<GSICEvent>) => setEvents((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)));
  return (
    <Panel title="Events" count={events.length} action={!adding && <button type="button" onClick={() => setAdding(true)} className={smallPrimary}><Plus className="h-4 w-4" aria-hidden="true" />New event</button>}>
      {adding && <NewEvent onCancel={() => setAdding(false)} onDone={(t) => { setAdding(false); toast("success", `"${t}" created.`); void reload(); }} />}
      {!events.length ? <Empty>No events yet.</Empty> : (
        <ul className="divide-y divide-slate-100">
          {events.map((e) => (
            <li key={e.id} className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0"><p className="break-words text-sm font-semibold">{e.title}</p><p className="mt-0.5 text-sm text-ink-3">{e.type === "bootcamp" ? "Bootcamp" : "Sandbox"}, {e.status}</p></div>
              <div className="flex flex-wrap items-center gap-2">
                {e.slug && <CertificateToggle slug={e.slug} enabled={!!e.certificateEnabled} onDone={(v) => patch(e.id, { certificateEnabled: v })} />}
                {e.slug && <MarkCompleted slug={e.slug} status={e.status} onDone={(st) => patch(e.id, { status: st as GSICEvent["status"] })} />}
                <button type="button" onClick={() => setEditing(e)} className={smallBtn}>Edit<span className="sr-only"> {e.title}</span></button>
                <button type="button" onClick={async () => { if (await deleteWithConfirm(e.title, () => deleteEvent(e.id), toast, "Its tests and registrations go with it. This cannot be undone.")) setEvents((l) => l.filter((x) => x.id !== e.id)); }} className={dangerBtn}>Delete<span className="sr-only"> {e.title}</span></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <EventEditor event={editing} onClose={() => setEditing(null)} onSaved={(s) => { patch(s.id, s); setEditing(null); toast("success", "Event saved."); }} />}
    </Panel>
  );
}
