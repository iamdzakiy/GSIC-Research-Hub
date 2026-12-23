// "How do I use this page?" for every feature, in Indonesian. The same entries feed the inline guide on each page and the full guide at /panduan.
// Describe only what the page really does, and update the entry together with the feature.
export interface Guide { title: string; what: string; steps: string[]; note?: string; href: string }

export const GUIDES = {
  daftar: {
    title: "Daftar akun", href: "/auth?mode=signup",
    what: "Akun dipakai untuk menyimpan peluang, menerima pengingat, mencari tim, dan mendaftar acara GSIC. Melihat-lihat tidak perlu akun.",
    steps: [
      "Isi nama, email, dan password. Ketik password sekali lagi di kolom kedua supaya tidak ada salah ketik.",
      "Isi NIM. Fakultas, jurusan, dan angkatan terbaca dari situ. Bukan dari ITB? Tekan “Not from ITB?” di bawah kolomnya.",
      "Isi WhatsApp dengan format apa saja, 08 atau 62. Nomornya hanya terlihat oleh orang yang jadi satu tim denganmu.",
      "Tekan Create account. Kamu langsung masuk ke Dashboard dan diminta memilih minat serta role.",
    ],
    note: "Isian tersimpan otomatis di perangkatmu kalau halamannya tertutup, kecuali password.",
  },
  dashboard: {
    title: "Dashboard", href: "/dashboard",
    what: "Tempat semua yang kamu simpan dan ikuti. Kalau bingung harus apa, lihat kotak “Next best step” di paling atas.",
    steps: [
      "Kerjakan “Next best step”. Isinya berubah mengikuti apa yang belum kamu lakukan.",
      "Di “My saved”, pindahkan tiap peluang dari Saved, Preparing, Submitted, sampai Result.",
      "Centang dokumen yang sudah siap supaya kelihatan apa yang masih kurang.",
    ],
    note: "Dashboard hanya mencatat progresmu. Pendaftarannya tetap di situs penyelenggara.",
  },
  profil: {
    title: "Profil dan dua role", href: "/settings",
    what: "Profil membuat rekomendasi lebih pas dan membantu orang lain menemukanmu. Semua perubahan tersimpan sendiri.",
    steps: [
      "Buka “Skills and interests”, lalu pilih dua role: cara kerjamu (Hacker, Hipster, atau Hustler) dan bagianmu di tim riset, misalnya Methodology / Data Analyst.",
      "Tambahkan skill, bidang, dan lomba yang kamu incar.",
      "Isi LinkedIn dan ID Line di “Contact and links”. Keduanya diminta saat kamu mencari tim atau mendaftar acara.",
      "Atur siapa yang bisa menemukanmu di “Public profile”, dan email apa saja yang mau kamu terima di “Email”.",
    ],
    note: "Profilmu tampil di Members sejak awal, tanpa email, WhatsApp, dan ID Line. Matikan “Show me in the member directory” kalau tidak mau.",
  },
  explore: {
    title: "Explore", href: "/explore",
    what: "Ringkasan semua peluang dalam satu halaman. Cocok kalau kamu belum tahu mau cari apa.",
    steps: ["Pilih kategori di atas.", "Geser deretan kartu ke samping untuk melihat lebih banyak.", "Buka kartunya untuk syarat dan tanggal lengkap."],
  },
  peluang: {
    title: "Beasiswa, riset, dan karier", href: "/opportunities",
    what: "Daftar beasiswa, lomba, program riset, dan karier yang dipilih tim GSIC. Yang sudah tutup disembunyikan.",
    steps: [
      "Persempit dengan pencarian dan filter, misalnya jenjang S1 atau jenis pendanaan.",
      "Buka kartu untuk membaca syarat, tanggal, dan tahap seleksinya.",
      "Tekan Save. Kamu dapat email 7 hari dan 1 hari sebelum ditutup.",
      "Belum ada yang cocok? Tekan “Tell me about new matches” supaya kamu dikabari saat ada yang baru.",
    ],
  },
  detail: {
    title: "Halaman satu peluang", href: "/opportunities",
    what: "Semua yang perlu kamu tahu sebelum mendaftar ada di halaman ini.",
    steps: [
      "Cek dulu tanggal tutup dan syaratnya. Pastikan jenjang dan jurusanmu masuk.",
      "Tekan Save supaya masuk ke Dashboard dan kamu diingatkan sebelum tutup.",
      "Baca panduan resminya, lalu daftar lewat tombol ke situs penyelenggara.",
    ],
    note: "Kalau tanggal di sini berbeda dengan situs penyelenggara, ikuti situs penyelenggara.",
  },
  lomba: {
    title: "Competitions", href: "/competitions",
    what: "Daftar lomba, diurutkan dari pendaftaran yang paling cepat tutup. Semua jam dalam WIB.",
    steps: [
      "Pilih jenis lomba, misalnya BCC, BPC, hackathon, atau karya tulis.",
      "Buka kartunya untuk melihat guidebook dan orang yang sedang mencari tim.",
      "Belum punya tim? Cari dari halaman lomba itu, atau pasang postingan di Teams.",
    ],
    note: "Tahu lomba yang belum ada? Tekan “Submit a competition”.",
  },
  "kirim-lomba": {
    title: "Kirim info lomba", href: "/competitions/submit",
    what: "Nemu lomba di grup chat? Masukkan di sini supaya mahasiswa lain ikut tahu.",
    steps: ["Isi nama lomba, penyelenggara, tanggal tutup, dan tautan resminya.", "Kirim. Admin membacanya dulu, biasanya dalam sehari.", "Setelah disetujui, lombanya tampil di halaman Competitions."],
    note: "Isi yang kamu tahu saja. Yang paling penting tanggal tutup dan tautannya benar.",
  },
  swipe: {
    title: "Swipe", href: "/swipe",
    what: "Cara cepat memilah peluang, tim, dan acara satu per satu.",
    steps: ["Geser ke kanan kalau tertarik, ke kiri kalau tidak. Tombol dan panah keyboard juga bisa.", "Pilih jenis kartunya di atas, misalnya hanya Teams.", "Yang kamu simpan terkumpul di “Your picks”."],
    note: "Kelewat menggeser? Ada tombol untuk mengembalikan kartu terakhir. Menggeser ke kanan belum mendaftarkanmu ke mana pun.",
  },
  riset: {
    title: "Research", href: "/research",
    what: "Jalur dari belum pernah riset sampai mengirim proposal.",
    steps: ["Ikuti langkahnya dari atas dan kerjakan satu saja dulu.", "Bingung cocok riset apa? Isi kuis singkat “Which research fits you?”.", "Lihat program riset yang sedang buka di bagian bawah."],
  },
  pkm: {
    title: "Panduan PKM", href: "/pkm",
    what: "Penjelasan Program Kreativitas Mahasiswa: skema, tahap menulis proposal, dan bootcamp GSIC.",
    steps: ["Tekan tiap tahap di “The path” untuk melihat isinya.", "Bandingkan skemanya, lalu pilih yang paling dekat dengan idemu.", "Lanjut ke halaman PKM Bootcamp kalau mau dibimbing."],
  },
  tim: {
    title: "Teams (Seeking Partner)", href: "/partners",
    what: "Tempat tim mencari anggota dan orang mencari tim.",
    steps: [
      "Cari postingan berdasarkan lomba, role, atau skill.",
      "Cocok? Pilih satu role dan tulis pesan singkat tentang apa yang bisa kamu kerjakan.",
      "Pemilik postingan menerima atau menolak. Kamu dikabari lewat email.",
      "Setelah diterima, kontak kalian berdua baru terbuka.",
    ],
    note: "ID Line dibutuhkan untuk menanggapi, dan LinkedIn untuk memasang postingan.",
  },
  "pasang-tim": {
    title: "Pasang postingan tim", href: "/partners/new",
    what: "Tulis siapa yang kamu cari, atau tim seperti apa yang kamu mau.",
    steps: ["Pilih lombanya. Kalau belum ada di daftar, tulis namanya.", "Sebutkan role yang kosong dan apa tugasnya.", "Tulis perkiraan waktu per minggu supaya orang bisa menimbang."],
    note: "Kamu bisa punya paling banyak 5 postingan terbuka.",
  },
  "kelola-tim": {
    title: "Postingan dan tanggapan", href: "/partners/manage",
    what: "Semua postingan timmu dan orang yang menanggapinya.",
    steps: ["Baca pesan dan profil tiap orang.", "Terima yang cocok. WhatsApp kalian terbuka untuk satu sama lain.", "Tutup postingannya kalau timmu sudah lengkap."],
  },
  members: {
    title: "Members", href: "/members",
    what: "Direktori anggota. Pakai untuk mencari orang dengan skill atau role tertentu.",
    steps: ["Cari skill, nama, atau jurusan.", "Saring dengan role. Hacker, Hipster, Hustler dan role riset ada di dua kelompok terpisah.", "Buka profilnya untuk melihat skill dan pencapaiannya."],
    note: "Kontak tidak ditampilkan di sini. Untuk mengajak seseorang, pakai Teams.",
  },
  acara: {
    title: "Events", href: "/events",
    what: "Program yang diadakan GSIC, seperti Sandbox dan PKM Bootcamp.",
    steps: ["Buka programnya dan cek jadwalnya.", "Belum dibuka? Tekan “Notify me” supaya dapat email saat pendaftaran mulai.", "Sudah dibuka? Masuk ke akunmu lalu daftar dari halaman itu."],
    note: "Profil harus lengkap untuk mendaftar: NIM, jurusan, WhatsApp, LinkedIn, dan ID Line. Yang belum terisi akan ditanyakan saat mendaftar.",
  },
  rapor: {
    title: "Rapor", href: "/rapor",
    what: "Perbandingan nilai pre-test dan post-test dari acara GSIC yang kamu ikuti.",
    steps: ["Kerjakan pre-test sebelum sesi mulai.", "Kerjakan post-test setelah sesi selesai.", "Lihat perkembanganmu di sini."],
    note: "Masih kosong? Rapor baru terisi setelah kamu mengerjakan tes di sebuah acara.",
  },
  blog: {
    title: "Blog", href: "/blog",
    what: "Tulisan tentang cara belajar, beasiswa, riset, kebijakan, dan opini. Sumbernya dicantumkan.",
    steps: ["Pilih topik atau seri.", "Baca langsung di web.", "Bagikan tautannya ke teman atau grup kalau berguna."],
  },
  cerita: {
    title: "Cerita yang lolos", href: "/cerita",
    what: "Pengalaman mahasiswa yang lolos beasiswa, lomba, atau program riset, ditulis oleh orangnya sendiri.",
    steps: ["Baca bagaimana mereka mulai dan apa yang sulit.", "Pernah lolos juga? Tekan “Write your story”.", "Admin membaca ceritamu dulu sebelum tampil."],
  },
  itb: {
    title: "Jelajah ITB", href: "/itb",
    what: "Jalan-jalan kampus Ganesha dari gerbang sampai arah Tangkuban Parahu, dengan cerita di tiap tempat.",
    steps: ["Gulir di laptop atau geser di HP untuk berjalan ke utara.", "Lihat tandanya: “Fakta” punya sumber, “Kata orang” belum terbukti.", "Di bawahnya ada semua cerita dan lanjutannya di Blog."],
    note: "Kartu “Tahukah kamu?” di pojok layar mengambil isinya dari sini. Tekan “Jangan muncul lagi” kalau terganggu, dan kartunya hilang selama 30 hari.",
  },
  himpunan: {
    title: "Himpunan", href: "/himpunan",
    what: "Daftar himpunan mahasiswa ITB: jurusan, warna jaket, dan letak sekretariatnya.",
    steps: ["Ketik jurusan, warna jaket, atau nama gedung.", "Saring dengan kampus atau rumpun kalau hasilnya terlalu banyak.", "Yang himpunannya punya cabang di Cirebon diberi catatan komisariat atau BSO."],
  },
  links: {
    title: "Links", href: "/links",
    what: "Kumpulan tautan luar yang sering dicari: SIX, Edunex, portal beasiswa, jurnal, dan template.",
    steps: ["Cari kategorinya.", "Buka tautannya. Kamu akan berpindah ke situs lain."],
  },
} as const satisfies Record<string, Guide>;
export type GuideId = keyof typeof GUIDES;

