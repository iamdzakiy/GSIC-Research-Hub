// ITB campus facts for the pop-up, the home page and /itb. Two kinds, always labelled:
//   "fakta"  has a source a reader can open or a named document
//   "mitos"  is what students tell each other; say so, and say what we know about it
// Add a fact only with its source. Folklore never goes in as "fakta".
export type PlaceId = "gerbang" | "aula-barat" | "aula-timur" | "plawid" | "labtek-kembar" | "dpr" | "labtek-biru" | "perpustakaan" | "tangkuban-perahu";
export interface Source { label: string; url?: string }
export interface Fact { id: string; place: PlaceId; kind: "fakta" | "mitos"; title: string; text: string; source: Source }

const S = {
  pusat: { label: "ITB, Dinamika di Pusat Kampus", url: "https://itb.ac.id/berita/dinamika-di-pusat-kampus-itb/3039" },
  aula: { label: "ITB, Aula Barat dan Timur diusulkan jadi cagar budaya nasional", url: "https://itb.ac.id/berita/aula-barat-dan-aula-timur-itb-diusulkan-jadi-cagar-budaya-nasional/62869" },
  kembar: { label: "ITB, West Hall and East Hall", url: "https://itb.ac.id/news/4049.xhtml" },
  wiki: { label: "Wikipedia, Kampus ITB Ganesha", url: "https://id.wikipedia.org/wiki/Kampus_ITB_Ganesha" },
  tugu: { label: "ITB, renovasi Tugu Soekarno", url: "https://itb.ac.id/news/1980-itb-alumni-association-returns-to-campus-with-soekarno-monument-renovation-and-co-working-space/60232" },
  imag: { label: "Speaking Building, IMA-G 2008", url: "https://tpbcenter.wordpress.com/pusat-informasi/trivia-itb/" },
  albadr: { label: "Albadr Nasution, Tujuh Lokasi Ajaib di ITB", url: "https://albadr.blog/2012/07/16/tujuh-keajaiban-itb/" },
  nama: { label: "ITB, nama baru lima gedung", url: "https://itb.ac.id/news/read/57266/home/campus-life" },
  mojok: { label: "Mojok, istilah tempat di ITB", url: "https://mojok.co/terminal/11-istilah-tempat-yang-cuma-diketahui-mahasiswa-itb/" },
  buku: { label: "Handbook Sekolah Tour AMI 2026" },
} satisfies Record<string, Source>;

