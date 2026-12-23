"use client";
// Sign-up asks for five things. Everything else is asked here, in place, at the moment a feature needs it:
// LinkedIn when posting for a partner, ID Line when contacting a team, faculty when an event needs it.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2, X } from "lucide-react";
import { z } from "zod";
import { useAuth } from "@/components/AuthContext";
import NimField, { type NimAvailability } from "@/components/portal/NimField";
import ErrorSummary from "@/components/ui/ErrorSummary";
import { useDialog } from "@/lib/hooks/useDialog";
import { updateUserProfile } from "@/services/userService";
import { NIM_TAKEN, isItb, nimLabel, parseNim } from "@/lib/nim";
import { FACULTY_MAJOR_MAP, FACULTY_NAMES, type UserProfile } from "@/lib/types";
import { fieldErrors, nameSchema } from "@/lib/validation/auth";
import { lineIdSchema, linkedinSchema, refineFacultyMajor, refineNim, whatsappSchema } from "@/lib/validation/profile";
import { cn } from "@/lib/cn";

export type GateField = "name" | "nim" | "faculty" | "major" | "whatsapp" | "linkedinUrl" | "lineId";
const ORDER: GateField[] = ["name", "nim", "faculty", "major", "whatsapp", "linkedinUrl", "lineId"];
const LABEL: Record<GateField, string> = { name: "Full name", nim: "NIM", faculty: "Faculty or school", major: "Major", whatsapp: "WhatsApp", linkedinUrl: "LinkedIn profile", lineId: "ID Line" };
const INPUT = {
  name: { autoComplete: "name", placeholder: "As on your student card" },
  whatsapp: { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "0812 3456 7890" },
  linkedinUrl: { inputMode: "url", autoComplete: "url", placeholder: "linkedin.com/in/your-name" },
  lineId: { autoComplete: "off", placeholder: "Your ID Line" },
} as const;
const need = (msg: string) => z.string().trim().min(1, msg);
const RULE = { name: nameSchema, nim: z.string(), faculty: need("Choose your faculty or school"), major: need("Choose your major"), whatsapp: whatsappSchema, linkedinUrl: linkedinSchema, lineId: lineIdSchema };

export const missingFields = (p: UserProfile | null | undefined, wanted: GateField[]): GateField[] => ORDER.filter((k) => wanted.includes(k) && !p?.[k]);

