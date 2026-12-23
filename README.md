# GSIC Hub

Portal web resmi **GSIC (Ganesha Students Innovation Center)** untuk mahasiswa ITB: satu pintu untuk info lomba dan peluang riset, event (PKM Bootcamp, Research Sandbox), tes pre/post, rapor, sertifikat, artikel, serta pencarian rekan tim (matchmaking).

- Situs: <https://gsic-research-hub.vercel.app>
- Repo: <https://github.com/iamdzakiy/GSIC-Research-Hub>
- Versi: 3.0.0 (lihat `package.json`)
- Status: **legacy, siap diserahterimakan** (lihat [Handover](#7-handover-untuk-penerus)).

![Beranda GSIC Hub](docs/hub-v3/screens/home-d.png)

## Daftar isi

1. [Tech stack](#1-tech-stack)
2. [Cara pakai untuk mahasiswa](#2-cara-pakai-untuk-mahasiswa)
3. [Cara pakai sebagai admin](#3-cara-pakai-sebagai-admin)
4. [Matchmaking dan Seeking Partner](#4-matchmaking-dan-seeking-partner)
5. [Setup lokal](#5-setup-lokal)
6. [Deploy dan operasional](#6-deploy-dan-operasional)
7. [Handover untuk penerus](#7-handover-untuk-penerus)
8. [Struktur repo](#8-struktur-repo)
9. [Dokumen terkait](#9-dokumen-terkait)

---

## 1. Tech stack

| Bagian | Teknologi |
|---|---|
| Framework | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Database | PostgreSQL di Supabase, diakses lewat Prisma (`prisma/schema.prisma`) |
| Login | Supabase Auth (email + password, magic link, reset password) |
| File | Supabase Storage (bucket avatar, guidebook, CV, submisi) |
| Email | nodemailer lewat SMTP mailbox GSIC (`lib/mailer.ts`), template di `lib/email-templates.ts` |
| Google Sheets | Service account, untuk database matchmaking dan rekap hasil tes (`lib/matchmaking-sheet.ts`, `lib/results-sheet.ts`) |
| AI (opsional) | Anthropic API, untuk fitur "Fill with AI" di admin Opportunities |
| Hosting | Vercel (termasuk cron harian di `vercel.json`) |
| Test | Vitest (`npm test`) |

---

## 2. Cara pakai untuk mahasiswa

### Mulai

1. Buka situs, klik **Sign up**. Isi akun, lalu profil (NIM, fakultas, jurusan, minat, peran). Draft pendaftaran tersimpan otomatis, jadi aman kalau tab tertutup.
2. Akun langsung aktif, tidak ada langkah verifikasi email. Email sambutan dikirim dari mailbox GSIC.
3. Lupa password? Pakai **magic link** atau **reset password** di halaman login.
4. Atur profil di **Settings**: foto, headline, skill, CV, portofolio, LinkedIn, Line, GitHub, dan preferensi email.

### Fitur utama

| Halaman | Fungsi |
|---|---|
| `/dashboard` | Ringkasan: deadline terdekat, peluang tersimpan, event yang diikuti, notifikasi. |
| `/competitions` | Daftar lomba dengan filter kategori, hitung mundur deadline, tombol simpan, dan guidebook PDF. Mahasiswa bisa mengirim lomba baru di `/competitions/submit` (menunggu review admin). |
| `/opportunities` | Peluang non-lomba: riset, beasiswa, magang, dan lainnya, dengan detail, pendanaan, mode kehadiran, dan tanggal tutup. |
| `/events` | Event GSIC (PKM Bootcamp, Sandbox Sesi 1 dan 2). Daftar langsung dari halaman event. Ada pendaftaran per tim, waitlist jika penuh, dan file kalender (.ics). |
| `/events/[slug]/tests/[testId]` | Mengerjakan tes pre dan post (satu kali percobaan, ada timer). Pre-test wajib sebelum post-test. |
| `/a/[code]` dan `/a/[code]/live` | Tautan tes lewat kode pendek (cocok untuk QR di sesi). `/live` menampilkan papan hasil langsung untuk dilayar saat event. |
| `/rapor` | Rapor pribadi: skor pre dan post per episode, plus kemajuan. |
| `/verify/[code]` | Verifikasi keaslian sertifikat. Semua sertifikat punya kode unik. |
| `/blog` dan `/pkm` | Artikel dan panduan PKM (skema, 4 episode bootcamp, tips proposal). |
| `/links` | Kumpulan tautan pilihan tim GSIC: beasiswa, jurnal, magang, template, komunitas. |
| `/gallery` | Galeri dokumentasi kegiatan. |
| `/members` dan `/u/[username]` | Direktori anggota untuk mencari rekan tim berdasarkan skill, peran, dan lomba. Profil hanya muncul jika anggota mengaktifkan **Show me in the member directory** di Settings. |
| `/partners` dan `/teams` | Seeking Partner dan daftar tim, lihat bagian [Matchmaking](#4-matchmaking-dan-seeking-partner). |
| Notifikasi | Lonceng di navbar dan email: pengingat deadline lomba tersimpan (H-7 dan H-1), status lamaran tim, post yang hampir tutup. Setiap email punya tautan berhenti berlangganan satu klik (`/unsubscribed`). |

Tangkapan layar (desktop):

| Beranda | Event Bootcamp | Blog |
|---|---|---|
| ![Beranda](docs/hub-v3/screens/home-d.png) | ![Event](docs/hub-v3/screens/bootcamp-event-d.png) | ![Blog](docs/hub-v3/screens/blog-index-d.png) |

---

## 3. Cara pakai sebagai admin

### Menjadi admin

Admin adalah user dengan `role = admin` di tabel `User`. Dua cara membuatnya (butuh `.env` berisi `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, dan `SUPABASE_SERVICE_ROLE_KEY`):

```bash
# satu admin, nilai dari ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD di .env
npm run db:admin

# beberapa admin sekaligus; password dibuat acak dan ditulis ke admin-credentials.local.txt
npx tsx scripts/create-admins.ts --emails a@itb.ac.id,b@itb.ac.id
```

Skrip aman dijalankan ulang. Simpan password di password manager lalu hapus `admin-credentials.local.txt` (file ini sudah di-gitignore). Daftar admin juga bisa dilihat lewat API `app/api/admin-accounts`.

### Panel admin (`/admin`)

Masuk dengan akun admin lalu buka `/admin`. Setiap tab dimuat saat dibuka.

| Tab | Untuk apa |
|---|---|
| **Events** | Buat dan ubah event: judul, slug, tanggal, mode (online/offline/hybrid), kuota, link, status (`comingSoon`, buka, selesai). Tombol **Mark completed** menandai event selesai (ada kolom ringkasan opsional dan bisa di-undo). Sertifikat peserta diterbitkan lewat `/api/certificates/[eventId]`. |
| **Opportunities** | Kelola lomba dan peluang. Tombol **Fill with AI** membaca teks atau tautan lomba dan mengisi formulir otomatis (butuh `ANTHROPIC_API_KEY`). Lomba yang dikirim mahasiswa muncul di antrean review: cek, edit, lalu **publish**. Editor juga membuat teks **Group broadcast (BC)** siap salin dan SQL upsert Supabase untuk satu peluang (`lib/opportunity-broadcast.ts`). |
| **Speakers** | Data pemateri dan panelis yang ditautkan ke event. |
| **Users** | Daftar pengguna (NIM, nama, email, fakultas, jurusan, peran, tanggal daftar) dan tombol **Export CSV**. Perubahan NIM tercatat di tabel `NimChange`. |
| **Tests** | Buat tes pre/post per event. Soal berupa pilihan ganda dan esai. Pasangan pre dan post memakai `pairKey` yang sama supaya rapor bisa membandingkan. Bank soal ada di `docs/hub-v3/assessments.json` dan salinan yang mudah dibaca di `docs/hub-v3/assessments-review.md`. |
| **Results** | Hasil tes per event, ekspor CSV, dan rekap ke Google Sheets. |
| **Documents** | Dokumen publik (guidebook, panduan). |
| **Links** | Kelola halaman `/links` (kategori dan tautan). |
| **Gallery** | Unggah dan atur foto galeri. |
| **Blog** | Tulis dan terbitkan artikel (editor Tiptap, konten disanitasi saat render). Artikel seri bootcamp ada di `docs/hub-v3/blog/`. |
| **Data Sync** | Sinkronisasi data ke Google Sheets. |

Di panel ops (HubOps) ada tiga hal yang perlu dipantau rutin:

- **Email and sheet queue**: jumlah antrean menunggu dan gagal beserta error terakhir. Jika ada yang gagal, perbaiki penyebabnya (biasanya SMTP atau kredensial Sheets), lalu jalankan ulang dari panel.
- **Lomba menunggu review**: kiriman mahasiswa yang belum dipublikasikan.
- **Post partner yang dilaporkan**: laporan dari mahasiswa. Admin bisa menyembunyikan atau memulihkan post.

### Alur kerja event yang umum

1. Admin membuat event dan tes pre/post di tab **Events** dan **Tests**. Seed awal: `npm run db:seed` dan `npx tsx scripts/seed-events.ts` (slug `pkm-bootcamp-2027`, `sandbox-sesi-1`, `sandbox-sesi-2`).
2. Mahasiswa mendaftar di `/events/[slug]`. Pendaftar bootcamp memasukkan anggota tim lewat NIM.
3. Hari H: bagikan tautan tes pendek `/a/[code]` (atau QR), tampilkan `/a/[code]/live` di layar.
4. Setelah event: **Mark completed**, cek tab **Results**, lalu terbitkan sertifikat; rapor tersedia untuk peserta di `/rapor`.

---

## 4. Matchmaking dan Seeking Partner

Semua dari satu pintu di web. Anggota bisa mengajukan kebutuhan ("cari orang dengan skill X untuk lomba Y") dan menjawab kebutuhan anggota lain tanpa keluar dari Hub.

- **Seeking Partner** (`/partners`): dua jenis post, `team_needs_member` (tim mencari anggota) dan `looking_for_team` (orang mencari tim), per lomba. Pemilik post menyebut peran, skill yang dibutuhkan, komitmen, jumlah slot, dan tenggat. Peminat melamar; setelah **accept**, kedua pihak saling melihat kontak. Kelola post sendiri di `/partners/manage`.
- **Skor kecocokan** (`/api/matchmaking`): Hub merangking anggota yang saling melengkapi berdasarkan peran, minat, bidang, dan skill (`lib/matchmaking.ts`). Kontak tidak pernah ikut dalam respons.
- **Database matchmaking di Google Sheets**: profil anggota yang setuju ditulis ke sheet "GSIC Connection Matching Team Database" (tab `Database`, header di baris 3, mulai baris 6). Penulisan lewat antrean outbox supaya tidak bentrok. Aturannya ketat, jangan melanggar: kolom dicari berdasarkan **nama header**, jangan ubah urutan atau nama kolom yang sudah ada, jangan sentuh baris yang tidak dibuat aplikasi, dan jangan memakai `writeSheet()` di `lib/googleSheets.ts` untuk sheet ini karena fungsi itu mengosongkan seluruh tab. Rekonsiliasi dijalankan oleh cron harian.
- Untuk komunikasi lebih lanjut, anggota dianjurkan lanjut lewat **LinkedIn** dan **Line**; kolom tautannya ada di profil (Settings).

Privasi: NIM, WhatsApp, dan CV tidak tampil publik. Direktori anggota bersifat opt-in.

---

## 5. Setup lokal

Prasyarat: Node.js 20 atau lebih baru (Next.js 14, React 18), npm, dan akses ke proyek Supabase (database + service role key).

```bash
git clone https://github.com/iamdzakiy/GSIC-Research-Hub.git
cd GSIC-Research-Hub
npm install                 # postinstall menjalankan prisma generate
cp .env.example .env.local  # lalu isi nilainya (lihat tabel di bawah)
npx prisma db push          # sinkronkan schema ke database
npm run doctor              # cek env, koneksi DB, schema, service role key, SMTP
npm run db:seed             # data awal (opsional)
npm run dev                 # http://localhost:3000
```

Perintah lain:

| Perintah | Fungsi |
|---|---|
| `npm run build` | `prisma generate` lalu `next build` |
| `npm test` | Vitest |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npm run doctor` | Diagnosis untuk error 500: env, DB, drift schema, Supabase, SMTP |
| `npm run db:seed:portal` | Isi awal tautan dan artikel (butuh satu akun admin) |
| `npx tsx scripts/seed-assessments.ts` | Isi bank soal tes dari `docs/hub-v3/assessments.json` |
| `npx tsx scripts/seed-blog-bootcamp.ts` | Isi artikel blog (docs/hub-v3/blog dan docs/v4/blog), aman diulang |

### Variabel lingkungan

Daftar lengkap dan komentar ada di [`.env.example`](.env.example). Yang wajib:

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL`, `DIRECT_URL` | Connection string Supabase (pooled dan direct 5432). `DIRECT_URL` dipakai `prisma db push`. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Dari Supabase, Project Settings, API. |
| `SUPABASE_SERVICE_ROLE_KEY` | Hanya server. Jangan pernah diberi awalan `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_SITE_URL` | URL situs, dipakai di tautan email dan redirect. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Mailbox pengirim. Gmail butuh 2-Step Verification dan App Password. |
| `CRON_SECRET`, `UNSUBSCRIBE_SECRET` | String acak panjang. Pertama untuk otorisasi cron, kedua untuk menandatangani tautan berhenti berlangganan. |

Opsional: `GOOGLE_SHEETS_CLIENT_EMAIL`, `GOOGLE_SHEETS_PRIVATE_KEY`, `GOOGLE_SHEETS_SPREADSHEET_ID`, `MATCHMAKING_SHEET_ID` (tanpa kredensial Sheets, semua penulisan sheet diam-diam dilewati), `RESEND_API_KEY`, `ANTHROPIC_API_KEY`, `AUTH_ALLOWED_EMAIL_DOMAINS` (misalnya `itb.ac.id,mahasiswa.itb.ac.id`; kosong berarti semua domain boleh), serta nama bucket Storage.

---

## 6. Deploy dan operasional

**Deploy.** Repo terhubung ke Vercel; setiap push ke `main` menjadi deploy produksi dan setiap PR mendapat Preview URL. Urutan aman untuk perubahan schema:

1. Tambahkan variabel baru di Vercel, Settings, Environment Variables.
2. Update database produksi **sebelum** kode dideploy: `npx prisma db push` dengan `DIRECT_URL` dan `DATABASE_URL` produksi. Perintah ini hanya menambah tabel dan kolom, data lama tetap.
3. Merge PR, lalu jalankan seed jika perlu.

Catatan: repo ini memakai `db push`, bukan `migrate deploy` (di database yang dibuat dengan `db push`, `migrate deploy` menghasilkan error P3005). Detail langkah dan rollback ada di [`docs/GITHUB.md`](docs/GITHUB.md).

**Supabase.** Authentication, URL Configuration: Site URL `https://<domain>` dan Redirect URLs `https://<domain>/auth/callback**`. Template email Supabase ada di `docs/supabase-email-templates/`.

**Email.** Panduan SMTP: [`docs/SMTP-SETUP.md`](docs/SMTP-SETUP.md).

**Cron harian.** `vercel.json` memanggil `/api/cron/daily` pukul 00:00 UTC (07:00 WIB) dengan header `Authorization: Bearer <CRON_SECRET>`. Tugasnya: pengingat deadline, post partner yang hampir tutup, menutup post kedaluwarsa, rekonsiliasi sheet matchmaking, dan mengosongkan antrean outbox. Setiap email punya kunci dedupe, jadi menjalankan ulang tidak mengirim ganda. Cek manual: `curl -H "Authorization: Bearer $CRON_SECRET" https://<domain>/api/cron/daily`.

**Antrean outbox.** Email dan penulisan Sheets ditulis ke database dulu (`OutboxJob`), langsung diproses setelah respons, lalu diproses ulang oleh cron dengan jeda bertahap (1, 5, 30, 120, 720 menit). Itu sebabnya satu email gagal tidak pernah memblokir sign-up.

**Troubleshooting cepat.**

| Gejala | Cek |
|---|---|
| Error 500 di mana saja | `npm run doctor`. Biasanya env hilang di Vercel atau schema belum di-push. |
| Email tidak terkirim | Panel HubOps (antrean gagal dan error terakhir), lalu `SMTP_*`. |
| Sheet matchmaking tidak terisi | Kredensial Google, dan service account harus punya akses Editor ke sheet. |
| Login redirect salah | Redirect URL di Supabase dan `NEXT_PUBLIC_SITE_URL`. |

---

## 7. Handover untuk penerus

Bagian ini untuk Faris atau siapa pun yang melanjutkan Hub.

### Akses yang harus diserahkan

Tidak ada kredensial di README ini dengan sengaja. Serahkan lewat password manager atau kanal aman, dan pindahkan kepemilikan akun ke email GSIC agar tidak tergantung satu orang.

| Akses | Untuk apa | Status serah-terima |
|---|---|---|
| GitHub repo `iamdzakiy/GSIC-Research-Hub` | Kode, PR, riwayat | Tambahkan penerus sebagai collaborator, atau transfer repo ke organisasi GSIC |
| Vercel project | Deploy, env vars, log, cron | Undang penerus ke team atau transfer project |
| Supabase project | Database, Auth, Storage | Tambahkan sebagai member; catat password database |
| Mailbox SMTP GSIC | Pengirim email | Kredensial dan App Password |
| Google service account dan Sheet matchmaking | Database matchmaking, rekap hasil | Bagikan sheet ke penerus; simpan JSON service account |
| Anthropic API key | Fitur "Fill with AI" (opsional) | Buat key baru atas nama GSIC jika dipakai |
| Akun admin Hub | Panel `/admin` | Buat akun penerus dengan `scripts/create-admins.ts` |

### Checklist hari pertama penerus

1. Clone repo, jalankan [setup lokal](#5-setup-lokal), pastikan `npm run doctor` hijau dan `npm test` lulus.
2. Login ke produksi sebagai admin, buka `/admin`, cek antrean email dan sheet di panel ops.
3. Pastikan cron harian berjalan: Vercel, project, Settings, Cron Jobs, atau lihat log `[cron] daily`.
4. Baca [`docs/hub-v3/STATE.md`](docs/hub-v3/STATE.md) (catatan keputusan teknis dan kondisi kode saat v3 dikerjakan) dan [`DESIGN.md`](DESIGN.md).

### Hal yang perlu segera diperhatikan

- **Rahasia ikut ter-commit.** `.env.local` terlacak di git dan berisi kredensial SMTP dan Supabase, meski sudah ada di `.gitignore` (file ditambahkan sebelum aturan itu). Tindakan yang disarankan: (1) rotasi password SMTP dan key Supabase, (2) `git rm --cached .env.local` lalu commit, (3) jika repo publik, anggap kredensial lama sudah bocor. Repo ini saat ini **publik**, jadi langkah (1) mendesak.
- `tsconfig.tsbuildinfo` dan `repomix-output.xml` ikut terlacak dan berubah setiap build; sebaiknya dimasukkan ke `.gitignore`.
- Ada dua area admin: panel legacy satu halaman di `app/(legacy)/admin` (tab di atas) dan komponen terpisah di `components/admin/`. Tambahkan fitur baru sebagai komponen terpisah, bukan menambah panjang file legacy.
- Halaman portal adalah komponen klien yang memanggil API dengan `apiFetch` (token Bearer Supabase). Rute API memakai `requireUser` atau `requireAdmin`. Tidak ada sesi server untuk halaman.

### Ide lanjutan

Notifikasi WhatsApp untuk lamaran tim, dasbor analitik penggunaan, ekspor sertifikat massal, dan menyatukan panel legacy ke komponen terpisah.

---

## 8. Struktur repo

```text
app/
  (portal)/        halaman mahasiswa (dashboard, competitions, events, partners, rapor, ...)
  (legacy)/admin   panel admin satu halaman
  api/             rute API (auth, events, tests, matchmaking, cron, admin, ...)
components/        UI per area (admin, events, partners, tests, ...)
lib/               logika bersama (matchmaking, scoring, mailer, outbox, sheets, validasi)
services/          akses data per domain
prisma/            schema.prisma (database)
scripts/           seed, create-admins, doctor, build template email
tests/             unit dan integrasi (Vitest)
docs/              panduan GitHub, SMTP, template email Supabase, konten hub-v3, brand
```

Model data utama (`prisma/schema.prisma`): `User`, `Event`, `Registration`, `Test`, `TestAttempt`, `TestResult`, `Opportunity`, `TeamCall`, `TeamApplication`, `BlogPost`, `ResourceLink`, `GalleryItem`, `Document`, `Speaker`, `Certificate`, `Notification`, `OutboxJob`, `NimChange`.

---

## 9. Dokumen terkait

- [`docs/GITHUB.md`](docs/GITHUB.md): alur branch, PR, urutan produksi, rollback
- [`docs/SMTP-SETUP.md`](docs/SMTP-SETUP.md): setup email
- [`docs/supabase-email-templates/`](docs/supabase-email-templates/README.md): template email Supabase
- [`docs/hub-v3/STATE.md`](docs/hub-v3/STATE.md): kondisi kode dan keputusan di v3
- [`docs/hub-v3/assessments-review.md`](docs/hub-v3/assessments-review.md): bank soal untuk direview panitia
- [`DESIGN.md`](DESIGN.md): design system (token warna, tipografi, aturan komponen)
