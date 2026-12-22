import type { Metadata } from "next";
import PageHero from "@/components/hub/PageHero";
import Blank from "@/components/hub/Blank";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Papan partisipasi jurusan · GSIC Hub", description: "Jurusan mana yang paling aktif di GSIC Hub. Dihitung dari partisipasi, bukan nilai." };

/** A major appears only once at least this many people take part, so nobody can be singled out. */
const MIN_PEOPLE = 3;

export default async function LeaderboardPage() {
  const regs = await prisma.registration.findMany({ where: { status: "confirmed", user: { deletedAt: null, major: { not: null } } }, select: { userId: true, user: { select: { major: true } } } }).catch(() => []);
  const saved = await prisma.savedOpportunity.findMany({ where: { user: { deletedAt: null, major: { not: null } } }, select: { userId: true, user: { select: { major: true } } } }).catch(() => []);
  const members = await prisma.user.groupBy({ by: ["major"], where: { deletedAt: null, major: { not: null } }, _count: { _all: true } }).catch(() => []);

  const rows = new Map<string, { major: string; members: number; registered: Set<string>; savers: Set<string>; regs: number }>();
  const row = (m: string) => { let r = rows.get(m); if (!r) { r = { major: m, members: 0, registered: new Set(), savers: new Set(), regs: 0 }; rows.set(m, r); } return r; };
  for (const g of members) if (g.major) row(g.major).members = g._count._all;
  for (const r of regs) { const x = row(r.user.major!); x.registered.add(r.userId); x.regs++; }
  for (const s of saved) row(s.user.major!).savers.add(s.userId);

  // Participation = share of members who registered for an event or saved an opportunity. A rate, so large majors have no head start.
  const board = Array.from(rows.values())
    .map((r) => ({ ...r, active: new Set([...Array.from(r.registered), ...Array.from(r.savers)]).size }))
    .filter((r) => r.active >= MIN_PEOPLE && r.members > 0)
    .map((r) => ({ ...r, rate: Math.min(100, Math.round((r.active / r.members) * 100)) }))
    .sort((a, b) => b.rate - a.rate || b.active - a.active)
    .slice(0, 15);

  return (
    <main>
      <PageHero compact kicker="Komunitas" title={<>Jurusan yang paling <span className="outline-cream">aktif</span></>}>
        Dihitung dari persentase anggota yang ikut event atau menyimpan peluang, jadi jurusan kecil punya peluang sama. Bukan peringkat nilai. Jurusan baru tampil kalau minimal {MIN_PEOPLE} orang ikut serta.
      </PageHero>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6" lang="id">
        {board.length ? (
          <ol className="space-y-3">
            {board.map((r, i) => (
              <li key={r.major} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 truncate font-display text-base font-semibold text-ink"><span className="tnum label-mono mr-2 text-ink-3">{String(i + 1).padStart(2, "0")}</span>{r.major}</p>
                  <p className="tnum shrink-0 text-sm font-semibold text-brand-700">{r.rate}%</p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${r.rate} persen anggota aktif`}><div className="h-full rounded-full bg-logo-gradient" style={{ width: `${r.rate}%` }} /></div>
                <p className="mt-2 text-xs text-ink-3">{r.active} dari {r.members} anggota aktif · {r.regs} pendaftaran event</p>
              </li>
            ))}
          </ol>
        ) : <Blank title="Papan belum terisi" hint="Daftar event atau simpan satu peluang, dan jurusanmu mulai muncul di sini." />}
      </div>
    </main>
  );
}