function ProfileSheet({ fields, reason, onClose, onSaved }: { fields: GateField[] | null; reason: string; onClose: () => void; onSaved: () => void }) {
  const { user, userProfile, refreshProfile } = useAuth();
  const institution = userProfile?.institution || "ITB";
  const [v, setV] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);
  const [avail, setAvail] = useState<NimAvailability>("idle");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const open = !!fields?.length;
  useDialog(box, open, onClose);
  useEffect(() => { if (open) { setV({ faculty: userProfile?.faculty ?? "" }); setErrors({}); setAttempt(0); } }, [open, userProfile?.faculty]);
  if (!fields?.length) return null;

  const set = (patch: Record<string, string>) => { setV((p) => ({ ...p, ...patch })); setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in patch)))); };
  const setNim = (nim: string) => {
    const n = isItb(institution) ? parseNim(nim) : null;
    set({ nim, ...(n?.valid && n.faculty && n.major ? { faculty: n.faculty, major: n.major } : {}) });
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation(); // the sheet can sit inside another form
    const shape = Object.fromEntries(fields!.map((k) => [k, RULE[k]]));
    const values = { ...Object.fromEntries(fields!.map((k) => [k, v[k] ?? ""])), institution, ...(v.faculty ? { faculty: v.faculty } : {}) };
    const parsed = z.object({ ...shape, institution: z.string(), faculty: shape.faculty ?? z.string().optional() })
      .superRefine((d, ctx) => { const x = d as { nim?: string; faculty?: string; major?: string; institution: string }; if (fields!.includes("nim")) refineNim(x, ctx, true); if (fields!.includes("major")) refineFacultyMajor(x, ctx); })
      .safeParse(values);
    const bad = parsed.success ? (avail === "taken" ? { nim: NIM_TAKEN } : null) : fieldErrors(parsed.error);
    if (bad) { setErrors(bad); setAttempt((n) => n + 1); return; }
    if (!user || !parsed.success) return;
    setBusy(true);
    try {
      await updateUserProfile(user.id, parsed.data as Partial<UserProfile>);
      await refreshProfile();
      onSaved();
    } catch (err) { setErrors({ form: err instanceof Error ? err.message : "Could not save. Try again." }); }
    finally { setBusy(false); }
  }

  const cls = (k: string) => cn("h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2", errors[k] ? "border-rose-400 focus:ring-rose-500/20" : "border-slate-300 focus:border-brand-600 focus:ring-brand-600/20");
  const a11y = (k: string) => ({ id: `gate-${k}`, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `gate-${k}-err` : undefined });
  const title = fields.length === 1 ? `Add your ${fields[0] === "nim" ? nimLabel(institution) : LABEL[fields[0]!]}` : "A few details first";
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-900/50 sm:items-center" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="gate-title" className="sheet-in max-h-[90svh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="gate-title" className="font-display text-lg font-bold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{reason} You only do this once.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-500 hover:text-slate-800"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>
        <form className="mt-5 space-y-4" onSubmit={(e) => void save(e)} noValidate>
          {fields.length > 1 && <ErrorSummary errors={errors} attempt={attempt} fields={Object.fromEntries(fields.map((k) => [k, { id: k === "nim" ? "nim" : `gate-${k}`, label: LABEL[k] }]))} />}
          {fields.map((k) => {
            if (k === "nim") return <NimField key={k} institution={institution} value={v.nim ?? ""} onChange={setNim} error={errors.nim} onAvailability={setAvail} />;
            return (
              <div key={k}>
                <label htmlFor={`gate-${k}`} className="mb-1.5 block text-sm font-medium text-slate-700">{LABEL[k]}</label>
                {k === "faculty" ? (
                  <select {...a11y(k)} value={v.faculty ?? ""} onChange={(e) => set({ faculty: e.target.value, major: "" })} className={cls(k)}>
                    <option value="">Select faculty or school</option>
                    {Object.entries(FACULTY_NAMES).map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
                  </select>
                ) : k === "major" ? (
                  <select {...a11y(k)} value={v.major ?? ""} disabled={!v.faculty} onChange={(e) => set({ major: e.target.value })} className={cn(cls(k), "disabled:bg-slate-50")}>
                    <option value="">{v.faculty ? "Select major" : "Choose a faculty first"}</option>
                    {(FACULTY_MAJOR_MAP[v.faculty ?? ""] ?? []).map((m) => <option key={m.code} value={m.name}>{m.name}</option>)}
                  </select>
                ) : <input {...a11y(k)} {...INPUT[k]} value={v[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} className={cls(k)} />}
                {errors[k] && <p id={`gate-${k}-err`} role="alert" className="mt-1.5 text-xs text-rose-600">{errors[k]}</p>}
              </div>
            );
          })}
          {errors.form && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{errors.form}</p>}
          <button type="submit" disabled={busy} className="press inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70">
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Save and continue
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * `ensure([...])` resolves true at once when the profile already has those fields. Otherwise it opens a sheet that asks
 * only for the missing ones, and resolves true after saving or false when closed. Render `sheet` once, outside any <form>.
 */
export function useProfileGate(reason: string): { ensure: (wanted: GateField[]) => Promise<boolean>; sheet: ReactNode } {
  const { userProfile } = useAuth();
  const [fields, setFields] = useState<GateField[] | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);
  const finish = useCallback((ok: boolean) => { setFields(null); resolver.current?.(ok); resolver.current = null; }, []);
  const ensure = useCallback((wanted: GateField[]) => {
    const missing = missingFields(userProfile, wanted);
    if (!missing.length) return Promise.resolve(true);
    return new Promise<boolean>((resolve) => { resolver.current = resolve; setFields(missing); });
  }, [userProfile]);
  return { ensure, sheet: <ProfileSheet fields={fields} reason={reason} onClose={() => finish(false)} onSaved={() => finish(true)} /> };
}

export function useNimGate(): { hasNim: boolean; ensureNim: () => Promise<boolean>; sheet: ReactNode } {
  const { userProfile } = useAuth();
  const { ensure, sheet } = useProfileGate("It links your event registration and test results to you. Only you and the GSIC team can see it.");
  return { hasNim: !!userProfile?.nim, ensureNim: () => ensure(["nim"]), sheet };
}

/** Dashboard banner for accounts without a NIM. */
export function NimBanner() {
  const { userProfile, loading } = useAuth();
  const gate = useNimGate();
  if (loading || !userProfile || gate.hasNim) return null;
  return (
    <>
      <div role="region" aria-label="Add your NIM" className="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">Add your {nimLabel(userProfile.institution)}</p>
          <p className="text-sm text-slate-600">You need it before you can register for an event or start a test.</p>
        </div>
        <button type="button" onClick={() => void gate.ensureNim()} className="press inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700">Add it now</button>
      </div>
      {gate.sheet}
    </>
  );
}
