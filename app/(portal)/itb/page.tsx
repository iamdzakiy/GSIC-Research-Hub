import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/hub/PageHero";
import CampusWalk from "@/components/itb/CampusWalk";
import FactList from "@/components/itb/FactList";
import { FACTS } from "@/lib/itb-facts";
import { HIMPUNAN } from "@/lib/himpunan";

export const metadata: Metadata = {
  title: "Jelajah ITB: jalan-jalan kampus Ganesha dan fakta uniknya",
  description: "Berjalan dari Gerbang Ganesha ke arah Tangkuban Parahu lewat Aula Barat, Aula Timur, Plaza Widya, dan Labtek Kembar. Tiap cerita ditandai: fakta bersumber atau kata orang.",
  alternates: { canonical: "/itb" },
};

const READ = [
  { href: "/blog/itb-jalan-kaki-ganesha", title: "Jalan kaki keliling Ganesha", body: "Rute barat dan timur, lengkap dengan apa yang dilihat di tiap titik." },
  { href: "/blog/itb-fakta-dan-mitos", title: "Mana fakta, mana mitos", body: "Cerita kampus yang paling sering diulang, diperiksa satu per satu." },
  { href: "/himpunan", title: `${HIMPUNAN.length} himpunan ITB`, body: "Jurusan, warna jaket, dan letak sekretariatnya." },
];

export default function ItbPage() {
  return (
    <main lang="id">
      <PageHero compact kicker="Jelajah ITB" title="Kampus ini menghadap gunung.">
        Seabad lalu arsiteknya menarik satu garis lurus dari gerbang ke Tangkuban Parahu. Ikuti garis itu, dan dengarkan ceritanya di tiap perhentian.
      </PageHero>
      <CampusWalk />
      <section aria-labelledby="semua-fakta" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="semua-fakta" className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Semua ceritanya</h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-ink-2">“Fakta” punya sumber yang bisa kamu buka atau dokumen yang jelas. “Kata orang” adalah cerita turun-temurun yang belum terbukti, atau sudah terbukti keliru.</p>
        <FactList facts={FACTS} />
      </section>
      <section aria-labelledby="lanjut" className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <h2 id="lanjut" className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Lanjut dari sini</h2>
        <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
          {READ.map((r) => (
            <li key={r.href}><Link href={r.href} className="group flex items-center justify-between gap-6 py-5">
              <span><span className="block font-display text-xl font-bold tracking-tight text-ink group-hover:text-brand-700">{r.title}</span><span className="mt-1 block text-sm leading-6 text-ink-2">{r.body}</span></span>
              <ArrowRight className="h-5 w-5 shrink-0 text-brand-700 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
