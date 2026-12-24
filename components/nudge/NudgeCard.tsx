"use client";
import Link from "next/link";
import { m, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, CalendarDays, GraduationCap, Shirt, Trophy, X } from "lucide-react";
import Landmark from "@/components/itb/Landmark";
import { FactBadge } from "@/components/itb/FactBadge";
import { FACTS } from "@/lib/itb-facts";
import type { Nudge, NudgeKind } from "@/lib/nudges";
import { DUR, SPRING } from "@/lib/motion";

const INVITE: Record<Exclude<NudgeKind, "fact">, { lead: string; cta: string; Icon: typeof BookOpen }> = {
  post: { lead: "Lagi istirahat? Baca ini", cta: "Baca artikelnya", Icon: BookOpen },
  scholarship: { lead: "Beasiswa ini segera tutup", cta: "Lihat syaratnya", Icon: GraduationCap },
  competition: { lead: "Lomba ini masih buka", cta: "Lihat lombanya", Icon: Trophy },
  event: { lead: "Ikut program GSIC", cta: "Lihat jadwalnya", Icon: CalendarDays },
  himpunan: { lead: "Lihat sekeliling kampus", cta: "Buka daftar himpunan", Icon: Shirt },
};
const link = "press inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-mint px-4 text-sm font-semibold text-navy hover:bg-mint-300";

/** Sits in the corner, above the phone tab bar. A polite status, so it is announced but never takes focus. */
export default function NudgeCard({ nudge, onClose, onMute }: { nudge: Nudge; onClose: () => void; onMute: () => void }) {
  const reduce = useReducedMotion();
  const fact = nudge.kind === "fact" ? FACTS.find((f) => f.id === nudge.factId) : undefined;
  const invite = nudge.kind === "fact" ? null : INVITE[nudge.kind];
  if (nudge.kind === "fact" && !fact) return null;
  return (
    <m.aside role="status" lang="id" onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}
      initial={{ opacity: 0, y: reduce ? 0 : 40 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: DUR.fast } : SPRING}
      className="fixed inset-x-3 bottom-[4.75rem] z-30 overflow-hidden rounded-2xl border border-white/15 bg-navy text-white shadow-pop sm:left-auto sm:right-5 sm:w-[23rem] md:bottom-5">
      <button type="button" onClick={onClose} aria-label="Tutup" className="absolute right-1 top-1 z-10 grid h-11 w-11 place-items-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" aria-hidden="true" /></button>
      {fact ? (
        <div className="in-view">
          <div className="grid grid-cols-[6.5rem_1fr] sm:block">
            <div className="flex items-end overflow-hidden bg-navy-800 sm:h-36 sm:items-end"><Landmark id={fact.place} className="w-[9rem] max-w-none -translate-x-5 sm:mx-auto sm:w-[12rem] sm:translate-x-0" /></div>
            <div className="p-4 pr-12 sm:pr-4">
              <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-mint">Tahukah kamu?</span><FactBadge kind={fact.kind} dark /></div>
              <p className="mt-2 font-display text-lg font-bold leading-snug tracking-tight">{fact.title}</p>
              <p className="mt-1 hidden text-sm leading-6 text-slate-300 sm:block">{fact.text}</p>
            </div>
          </div>
          <p className="px-4 pb-1 text-sm leading-6 text-slate-300 sm:hidden">{fact.text}</p>
        </div>
      ) : invite && nudge.kind !== "fact" && (
        <div className="flex gap-4 p-4 pb-1 pr-12">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-mint"><invite.Icon className="h-5 w-5" aria-hidden="true" /></span>
          <div className="min-w-0"><p className="text-sm font-semibold text-mint">{invite.lead}</p><p className="mt-1 line-clamp-3 font-display text-lg font-bold leading-snug tracking-tight">{nudge.title}</p>{nudge.note && <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-300">{nudge.note}</p>}</div>
        </div>
      )}
      <div className="flex items-center justify-between gap-2 p-4 pt-3">
        {fact ? <Link href="/itb" className={link}>Cerita ITB lainnya <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link> : invite && nudge.kind !== "fact" && <Link href={nudge.href} className={link}>{invite.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
        <button type="button" onClick={onMute} className="min-h-11 px-1 text-xs text-slate-400 underline underline-offset-2 hover:text-white">Jangan muncul lagi</button>
      </div>
    </m.aside>
  );
}