/** The whole path in order, for /panduan. `guide` points at the page guide with the details. */
export const JOURNEY: { title: string; body: string; guide: GuideId }[] = [
  { title: "Daftar", body: "Nama, email, password dua kali, NIM, dan WhatsApp. Sekitar satu menit.", guide: "daftar" },
  { title: "Kenalkan dirimu", body: "Pilih minat dan dua role. Sisanya bisa kamu lengkapi nanti.", guide: "profil" },
  { title: "Cari yang cocok", body: "Lihat daftar beasiswa, lomba, dan riset, atau geser kartunya di Swipe.", guide: "peluang" },
  { title: "Simpan", body: "Tekan Save. Email pengingat datang 7 hari dan 1 hari sebelum tutup.", guide: "detail" },
  { title: "Cari tim", body: "Tanggapi postingan orang lain atau pasang postinganmu. Lewati kalau lombanya perorangan.", guide: "tim" },
  { title: "Siapkan dan kirim", body: "Centang dokumen di Dashboard, lalu daftar di situs penyelenggara.", guide: "dashboard" },
  { title: "Belajar bareng", body: "Ikut Sandbox atau PKM Bootcamp, lalu lihat perkembanganmu di Rapor.", guide: "acara" },
  { title: "Catat hasil dan berbagi", body: "Tandai Result di Dashboard. Kalau lolos, ceritakan supaya yang lain ikut belajar.", guide: "cerita" },
];

