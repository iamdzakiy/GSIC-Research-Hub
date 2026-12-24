import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/hub/PageHero";
import PageGuide from "@/components/hub/PageGuide";
import HimpunanDirectory from "@/components/himpunan/HimpunanDirectory";
import { HIMPUNAN } from "@/lib/himpunan";

export const metadata: Metadata = {
  title: "Daftar himpunan ITB: jurusan, warna jaket, dan sekretariat",
  description: `${HIMPUNAN.length} himpunan mahasiswa ITB di Ganesha, Jatinangor, dan Cirebon. Cari dari jurusan, warna jaket himpunan, atau letak sekretariat.`,
  alternates: { canonical: "/himpunan" },
};

export default function HimpunanPage() {
  return (
    <main lang="id">
      <PageHero compact kicker="Himpunan ITB" title="Jaket warna apa yang barusan lewat?">
        Cari himpunan dari jurusan, warna jaket, atau tempatnya. Berguna buat maba, buat yang cari rekan tim lintas jurusan, dan buat yang malu bertanya.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageGuide id="himpunan" quiet className="mb-8" />
        <HimpunanDirectory list={HIMPUNAN} />
        <section aria-labelledby="catatan" className="mt-14 grid gap-8 border-t border-slate-200 pt-10 md:grid-cols-2">
          <div>
            <h2 id="catatan" className="font-display text-2xl font-bold tracking-tight text-ink">Komisariat dan BSO, apa bedanya?</h2>
            <p className="mt-3 text-[15px] leading-7 text-ink-2">Beberapa jurusan punya mahasiswa di Cirebon. Komisariat punya ketua sendiri dan mengurus kegiatannya sendiri, dengan garis koordinasi ke himpunan di Ganesha. BSO masih satu himpunan dan satu ketua dengan pusatnya.</p>
            <p className="mt-3 text-[15px] leading-7 text-ink-2">Cerita lengkapnya ada di <Link href="/blog/itb-kenal-himpunan" className="font-semibold text-brand-700 underline">panduan mengenal himpunan</Link>.</p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Dari mana datanya</h2>
            <p className="mt-3 text-[15px] leading-7 text-ink-2">Dari handbook Sekolah Tour Aku Masuk ITB 2026, yang disusun mahasiswa. Sekretariat bisa pindah dan warna jaket di layar tidak pernah persis sama dengan aslinya. Kalau himpunanmu salah tulis atau belum ada, <Link href="/about" className="font-semibold text-brand-700 underline">kabari GSIC</Link>.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