export const FACTS: Fact[] = [
  { id: "bunga-gerbang", place: "gerbang", kind: "fakta", title: "Bunga gerbang tidak cuma mekar di Agustus", text: "Yang ungu itu Petrea volubilis, yang jingga Pyrostegia venusta. Seorang alumni memotretnya sudah mekar di awal Mei. Kebetulan saja paling ramai waktu maba datang.", source: S.albadr },
  { id: "beringin", place: "gerbang", kind: "fakta", title: "Kampus ini dimulai dengan menanam pohon", text: "Pembangunannya dibuka 4 Juli 1919. Empat anak perempuan menanam empat pohon beringin di lahan yang waktu itu masih kosong.", source: S.wiki },
  { id: "ganesha", place: "gerbang", kind: "fakta", title: "Kenapa gajah?", text: "Lambang ITB memakai Ganesha, dewa ilmu pengetahuan dan kebijaksanaan. Nama jalannya juga Ganesa, begitu pula nama kampusnya.", source: S.buku },
  { id: "th-bandoeng", place: "aula-timur", kind: "fakta", title: "Dibuka sebelum gedungnya jadi", text: "Technische Hoogeschool te Bandoeng diresmikan 3 Juli 1920 di Aula Timur, padahal gedungnya baru hampir rampung Desember tahun itu.", source: S.wiki },
  { id: "aula-lengkung", place: "aula-barat", kind: "fakta", title: "Rangka raksasa dari kayu kecil", text: "Lengkung besar di dalam aula disusun dari lapisan kayu tipis yang disatukan. Tekniknya disebut kayu laminasi, dan dipakai di sini lebih dari seabad lalu.", source: S.kembar },
  { id: "aula-atap", place: "aula-barat", kind: "fakta", title: "Atapnya menyerap rumah Nusantara", text: "Henri Maclaine Pont mencampur teknik modern Eropa dengan bentuk lokal. Orang melihat atap Batak, Minangkabau, sampai capit gunting Sunda di sana.", source: S.aula },
  { id: "aula-kunci", place: "aula-timur", kind: "mitos", title: "Kuncinya masih yang asli?", text: "Pemandu tur bercerita kunci kedua aula tidak pernah diganti sejak dibangun. Ceritanya bagus, tapi kami belum menemukan catatan resminya.", source: S.buku },
  { id: "partitur", place: "plawid", kind: "fakta", title: "Ada Indonesia Raya di lantai kolam", text: "Ubin di kolam persegi, utara dan selatan Kolam Indonesia Tenggelam, menyusun partitur Indonesia Raya untuk orgel. ITB sendiri yang menuliskannya. Cara membacanya yang masih jadi teka-teki.", source: S.pusat },
  { id: "kolam-peta", place: "plawid", kind: "fakta", title: "Peta di dasar air", text: "Dasar Kolam Intel memuat peta Indonesia dari ubin hijau, dengan ubin merah di ibu kota provinsi. Dari situ namanya: Indonesia Tenggelam.", source: S.pusat },
  { id: "kompas-jurusan", place: "plawid", kind: "fakta", title: "Kompas jurusan", text: "Nama program studi di tepi kolam dipasang menghadap ke gedungnya masing-masing. Kalau tersesat, cari nama jurusanmu dan jalan lurus.", source: S.pusat },
  { id: "tugu", place: "plawid", kind: "fakta", title: "Tugu untuk hari lahir ITB", text: "Tugu Soekarno memperingati peresmian ITB oleh Presiden Soekarno pada 1959. Tugunya direnovasi alumni angkatan 1980 dan dibuka lagi November 2023.", source: S.tugu },
  { id: "jam-matahari", place: "plawid", kind: "mitos", title: "Tugu Soekarno, jam matahari?", text: "Katanya bayangannya bisa menunjukkan jam. Ada alumni yang mengetesnya: sebelum jam 10 dan setelah jam 2 siang, bayangannya sudah tidak terbaca.", source: S.albadr },
  { id: "injak-jurusan", place: "plawid", kind: "mitos", title: "Jangan injak jurusan impianmu", text: "Konon yang menginjak nama jurusan di tepi Kolam Intel tidak akan masuk ke sana. Tidak ada datanya, tapi lihat saja anak TPB yang tiba-tiba melangkah lebar.", source: S.mojok },
  { id: "pelangi-ip", place: "plawid", kind: "mitos", title: "Pelangi pembawa IP 4", text: "Air mancurnya memang bisa memunculkan pelangi waktu matahari pas. Bagian “yang lihat bakal dapat IP 4” itu murni doa.", source: S.buku },
  { id: "alumni-gedung", place: "labtek-kembar", kind: "fakta", title: "Empat gedung, empat nama", text: "Labtek V Benny Subianto, VI TP Rachmat, VII Yusuf Panigoro, VIII Achmad Bakrie. Nomornya berputar searah jarum jam mulai dari barat daya.", source: S.pusat },
  { id: "delapan-jadi-empat", place: "labtek-kembar", kind: "fakta", title: "Tadinya mau ada delapan", text: "Rencana awalnya delapan labtek kembar. Lahannya tidak cukup, jadi yang berdiri empat. Sebelumnya tempat itu lapangan olahraga mahasiswa.", source: S.imag },
  { id: "gkub", place: "labtek-kembar", kind: "mitos", title: "Tangga GKU Barat buatan Soekarno?", text: "Katanya tangganya dibuat rumit supaya penjajah tersesat. Gedungnya baru dipakai pertengahan 1980-an, jauh setelah merdeka. Yang tersesat sejak dulu ya mahasiswa TPB.", source: S.wiki },
  { id: "titik-gaung", place: "dpr", kind: "fakta", title: "Titik gaung itu sungguhan", text: "Berdiri di titik yang pas di utara Plaza Widya, lalu bersuara: suaramu memantul balik lebih keras. Bagian “satu ITB ikut dengar” yang dilebih-lebihkan.", source: S.albadr },
  { id: "mitokondria", place: "dpr", kind: "mitos", title: "Duduk di mitokondria, energi penuh", text: "Bangku di DPR (di bawah pohon rindang) bentuknya mirip mitokondria, pabrik energi sel. Jadi katanya duduk di sana mengisi ulang tenaga. Tidur siang juga ampuh.", source: S.buku },
  { id: "dna", place: "labtek-biru", kind: "fakta", title: "Tangga yang jadi DNA", text: "Dari sudut yang tepat, tangga Labtek Biru, lantainya, dan pantulannya di kaca membentuk untai ganda DNA. Pas, karena di dalamnya ada jurusan Biologi.", source: S.imag },
  { id: "buku-tumpuk", place: "perpustakaan", kind: "fakta", title: "Gedung setumpuk buku", text: "Lantai Perpustakaan Pusat dibuat bertingkat menyusut supaya mirip buku yang ditumpuk. Coba lihat dari samping, bukan dari depan pintu.", source: S.imag },
  { id: "perpus-nama", place: "perpustakaan", kind: "fakta", title: "Dulu perpustakaannya di aula", text: "Sebelum punya gedung sendiri, perpustakaan ITB menempati Aula Timur sejak 1961 sampai 1980-an.", source: S.wiki },
  { id: "sumbu", place: "tangkuban-perahu", kind: "fakta", title: "Kampus yang menghadap gunung", text: "Maclaine Pont menyusun gedung mengikuti sumbu utara-selatan yang mengarah ke Tangkuban Parahu. Makanya ruang di tengah kampus dibiarkan terbuka.", source: S.aula },
  { id: "depan-belakang", place: "tangkuban-perahu", kind: "mitos", title: "Dari kuno ke modern", text: "Berjalan ke utara, gedungnya makin muda: aula 1920, labtek 1990-an, lalu gedung kaca. Banyak yang membacanya sebagai “In Harmonia Progressio”. Tafsir mahasiswa, tapi enak dipercaya.", source: S.buku },
];

