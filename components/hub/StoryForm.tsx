"use client";
import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import ErrorSummary from "@/components/ui/ErrorSummary";
import { btnPrimary, btnSecondary, input } from "@/components/hub/buttons";
import { apiFetch } from "@/lib/apiFetch";
import { fieldErrors } from "@/lib/validation/auth";
import { storySchema } from "@/lib/validation/story";
import { T } from "@/lib/text";

const FIELDS = [
  { key: "program", label: T.stories.program, hint: T.stories.programHint, rows: 0 },
  { key: "name", label: T.stories.name, hint: T.stories.nameHint, rows: 0 },
  { key: "story", label: T.stories.story, hint: T.stories.storyHint, rows: 7 },
  { key: "prep", label: T.stories.prep, hint: T.stories.prepHint, rows: 5 },
  { key: "tips", label: T.stories.tips, hint: T.stories.tipsHint, rows: 3 },
] as const;
const REFS = Object.fromEntries([...FIELDS.map((f) => [f.key, { id: `cerita-${f.key}`, label: f.label }]), ["consent", { id: "cerita-consent", label: T.stories.consentLabel }]]);
const EMPTY = { program: "", name: "", story: "", prep: "", tips: "", consent: false };

export default function StoryForm() {
  const { user, loading } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  if (!user) return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <p className="font-display text-lg font-semibold text-ink">{T.stories.signIn}</p>
      <Link href="/auth?mode=signin&next=/cerita/tulis" className={`${btnPrimary} mt-5`}>{T.stories.signInBtn}</Link>
    </div>
  );
  if (sent) return (
    <div role="status" className="rounded-2xl border border-mint/40 bg-mint/10 p-8 text-center">
      <p className="font-display text-lg font-semibold text-ink">{T.stories.thanks}</p>
      <p className="mt-2 text-sm text-ink-2">{T.stories.thanksHint}</p>
      <Link href="/cerita" className={`${btnSecondary} mt-5`}>{T.stories.others}</Link>
    </div>
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = storySchema.safeParse(form);
    if (!parsed.success) { setErrors(fieldErrors(parsed.error)); setAttempt((n) => n + 1); return; }
    setErrors({}); setBusy(true);
    try {
      const res = await apiFetch("/api/stories", { method: "POST", body: JSON.stringify(parsed.data) });
      const body = await res.json().catch(() => null);
      if (!res.ok) { setErrors({ ...(body?.fieldErrors ?? {}), form: body?.error ?? T.stories.failed }); setAttempt((n) => n + 1); return; }
      setSent(true);
    } catch {
      setErrors({ form: T.stories.offline });
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <ErrorSummary errors={errors} fields={REFS} attempt={attempt} title={T.stories.fixTitle} />
      {errors.form && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{errors.form}</p>}
      {FIELDS.map((f) => {
        const id = `cerita-${f.key}`;
        const props = { id, value: form[f.key], "aria-invalid": !!errors[f.key], "aria-describedby": `${id}-help`, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [f.key]: e.target.value }) };
        return (
          <div key={f.key}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{f.label}</label>
            {f.rows ? <textarea {...props} rows={f.rows} className={`${input(!!errors[f.key])} h-auto py-2.5`} /> : <input {...props} className={input(!!errors[f.key])} />}
            <p id={`${id}-help`} className={`mt-1.5 text-xs ${errors[f.key] ? "text-rose-600" : "text-ink-3"}`}>{errors[f.key] ?? f.hint}</p>
          </div>
        );
      })}
      <div>
        <label className="flex items-start gap-2.5 text-sm text-ink-2">
          <input id="cerita-consent" type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} aria-invalid={!!errors.consent} className="mt-0.5 h-4 w-4 accent-brand-600" />
          <span>{T.stories.consent}</span>
        </label>
        {errors.consent && <p className="mt-1.5 text-xs text-rose-600">{errors.consent}</p>}
      </div>
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{T.stories.send}</button>
    </form>
  );
}
