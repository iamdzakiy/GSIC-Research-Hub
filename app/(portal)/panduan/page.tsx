import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/hub/PageHero";
import { GuideSteps } from "@/components/hub/PageGuide";
import { btnPrimary, btnSecondary } from "@/components/hub/buttons";
import { FAQ, GUIDES, JOURNEY, TERMS, type Guide, type GuideId } from "@/lib/guides";
import { RESEARCH_ROLES, WORK_STYLES } from "@/lib/profile-options";

export const metadata: Metadata = {
  title: "Panduan GSIC Hub, dari daftar sampai selesai",
  description: "Cara pakai tiap fitur GSIC Hub: daftar akun, memilih dua role, mencari beasiswa dan lomba, mencari tim, ikut acara, sampai mencatat hasil.",
  alternates: { canonical: "/panduan" },
};

const TOC = [["alur", "Alur dari awal"], ["role", "Dua pilihan role"], ["fitur", "Tiap halaman"], ["istilah", "Arti istilah"], ["tanya", "Tanya jawab"]] as const;
const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="scroll-mt-24 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{children}</h2>;

export default function GuidePage() {
  return (
    <div lang="id">
      <PageHero compact kicker="Panduan" title={<>Dari daftar <span className="outline-cream">sampai selesai</span></>}
        actions={<Link href="/auth?mode=signup" className="inline-flex min-h-11 items-center rounded-lg bg-mint px-4 text-sm font-semibold text-navy hover:bg-mint-100">Buat akun</Link>}>
        Belum pernah pakai GSIC Hub? Baca alurnya sebentar, lalu buka bagian yang kamu butuhkan. Tombol di web memakai bahasa Inggris, jadi namanya ditulis apa adanya di sini.
      </PageHero>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <nav aria-label="Isi panduan" className="flex flex-wrap gap-2">
          {TOC.map(([id, label]) => <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-4 text-sm font-medium text-ink-2 hover:border-brand-600 hover:text-ink">{label}</a>)}
        </nav>

        <section aria-labelledby="alur" className="mt-12">
          <H2 id="alur">Alur dari awal</H2>
          <ol className="relative mt-6 space-y-6 pl-10">
            <span className="path-line left-[0.8rem]" aria-hidden="true" />
            {JOURNEY.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="tnum absolute -left-10 top-0 grid h-7 w-7 place-items-center rounded-full bg-navy text-xs font-bold text-white" aria-hidden="true">{i + 1}</span>
                <h3 className="font-display text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-0.5 max-w-2xl text-[15px] leading-7 text-ink-2">{s.body} <a href={`#${s.guide}`} className="font-semibold text-brand-700 underline">Caranya<span className="sr-only">: {GUIDES[s.guide].title}</span></a></p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="role" className="mt-16">
          <H2 id="role">Dua pilihan role</H2>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-ink-2">Role dipisah jadi dua karena menjawab dua pertanyaan yang berbeda. Kamu bisa memilih satu dari masing-masing kelompok, atau salah satunya saja. Contohnya, Hacker dan Methodology / Data Analyst berarti kamu yang membuat alatnya sekaligus mengolah datanya.</p>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            {[{ h: "Cara kerjamu di tim", list: WORK_STYLES }, { h: "Bagianmu di tim riset", list: RESEARCH_ROLES }].map((g) => (
              <div key={g.h}>
                <h3 className="font-display text-lg font-semibold text-ink">{g.h}</h3>
                <dl className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
                  {g.list.map((r) => <div key={r.id} className="py-3"><dt className="text-sm font-semibold text-ink">{r.label}</dt><dd className="mt-0.5 text-sm leading-6 text-ink-2">{r.idText}</dd></div>)}
                </dl>
              </div>
            ))}
          </div>
          <Link href="/settings#skills" className={`${btnSecondary} mt-6`}>Pilih role di Settings</Link>
        </section>

        <section aria-labelledby="fitur" className="mt-16">
          <H2 id="fitur">Tiap halaman</H2>
          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {(Object.entries(GUIDES) as [GuideId, Guide][]).map(([id, g]) => (
              <section key={id} id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20 grid gap-3 py-7 md:grid-cols-[15rem_1fr] md:gap-8">
                <div>
                  <h3 id={`${id}-h`} className="font-display text-lg font-semibold text-ink">{g.title}</h3>
                  {id !== "detail" && <Link href={g.href} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 underline md:min-h-0">Buka halamannya<span className="sr-only">: {g.title}</span></Link>}
                </div>
                <div className="text-[15px] leading-7 text-ink-2">
                  <p>{g.what}</p>
                  <GuideSteps steps={g.steps} className="mt-3" />
                  {g.note && <p className="mt-3 text-sm leading-6 text-ink-3">{g.note}</p>}
                </div>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="istilah" className="mt-16">
          <H2 id="istilah">Arti istilah</H2>
          <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {TERMS.map(([t, d]) => <div key={t}><dt className="text-sm font-semibold text-ink">{t}</dt><dd className="mt-0.5 text-sm leading-6 text-ink-2">{d}</dd></div>)}
          </dl>
        </section>

        <section aria-labelledby="tanya" className="mt-16">
          <H2 id="tanya">Tanya jawab</H2>
          <dl className="mt-6 space-y-6">
            {FAQ.map(([q, a]) => <div key={q} className="max-w-2xl"><dt className="font-semibold text-ink">{q}</dt><dd className="mt-1 text-[15px] leading-7 text-ink-2">{a}</dd></div>)}
          </dl>
        </section>

        <div className="mt-14 flex flex-wrap items-center gap-3">
          <Link href="/auth?mode=signup" className={btnPrimary}>Buat akun</Link>
          <Link href="/explore" className={btnSecondary}>Lihat-lihat dulu</Link>
        </div>
      </main>
    </div>
  );
}