export const TERMS: [string, string][] = [
  ["PKM", "Program Kreativitas Mahasiswa, program nasional yang mendanai proposal mahasiswa."],
  ["BCC", "Business case competition. Tim memecahkan masalah sebuah perusahaan lalu mempresentasikan rekomendasinya."],
  ["BPC", "Business plan competition. Tim menyusun rencana bisnis dari ide sendiri."],
  ["LKTI", "Lomba karya tulis ilmiah."],
  ["Hackathon", "Lomba membuat prototipe dalam waktu singkat, sering kali satu sampai tiga hari."],
  ["Guidebook", "Buku panduan resmi dari penyelenggara. Isinya aturan, jadwal, dan format berkas."],
  ["Fully funded", "Biaya utama ditanggung pemberi beasiswa. Cakupannya berbeda-beda, jadi tetap cek rinciannya."],
  ["Call for papers", "Undangan mengirim makalah untuk konferensi atau jurnal."],
  ["Waitlist", "Daftar tunggu. Kamu dikabari kalau ada tempat kosong."],
  ["Pre-test dan post-test", "Tes singkat sebelum dan sesudah sesi untuk melihat apa yang berubah."],
];

export const FAQ: [string, string][] = [
  ["Harus dari ITB?", "Tidak. Saat mendaftar, tekan “Not from ITB?” lalu tulis nama kampusmu."],
  ["Apakah saya mendaftar beasiswa atau lomba lewat Hub?", "Tidak. Hub membantu mencari, mengingatkan, dan mencatat. Pendaftarannya di situs penyelenggara. Hanya acara GSIC yang didaftar langsung di sini."],
  ["Siapa yang bisa melihat nomor WhatsApp saya?", "Hanya orang yang jadi satu tim denganmu, setelah salah satu pihak menerima tanggapan di Teams."],
  ["Saya bingung memilih role.", "Pilih yang paling sering kamu kerjakan di tugas kelompok. Role bisa diganti atau dikosongkan kapan saja di Settings."],
  ["Lupa password?", "Di halaman Sign in, tekan “Forgot password?”. Kamu juga bisa masuk dengan tautan email tanpa password."],
  ["Emailnya kebanyakan.", "Buka Settings, bagian Email, lalu matikan jenis email yang tidak kamu perlukan."],
];
