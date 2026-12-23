"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Empty, Labeled, Panel, control, dangerBtn, deleteWithConfirm, smallBtn, smallPrimary } from "@/components/admin/ui";
import { useToast } from "@/components/ui/Toast";
import { useUnsavedGuard } from "@/lib/hooks/useUnsavedGuard";
import { createSpeaker, deleteSpeaker, updateSpeaker } from "@/services/speakers";
import type { Speaker } from "@/lib/types";

const blank = { name: "", roleTitle: "", institution: "", avatarUrl: "", bio: "", linkedinUrl: "" };
const FIELDS = [["name", "Full name", true], ["roleTitle", "Role or title", true], ["institution", "Institution", true], ["avatarUrl", "Photo address", false], ["linkedinUrl", "LinkedIn address", false]] as const;

export default function SpeakersScreen({ speakers, reload }: { speakers: Speaker[]; reload: () => Promise<void> }) {
  const { toast } = useToast();
  const [f, setF] = useState<typeof blank | null>(null);
  useUnsavedGuard(!!f && JSON.stringify(f) !== JSON.stringify(blank));
  const toggle = async (s: Speaker) => {
    try { await updateSpeaker(s.id, { isActive: !s.isActive }); toast("success", `${s.name} is ${s.isActive ? "hidden" : "shown"} on the site.`); await reload(); } catch { toast("error", "Could not save. Try again."); }
  };
  return (
    <Panel title="Speakers" count={speakers.length} action={!f && <button type="button" onClick={() => setF(blank)} className={smallPrimary}><Plus className="h-4 w-4" aria-hidden="true" />New speaker</button>}>
      {f && (
        <form className="fade-in mb-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 sm:p-5" onSubmit={async (e) => {
          e.preventDefault();
          try {
            await createSpeaker({ ...f, avatarUrl: f.avatarUrl || null, order: speakers.length, isActive: true } as Partial<Speaker>);
            toast("success", `${f.name} added.`); setF(null); await reload();
          } catch (x) { toast("error", x instanceof Error ? x.message : "Could not add the speaker."); }
        }}>
          {FIELDS.map(([k, label, req]) => <Labeled key={k} label={label}>{(id) => <input id={id} required={req} type={k.endsWith("Url") ? "url" : "text"} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={control} />}</Labeled>)}
          <Labeled label="Bio" className="sm:col-span-2">{(id) => <textarea id={id} rows={3} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} className={`${control} h-auto py-2.5`} />}</Labeled>
          <div className="flex gap-2 sm:col-span-2"><button type="submit" className={smallPrimary}>Add speaker</button><button type="button" onClick={() => setF(null)} className={smallBtn}>Cancel</button></div>
        </form>
      )}
      {!speakers.length ? <Empty>No speakers yet.</Empty> : (
        <ul className="divide-y divide-slate-100">
          {speakers.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-sm font-bold text-white">
                  {s.avatarUrl ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.avatarUrl} alt="" className="h-full w-full object-cover" /> : s.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0"><p className="truncate text-sm font-semibold">{s.name}</p><p className="truncate text-sm text-ink-3">{s.roleTitle}, {s.institution}</p></div>
              </div>
              <div className="flex gap-1">
                <button type="button" aria-pressed={s.isActive} onClick={() => void toggle(s)} className={smallBtn}>{s.isActive ? "Shown" : "Hidden"}<span className="sr-only">: {s.name}</span></button>
                <button type="button" onClick={async () => { if (await deleteWithConfirm(s.name, () => deleteSpeaker(s.id), toast)) await reload(); }} className={dangerBtn}>Delete<span className="sr-only"> {s.name}</span></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
