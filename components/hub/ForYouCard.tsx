"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { INTERESTS, labelOf } from "@/lib/profile-options";

export interface ForYouItem { href: string; title: string; org: string; kind: string; category?: string | null; days: number }

/** Interest id -> which items fit: by opportunity type, or by competition category. */
const KIND_OF: Record<string, string> = { scholarship: "scholarship", career: "career", research: "research" };

/** "This week, for you": up to 3 open items matching the signed-in user's interests, soonest first. Nothing for signed-out visitors. */
export default function ForYouCard({ items }: { items: ForYouItem[] }) {
  const { user, userProfile, loading } = useAuth();
  if (loading || !user) return null;
  const interests = userProfile?.interests ?? [];
  const fits = (i: ForYouItem) => interests.some((id) => KIND_OF[id] === i.kind || (i.category && id === i.category));
  const matched = interests.length ? items.filter(fits) : [];
  const picks = (matched.length ? matched : items).slice(0, 3);
  if (!picks.length) return null;
  const why = matched.length ? `Sesuai minatmu: ${interests.slice(0, 3).map((i) => labelOf(INTERESTS, i)).join(", ")}` : interests.length ? "Belum ada yang pas persis dengan minatmu, ini yang paling dekat deadline" : "Isi minatmu di profil supaya pilihan ini makin pas";
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8" aria-labelledby="foryou-h" lang="id">
      <div className="rounded-2xl border border-mint/40 bg-gradient-to-br from-mint/10 to-white p-5 sm:p-7">
        <p className="label-mono flex items-center gap-1.5 text-brand-700"><Sparkles className="h-4 w-4" aria-hidden="true" />Untukmu minggu ini</p>
        <h2 id="foryou-h" className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">Halo {userProfile?.name?.split(/\s+/)[0] || "kamu"}, ini yang layak kamu lirik</h2>
        <p className="mt-1 text-sm text-ink-3">{why}</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {picks.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="press group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-brand-600">
                <span>
                  <span className="label-mono text-ink-3">{p.kind}</span>
                  <span className="mt-1 line-clamp-2 block font-display text-base font-semibold text-ink group-hover:text-brand-700">{p.title}</span>
                  <span className="mt-0.5 block truncate text-xs text-ink-3">{p.org}</span>
                </span>
                <span className="mt-4 flex items-center justify-between text-xs font-semibold text-brand-700">
                  {p.days <= 0 ? "Hari ini" : `${p.days} hari lagi`}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
