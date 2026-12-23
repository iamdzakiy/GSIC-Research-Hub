"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { m, AnimatePresence } from "framer-motion";
import { Check, X } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { updateUserProfile } from "@/services/userService";
import { INTERESTS, PREFERRED_ROLES } from "@/lib/profile-options";
import { confetti } from "@/lib/confetti";
import { tourDue, TOUR_DONE_EVENT } from "@/lib/tour-client";
import { cn } from "@/lib/cn";

const SEEN = "gsic_onboarding_seen";
/** Where each interest leads on the opportunities page. */
const TYPE_OF: Record<string, string> = { scholarship: "scholarship", career: "career", research: "research" };

export function recommendationHref(interests: string[]): { href: string; label: string }[] {
  const out: { href: string; label: string }[] = [];
  const types = Array.from(new Set(interests.map((i) => TYPE_OF[i]).filter(Boolean)));
  for (const t of types) out.push({ href: `/opportunities?type=${t}&status=open`, label: t === "scholarship" ? "Beasiswa yang masih buka" : t === "career" ? "Magang dan karier" : "Riset dan publikasi" });
  if (interests.some((i) => !TYPE_OF[i])) out.push({ href: "/competitions", label: "Lomba yang cocok denganmu" });
  if (!out.length) out.push({ href: "/opportunities?status=open", label: "Semua peluang yang masih buka" });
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
    const show = () => { setPicked(userProfile.interests ?? []); setRole(userProfile.preferredRole ?? ""); setOpen(true); };
    // One overlay at a time: the feature tour goes first.
    if (!tourDue(window.location.pathname)) { show(); return; }
    window.addEventListener(TOUR_DONE_EVENT, show, { once: true });
    return () => window.removeEventListener(TOUR_DONE_EVENT, show);
  }, [user, userProfile, welcome]);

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
      setError((e as Error).message || "Belum tersimpan. Coba lagi.");
    } finally { setBusy(false); }
  };

  const chip = (on: boolean) => cn("press rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600", on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand-600");

  return (
    <AnimatePresence>
      {open && (
        <m.div className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/70 p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <m.div role="dialog" aria-modal="true" aria-label="Kenalan dulu" lang="id" className="relative w-full max-w-lg rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
            <button type="button" onClick={close} aria-label="Tutup" className="absolute right-3 top-3 rounded-full p-2 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" aria-hidden="true" /></button>
            {step === 1 && (
              <>
                <p className="label-mono text-brand-700">Langkah 1 dari 2</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-slate-900">Kamu tertarik ke mana?</h2>
                <p className="mt-1 text-sm text-slate-600">Pilih sampai 5. Kami pakai ini untuk menyorot peluang yang pas.</p>
                <div className="mt-4 flex flex-wrap gap-2">{INTERESTS.map((i) => <button key={i.id} type="button" aria-pressed={picked.includes(i.id)} onClick={() => toggle(i.id)} className={chip(picked.includes(i.id))}>{i.label}</button>)}</div>
                <div className="mt-6 flex justify-between">
                  <button type="button" onClick={close} className="text-sm text-slate-500 hover:underline">Nanti saja</button>
                  <button type="button" disabled={!picked.length} onClick={() => setStep(2)} className="h-10 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">Lanjut</button>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <p className="label-mono text-brand-700">Langkah 2 dari 2</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-slate-900">Biasanya kamu berperan sebagai apa di tim?</h2>
                <p className="mt-1 text-sm text-slate-600">Opsional. Membantu pencocokan tim.</p>
                <div className="mt-4 flex flex-wrap gap-2">{PREFERRED_ROLES.map((r) => <button key={r.id} type="button" aria-pressed={role === r.id} onClick={() => setRole(role === r.id ? "" : r.id)} className={chip(role === r.id)}>{r.label}</button>)}</div>
                {error && <p className="mt-3 text-sm text-rose-600" role="alert">{error}</p>}
                <div className="mt-6 flex justify-between">
                  <button type="button" onClick={() => setStep(1)} className="text-sm text-slate-500 hover:underline">Kembali</button>
                  <button type="button" disabled={busy} onClick={save} className="h-10 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{busy ? "Menyimpan…" : "Simpan"}</button>
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <p className="flex items-center gap-2 font-display text-xl font-semibold text-slate-900"><Check className="h-5 w-5 rounded-full bg-mint p-0.5 text-navy" aria-hidden="true" />Siap! Mulai dari sini</p>
                <ul className="mt-4 space-y-2">
                  {recommendationHref(picked).map((r) => <li key={r.href}><Link href={r.href} onClick={close} className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-brand-700 hover:border-brand-600">{r.label} →</Link></li>)}
                </ul>
                <button type="button" onClick={close} className="mt-5 text-sm text-slate-500 hover:underline">Tutup</button>
              </>
            )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
