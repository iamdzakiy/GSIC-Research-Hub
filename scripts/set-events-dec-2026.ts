/**
 * One-off event update for December 2026. DRY RUN by default; nothing is written without --apply.
 *   npx tsx scripts/set-events-dec-2026.ts          # show what would change
 *   npx tsx scripts/set-events-dec-2026.ts --apply  # write it
 *
 *  - sandbox-sesi-1  -> "Pulau Energi Terbarukan", Sabtu 12 Desember 2026, Zoom, registration OPEN
 *                       (the old Makanan Masa Depan 2050 / 12 November content is replaced)
 *  - sandbox-sesi-2  -> coming soon (theme and date not set yet)
 *  - pkm-bootcamp-2027 -> coming soon, "Pendaftaran dibuka pekan depan". Open it later in Admin > Events
 *                       (untick Coming soon, extend the registration deadline); that also e-mails everyone who pressed "Kabari saya".
 * Registration counts, registrations and "Kabari saya" subscriptions are never touched.
 * Times are WIB (UTC+7): open gate 18.30 = 11:30Z, finish 22.05 = 15:05Z, deadline Jumat 11 Des 23.59 WIB = 16:59Z.
 */
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const apply = process.argv.includes("--apply");

const ENERGI = {
  title: "GSIC Research Sandbox: Co-Disciplinary Design Sprint, Sesi 1",
  series: "The Sandbox Series",
  shortDescription: "Pulau Energi Terbarukan: sesi daring lintas jurusan bersama empat himpunan ITB, Sabtu 12 Desember 2026, pukul 18.30 WIB.",
  description:
    "Sesi 1 mengangkat tema \"Pulau Energi Terbarukan\".\n\n" +
    "Pertanyaan pemantik: Bagaimana sebuah pulau berpenghuni 10.000 jiwa dapat memenuhi seluruh kebutuhan energinya dari sumber terbarukan dan tetap terjangkau?\n\n" +
    "Empat himpunan ITB (Oseanografi, Teknik Geofisika, Fisika, dan Teknik Elektro) masing-masing memaparkan sudut pandang keilmuannya selama 15 menit. Setelah itu ada tanya jawab, lalu kamu masuk breakout room bersama teman dari jurusan lain untuk mengerjakan satu dari empat tantangan: sumber energi, penyimpanan, warga dan perilaku, serta uang dan kepemilikan. Tiap kelompok presentasi 5 menit.\n\n" +
    "Gratis, daring lewat Zoom, terbuka untuk mahasiswa ITB dari semua jurusan. Tautan Zoom muncul di halaman ini setelah kamu terdaftar.",
  type: "sandbox",
  mode: "online",
  location: "Zoom (daring penuh)",
  startDate: new Date("2026-12-12T11:30:00.000Z"),
  endDate: new Date("2026-12-12T15:05:00.000Z"),
  registrationDeadline: new Date("2026-12-11T16:59:00.000Z"),
  dateLabel: null,
  maxParticipants: 60,
  comingSoon: false,
  registrationOpen: true,
  status: "upcoming",
  hasPreTest: false,
  hasPostTest: false,
  modules: [
    { id: "m1", order: 1, title: "Open gate", dateLabel: "18.30 WIB", description: "Masuk ruang Zoom dan ganti namamu jadi Nama_Jurusan_Angkatan.", durationHours: 0 },
    { id: "m2", order: 2, title: "Pembukaan", dateLabel: "19.30 WIB", description: "Sambutan, pengantar tema, dan pertanyaan pemantik.", durationHours: 0 },
    { id: "m3", order: 3, title: "Panel empat himpunan", dateLabel: "4 x 15 menit", description: "Oseanografi, Teknik Geofisika, Fisika, dan Teknik Elektro memaparkan sudut pandangnya.", durationHours: 0 },
    { id: "m4", order: 4, title: "Tanya jawab", dateLabel: "15 menit", description: "Tanya langsung ke panelis.", durationHours: 0 },
    { id: "m5", order: 5, title: "Diskusi breakout", dateLabel: "20 menit", description: "Empat kelompok lintas jurusan, masing-masing satu tantangan.", durationHours: 0 },
    { id: "m6", order: 6, title: "Presentasi kelompok", dateLabel: "4 x 5 menit", description: "Setiap kelompok menyampaikan hasil diskusinya. Juara 1 diumumkan di akhir.", durationHours: 0 },
    { id: "m7", order: 7, title: "Selesai", dateLabel: "22.05 WIB", description: "", durationHours: 0 },
  ],
  // Panelists as confirmed by jek on 9 Des 2026.
  speakers: [
    { id: "s1", order: 1, name: "Himpunan Mahasiswa Oseanografi ITB (HMO \"TRITON\")", roleTitle: "Panelis: Fiandy Aulia Muhammad", institution: "ITB" },
    { id: "s2", order: 2, name: "Himpunan Mahasiswa Teknik Geofisika ITB (HIMA TG \"TERRA\")", roleTitle: "Panelis: M. Aufar Farizan", institution: "ITB" },
    { id: "s3", order: 3, name: "Himpunan Mahasiswa Fisika ITB (HIMAFI)", roleTitle: "Panelis: Akira", institution: "ITB" },
    { id: "s4", order: 4, name: "Himpunan Mahasiswa Elektroteknik ITB (HME)", roleTitle: "Panelis: Yusuf Aji Nugraha dan Kenzie Naufal Putra Friyuana", institution: "ITB" },
  ],
};

const SESI2 = {
  title: "GSIC Research Sandbox: Co-Disciplinary Design Sprint, Sesi 2",
  series: "The Sandbox Series",
  shortDescription: "Sesi berikutnya dari The Sandbox Series. Tema dan jadwal menyusul.",
  description: "Sesi lanjutan The Sandbox Series dengan pertanyaan pemantik baru. Tema, panelis, dan jadwal akan diumumkan di sini. Tekan \"Kabari saya\" supaya kamu dapat email begitu pendaftaran dibuka.",
  comingSoon: true,
  registrationOpen: false,
  status: "upcoming",
  startDate: null, endDate: null, registrationDeadline: null, location: null, maxParticipants: null,
  dateLabel: "Menyusul",
  meetingUrl: null,
  modules: [], speakers: [], clusters: [],
};

const BOOTCAMP = { comingSoon: true, registrationOpen: false, status: "upcoming", dateLabel: "Pendaftaran dibuka pekan depan" };

async function update(slug: string, data: Record<string, unknown>) {
  const ev = await prisma.event.findUnique({ where: { slug }, include: { _count: { select: { registrations: true } } } });
  if (!ev) { console.log(`MISSING ${slug}: not in the database, skipped`); return; }
  const changes = Object.entries(data).filter(([k, v]) => JSON.stringify((ev as Record<string, unknown>)[k] ?? null) !== JSON.stringify(v ?? null)).map(([k]) => k);
  console.log(`${apply ? "UPDATE" : "would update"} ${slug} (${ev._count.registrations} registrations, currentParticipants ${ev.currentParticipants}): ${changes.join(", ") || "nothing"}`);
  if (slug === "sandbox-sesi-1" && ev._count.registrations > 0) console.log("  WARNING: this event already has registrations from the old content. Check Admin > Registrations before applying.");
  if (apply && changes.length) await prisma.event.update({ where: { id: ev.id }, data: data as never });
}

async function main() {
  await update("sandbox-sesi-1", ENERGI);
  await update("sandbox-sesi-2", SESI2);
  await update("pkm-bootcamp-2027", BOOTCAMP);
  if (!apply) console.log("\nDry run only. Re-run with --apply to write these changes.");
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
