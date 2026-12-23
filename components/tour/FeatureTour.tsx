"use client";
// The Indonesian feature tour. It cannot be skipped: no close button and Escape does nothing.
// The first step is in the server HTML, hidden by CSS unless TOUR_SCRIPT marked <html>, so a first visit paints it at once.
// Only a replay asked for from the footer may be closed. When to show it lives in lib/tour.ts.
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Bell, BookOpen, Compass, Filter, FlaskConical, Users, X } from "lucide-react";
import { completeTour, tourDue, touchVisit, TOUR_REPLAY_EVENT } from "@/lib/tour-client";
import { claimInterruption } from "@/lib/interruptions";
import { DUR, EASE_OUT, SPRING, STAGGER } from "@/lib/motion";

const STEPS = [
  { title: "Selamat datang di GSIC Hub.", body: "Satu tempat untuk beasiswa, lomba, dan program riset mahasiswa.", Icon: Compass, chips: ["Beasiswa", "Lomba", "Riset"] },
  { title: "Temukan yang cocok.", body: "Pakai filter, atau lihat \u201cSegera tutup\u201d supaya tidak kelewatan.", Icon: Filter, chips: ["S1", "Fully funded", "Segera tutup"] },
  { title: "Simpan, lalu kami ingatkan.", body: "Peluang yang kamu simpan diingatkan 7 hari dan 1 hari sebelum ditutup lewat email.", Icon: Bell, chips: ["Disimpan", "H-7", "H-1"] },
  { title: "Jangan jalan sendirian.", body: "Cari rekan tim di Seeking Partner.", Icon: Users, chips: ["Analis", "Desainer", "Engineer"] },
  { title: "Mulai risetmu.", body: "Ikuti langkah kecil dari ide sampai proposal.", Icon: FlaskConical, chips: ["Ide", "Mentor", "Proposal"] },
  { title: "Baca blog, kenali anggota.", body: "Panduan belajar, kebijakan, dan opini ada di Blog. Cari orang dengan skill yang kamu butuhkan di Members. Bingung di satu halaman? Buka \u201cBaru di sini?\u201d di halaman itu.", Icon: BookOpen, chips: ["Blog", "Members", "Opini"] },
] as const;

export default function FeatureTour() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<null | "server" | "required" | "replay">("server");
  const [i, setI] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const due = tourDue(pathname) && claimInterruption("tour");
    if (due) { setI(0); setMode("required"); } else { setMode((m) => (m === "replay" ? m : null)); touchVisit(); }
    document.documentElement.removeAttribute("data-tour-due");
  }, [pathname]);
  useEffect(() => {
    const replay = () => { opener.current = document.activeElement as HTMLElement | null; setI(0); setMode("replay"); };
    window.addEventListener(TOUR_REPLAY_EVENT, replay);
    return () => window.removeEventListener(TOUR_REPLAY_EVENT, replay);
  }, []);

  const finish = useCallback(() => {
    if (mode === "required") completeTour();
    setMode(null);
    opener.current?.focus();
  }, [mode]);

  useEffect(() => {
    if (!mode || mode === "server") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    primary.current?.focus();
    return () => { document.body.style.overflow = prev; };
  }, [mode]);

  useEffect(() => {
    if (!mode || mode === "server") return;
    const key = (e: KeyboardEvent) => {
      // Stop global shortcuts (Ctrl K search) from opening over the tour.
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (e.key === "ArrowRight") setI((x) => Math.min(x + 1, STEPS.length - 1));
      else if (e.key === "ArrowLeft") setI((x) => Math.max(x - 1, 0));
      else if (e.key === "Escape") { if (mode === "replay") finish(); else e.preventDefault(); }
      else if (e.key === "Tab") {
        const f = Array.from(box.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])") ?? []);
        if (!f.length) return;
        const at = f.indexOf(document.activeElement as HTMLButtonElement);
        const to = e.shiftKey ? (at <= 0 ? f.length - 1 : at - 1) : (at === f.length - 1 ? 0 : at + 1);
        e.preventDefault(); f[to]!.focus();
      }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [mode, finish]);

  if (!mode) return null;
  const s = STEPS[i]!;
  const last = i === STEPS.length - 1;
  return (
    <div ref={box} role="dialog" aria-modal="true" aria-labelledby="tour-title" lang="id" className={`fixed inset-0 z-[120] flex flex-col overflow-y-auto bg-navy text-white ${mode === "server" ? "tour-server" : ""}`}>
      <div className="bp-grid-dark pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      {mode === "replay" && (
        <button type="button" onClick={finish} aria-label="Tutup" className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2.5 hover:bg-white/20"><X className="h-4 w-4" aria-hidden="true" /></button>
      )}
      <div className="relative m-auto flex w-full max-w-md flex-col items-center px-6 py-10 text-center">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={i} initial={{ opacity: 0, y: reduce ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -12 }} transition={{ duration: DUR.base, ease: EASE_OUT }} className="flex flex-col items-center">
            <div className="relative grid h-44 w-44 place-items-center rounded-3xl border border-white/10 bg-navy-800" aria-hidden="true">
              <m.span initial={i === 0 ? false : { scale: reduce ? 1 : 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={SPRING} className="grid h-20 w-20 place-items-center rounded-2xl bg-logo-gradient text-navy"><s.Icon className="h-10 w-10" /></m.span>
              {s.chips.map((c, k) => (
                <m.span key={c} initial={i === 0 ? false : { opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * STAGGER, duration: DUR.base, ease: EASE_OUT }}
                  className={`absolute whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy shadow-lift ${["-left-6 top-4", "-right-8 top-20", "-bottom-3 left-6"][k]}`}>{c}</m.span>
              ))}
            </div>
            <h2 id="tour-title" className="mt-10 font-display text-3xl font-bold tracking-tight">{s.title}</h2>
            <p className="mt-3 text-base leading-7 text-slate-300">{s.body}</p>
          </m.div>
        </AnimatePresence>
        <p className="sr-only" aria-live="polite">Langkah {i + 1} dari {STEPS.length}: {s.title} {s.body}</p>
        <div className="mt-8 flex gap-2" aria-hidden="true">
          {STEPS.map((x, k) => <span key={x.title} className={`h-1.5 rounded-full ${k === i ? "w-6 bg-mint" : "w-1.5 bg-white/25"}`} />)}
        </div>
        <div className="mt-8 flex w-full gap-3">
          {i > 0 && <button type="button" onClick={() => setI(i - 1)} className="press h-12 flex-1 rounded-lg border border-white/25 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint">Kembali</button>}
          <button ref={primary} type="button" onClick={() => (last ? finish() : setI(i + 1))} className="press h-12 flex-[2] rounded-lg bg-mint text-sm font-semibold text-navy hover:bg-mint-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">{last ? "Mulai jelajah" : "Lanjut"}</button>
        </div>
      </div>
    </div>
  );
}
