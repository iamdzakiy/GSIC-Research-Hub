// "What can I do here?" on the home page: every feature, one line on why it matters, one tap to try it.
import Link from "next/link";
import { ArrowUpRight, Bell, BookOpen, CalendarDays, Compass, FlaskConical, ListChecks, UserSearch, Users } from "lucide-react";
import Reveal from "@/components/portal/Reveal";

const FEATURES = [
  { Icon: Compass, title: "Jelajah peluang", body: "Beasiswa, lomba, dan riset dalam satu daftar, urut dari yang paling cepat tutup.", cta: "Jelajahi", href: "/explore" },
  { Icon: Bell, title: "Simpan dan diingatkan", body: "Simpan satu peluang, kami kirim email 7 hari dan 1 hari sebelum ditutup.", cta: "Cari yang mau disimpan", href: "/opportunities" },
  { Icon: ListChecks, title: "Lacak pendaftaranmu", body: "Centang berkas satu per satu, dari Disimpan sampai Terkirim.", cta: "Buka dasbor", href: "/dashboard" },
  { Icon: Users, title: "Cari rekan tim", body: "Tulis peran yang kamu butuhkan, atau lamar tim orang lain.", cta: "Cari partner", href: "/partners" },
  { Icon: UserSearch, title: "Kenali anggota", body: "Cari teman lintas jurusan berdasarkan skill dan peran.", cta: "Lihat Members", href: "/members" },
  { Icon: FlaskConical, title: "Jalur riset", body: "Belum pernah riset? Ikuti langkah kecil dari ide sampai proposal.", cta: "Mulai riset", href: "/research" },
  { Icon: BookOpen, title: "Blog", body: "Cara belajar yang terbukti, kebijakan terbaru, dan opini. Lengkap dengan sumber.", cta: "Baca sekarang", href: "/blog" },
  { Icon: CalendarDays, title: "Bootcamp dan Sandbox", body: "Sesi langsung bareng mentor dan mahasiswa jurusan lain.", cta: "Lihat acara", href: "/events" },
];

export default function FeatureShowcase() {
  return (
    <section lang="id" aria-labelledby="fitur" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="label-mono text-brand-700">Kenalan dulu</p>
      <h2 id="fitur" className="mt-1.5 max-w-2xl font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Bukan cuma daftar lomba. Ini semua yang bisa kamu lakukan.</h2>
      <ul tabIndex={0} aria-labelledby="fitur" className="rail -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 sm:grid-cols-2 mt-8 lg:grid-cols-4">
        {FEATURES.map(({ Icon, title, body, cta, href }, i) => (
          <li key={title} className="w-[72%] shrink-0 snap-start sm:w-auto">
            <Reveal index={i} className="h-full">
              <Link href={href} className="press group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-400 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-mint transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="mt-4 font-display text-lg font-bold tracking-tight text-ink">{title}</span>
                <span className="mt-1.5 text-sm leading-6 text-ink-2">{body}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-700">{cta} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" /></span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