export const PLACES: { id: PlaceId; name: string; where: string; intro: string }[] = [
  { id: "gerbang", name: "Gerbang Ganesha", where: "Jalan Ganesa 10, sisi selatan", intro: "Semua orang masuk lewat sini dulu. Berdiri di tengah dan lihat ke utara: hampir semua yang penting ada di satu garis lurus." },
  { id: "aula-barat", name: "Aula Barat", where: "Kiri dari gerbang", intro: "Salah satu dari dua gedung tertua di kampus. Wisuda, pameran, dan konser pernah mengisi ruangan yang sama." },
  { id: "aula-timur", name: "Aula Timur", where: "Kanan dari gerbang", intro: "Kembarannya, dan tempat sekolah tinggi teknik pertama di Indonesia diresmikan." },
  { id: "plawid", name: "Plaza Widya", where: "Tengah kampus", intro: "Anak ITB menyebutnya Plawid. Isinya Tugu Soekarno, Kolam Intel, dan sebagian besar mitos kampus." },
  { id: "labtek-kembar", name: "Labtek Kembar", where: "Mengelilingi Plaza Widya", intro: "Empat gedung yang nyaris sama, saling berhadapan. Maba dimaafkan kalau salah masuk." },
  { id: "dpr", name: "DPR", where: "Utara Plaza Widya", intro: "Singkatan dari “di bawah pohon rindang”. Rapat kelompok paling sering dimulai dan bubar di sini." },
  { id: "labtek-biru", name: "Labtek Biru", where: "Labtek X dan XI", intro: "Dua gedung kaca biru dengan bentuk trapesium. Cermin swafoto terbesar di kampus." },
  { id: "perpustakaan", name: "Perpustakaan", where: "Ujung utara", intro: "Tempat semua orang mendadak rajin seminggu sebelum UAS." },
  { id: "tangkuban-perahu", name: "Tangkuban Parahu", where: "Lurus ke utara", intro: "Ujung dari garis yang kamu ikuti sejak gerbang. Di pagi yang cerah, gunungnya kelihatan." },
];
export const factsAt = (place: PlaceId): Fact[] => FACTS.filter((f) => f.place === place);
