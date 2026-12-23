"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { updateUserProfile } from "@/services/userService";
import { INTERESTS, PREFERRED_ROLES } from "@/lib/profile-options";
import { confetti } from "@/lib/confetti";
import { cn } from "@/lib/cn";

const SEEN = "gsic_onboarding_seen";
/** Where each interest leads on the opportunities page. */
const TYPE_OF: Record<string, string> = { scholarship: "scholarship", career: "career", research: "research" };

export function recommendationHref(interests: string[]): { href: string; label: string }[] {
  const out: { href: string; label: string }[] = [];
  const types = Array.from(new Set(interests.map((i) => TYPE_OF[i]).filter(Boolean)));
  for (const t of types) out.push({ href: `/opportunities?type=${t}&status=open`, label: t === "scholarship" ? "Open scholarships" : t === "career" ? "Internships and careers" : "Research and publications" });
  if (interests.some((i) => !TYPE_OF[i])) out.push({ href: "/competitions", label: "Competitions for you" });
  if (!out.length) out.push({ href: "/opportunities?status=open", label: "Everything that is open" });
  return out;
}

/** First visit after signup: two quick picks (interests, role) saved to the profile, then links to what fits. Shown once per browser. */
export default function OnboardingWizard({ welcome }: { welcome: boolean }) {
  const { user, userProfile, refreshProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [picked, setPicked] = useState<string[]>([]);
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || !userProfile) return;
    let seen = false;
    try { seen = localStorage.getItem(SEEN) === "1"; } catch { /* ignore */ }
    if (seen) return;
    // New accounts (?welcome=1) always; older ones only while they have no interests yet.
    if (!welcome && (userProfile.interests?.length ?? 0) > 0) return;
    setPicked(userProfile.interests ?? []); setRole(userProfile.preferredRole ?? ""); setOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, !userProfile, welcome]);

  const close = () => { try { localStorage.setItem(SEEN, "1"); } catch { /* ignore */ } setOpen(false); };
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 5 ? p : [...p, id]));

  const save = async () => {
    if (!user) return;
    setBusy(true); setError("");
    try {
      await updateUserProfile(user.id, { interests: picked, ...(role ? { preferredRole: role } : {}) } as never);
      await refreshProfile();
      confetti("profile");
      setStep(3);
    } catch (e) {
      setError((e as Error).message || "Not saved yet. Try again.");
    } finally { setBusy(false); }
  };

  const chip = (on: boolean) => cn("press rounded-full border px-3.5 min-h-10 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600", on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand-600");

  if (!open) return null;
  return (
    <section aria-label="Two quick picks" className="relative rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <button type="button" onClick={close} aria-label="Hide" className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" aria-hidden="true" /></button>
      <div key={step} className="step-in">
        {step === 1 && (
          <>
            <p className="text-sm font-medium text-brand-700">1 of 2</p>
            <h2 className="mt-1 pr-10 font-display text-xl font-semibold text-slate-900">What are you looking for?</h2>
            <p className="mt-1 text-sm text-slate-600">Pick up to 5. We use them to put the right opportunities first.</p>
            <div className="mt-4 flex flex-wrap gap-2">{INTERESTS.map((i) => <button key={i.id} type="button" aria-pressed={picked.includes(i.id)} onClick={() => toggle(i.id)} className={chip(picked.includes(i.id))}>{i.label}</button>)}</div>
            <button type="button" disabled={!picked.length} onClick={() => setStep(2)} className="press mt-5 h-11 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">Next</button>
          </>
        )}
        {step === 2 && (
          <>
            <p className="text-sm font-medium text-brand-700">2 of 2</p>
            <h2 className="mt-1 pr-10 font-display text-xl font-semibold text-slate-900">Which role do you usually take in a team?</h2>
            <p className="mt-1 text-sm text-slate-600">Optional. It helps teams find you.</p>
            <div className="mt-4 flex flex-wrap gap-2">{PREFERRED_ROLES.map((r) => <button key={r.id} type="button" aria-pressed={role === r.id} onClick={() => setRole(role === r.id ? "" : r.id)} className={chip(role === r.id)}>{r.label}</button>)}</div>
            {error && <p className="mt-3 text-sm text-rose-600" role="alert">{error}</p>}
            <div className="mt-5 flex items-center gap-4">
              <button type="button" disabled={busy} onClick={save} className="press h-11 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{busy ? "Saving" : "Save"}</button>
              <button type="button" onClick={() => setStep(1)} className="min-h-11 text-sm font-medium text-slate-600 hover:underline">Back</button>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <p role="status" className="flex items-center gap-2 pr-10 font-display text-xl font-semibold text-slate-900"><Check className="settle h-5 w-5 rounded-full bg-mint p-0.5 text-navy" aria-hidden="true" />Saved. Start here</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {recommendationHref(picked).map((r) => <li key={r.href}><Link href={r.href} onClick={close} className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-brand-700 hover:border-brand-600">{r.label}</Link></li>)}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
