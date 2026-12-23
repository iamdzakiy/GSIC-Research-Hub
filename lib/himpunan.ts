// ITB student associations (himpunan). Source: Handbook Sekolah Tour AMI 2026 and the 2024 tour deck, both written by students.
// Public facts only: no names or phone numbers of people. Secretariats and jacket colours change, so the page asks readers to report mistakes.
export type Rumpun = "sd" | "im" | "sf" | "kk" | "el" | "mk" | "ki" | "jn";
export type Campus = "Ganesha" | "Jatinangor" | "Cirebon";
export interface Himpunan {
  name: string; full: string; majors: string[]; faculty: string; rumpun: Rumpun; campuses: Campus[];
  /** Jacket: how students describe it, then the swatch colours [outside, inside]. Empty for FSRD, which has none. */
  jacket: string; colors: string[]; base: string; note?: string; ig?: string;
}

export const RUMPUN: Record<Rumpun, { name: string; line: string }> = {
  sd: { name: "Seni dan Desain", line: "Satu fakultas, satu keluarga besar, dan tanpa jaket himpunan." },
  im: { name: "Industri dan Manajemen", line: "Mengolah bahan, mengatur pabrik, dan menjalankan usaha." },
  sf: { name: "Sains dan Farmasi", line: "Dari bintang, laut, dan mikroba sampai obat." },
  kk: { name: "Keenergian dan Kemineralan", line: "Mencari dan mengolah apa yang ada di bawah tanah." },
  el: { name: "Elektronika", line: "Kode, daya listrik, sinyal, dan alat kesehatan." },
  mk: { name: "Mekanika", line: "Mesin, pesawat, material, dan alat ukur." },
  ki: { name: "Konstruksi dan Infrastruktur", line: "Bangunan, kota, air, dan peta." },
  jn: { name: "Jatinangor", line: "Himpunan yang rumahnya di kampus Jatinangor." },
};

const FSRD = "Tanpa jaket, kaos hitam KMSR berlogo bintang merah";
export const HIMPUNAN: Himpunan[] = [
  { name: "KMSR-ITB", full: "Keluarga Mahasiswa Seni Rupa", majors: ["Semua jurusan FSRD"], faculty: "FSRD", rumpun: "sd", campuses: ["Ganesha", "Cirebon"], jacket: FSRD, colors: ["#111111", "#C8102E"], base: "Gedung CAD dan CADL", note: "Payung untuk IMDI, INDDES, IPPDIG, TERIKAT, dan VASA." },
  { name: "IMDI", full: "Ikatan Mahasiswa Desain Interior", majors: ["Desain Interior"], faculty: "FSRD", rumpun: "sd", campuses: ["Ganesha"], jacket: FSRD, colors: ["#111111", "#C8102E"], base: "CADL lantai 7" },
  { name: "INDDES ITB", full: "Industrial Design Student Society", majors: ["Desain Produk"], faculty: "FSRD", rumpun: "sd", campuses: ["Ganesha"], jacket: FSRD, colors: ["#111111", "#C8102E"], base: "CADL lantai 7" },
  { name: "IPPDIG", full: "Ikatan Pemuda-Pemudi Desain Grafis DKV ITB", majors: ["Desain Komunikasi Visual"], faculty: "FSRD", rumpun: "sd", campuses: ["Ganesha"], jacket: FSRD, colors: ["#111111", "#C8102E"], base: "CADL lantai 6" },
  { name: "TERIKAT", full: "Himpunan Mahasiswa Kriya Tekstil dan Keramik", majors: ["Kriya"], faculty: "FSRD", rumpun: "sd", campuses: ["Ganesha", "Cirebon"], jacket: FSRD, colors: ["#111111", "#C8102E"], base: "CADL lantai 5", note: "Punya komisariat di Cirebon." },
  { name: "VASA", full: "Visual Art Student Aggregate", majors: ["Seni Rupa"], faculty: "FSRD", rumpun: "sd", campuses: ["Ganesha"], jacket: FSRD, colors: ["#111111", "#C8102E"], base: "Gedung CAD" },

  { name: "MTI ITB", full: "Keluarga Mahasiswa Teknik Industri ITB", majors: ["Teknik Industri", "Manajemen Rekayasa Industri"], faculty: "FTI", rumpun: "im", campuses: ["Ganesha", "Cirebon"], jacket: "Biru langit yang memudar ke putih, dalam dongker", colors: ["#8CC8EA", "#14213D"], base: "Labtek III Matthias Aroef lantai 2", note: "Di Cirebon berbentuk BSO." },
  { name: "KMM ITB", full: "Keluarga Mahasiswa Manajemen ITB", majors: ["Manajemen"], faculty: "SBM", rumpun: "im", campuses: ["Ganesha"], jacket: "Putih, dalam hitam", colors: ["#FFFFFF", "#111111"], base: "Labtek XIX, Gedung Freeport" },
  { name: "IMK \"Artha\" ITB", full: "Ikatan Mahasiswa Kewirausahaan \"Artha\" ITB", majors: ["Kewirausahaan"], faculty: "SBM", rumpun: "im", campuses: ["Ganesha"], jacket: "Sama dengan KMM, beda logo di lengan kiri", colors: ["#FFFFFF", "#111111"], base: "Kawasan gedung SBM" },
  { name: "HIMATEK-ITB", full: "Himpunan Mahasiswa Teknik Kimia", majors: ["Teknik Kimia"], faculty: "FTI", rumpun: "im", campuses: ["Ganesha"], jacket: "Hitam, dalam putih, dua garis di lengan kanan", colors: ["#111111", "#FFFFFF"], base: "Labtek X (Labtek Biru)" },

  { name: "HIMATIKA ITB", full: "Himpunan Mahasiswa Matematika", majors: ["Matematika", "Aktuaria"], faculty: "FMIPA", rumpun: "sf", campuses: ["Ganesha"], jacket: "Merah maroon", colors: ["#6D1A2D"], base: "Labtek I, sisi utara Gedung Mekanika Tanah" },
  { name: "HMK \"AMISCA\" ITB", full: "Himpunan Mahasiswa Kimia", majors: ["Kimia"], faculty: "FMIPA", rumpun: "sf", campuses: ["Ganesha"], jacket: "Biru tua, dalam biru muda", colors: ["#16325C", "#9CCBEB"], base: "Gedung Kimia Lama", note: "Nama unsur di jaket mengikuti nomor NIM." },
  { name: "HIMAFI ITB", full: "Himpunan Mahasiswa Fisika", majors: ["Fisika"], faculty: "FMIPA", rumpun: "sf", campuses: ["Ganesha"], jacket: "Cobalt blue", colors: ["#0047AB"], base: "Jalan B, dekat Gedung Fisika" },
  { name: "Himastron ITB", full: "Himpunan Mahasiswa Astronomi", majors: ["Astronomi"], faculty: "FMIPA", rumpun: "sf", campuses: ["Ganesha"], jacket: "Biru turkish, dalam navy", colors: ["#00A3B4", "#14213D"], base: "Labtek I, bersebelahan dengan HIMATIKA" },
  { name: "HIMABIO \"Nymphaea\" ITB", full: "Himpunan Mahasiswa Biologi", majors: ["Biologi"], faculty: "SITH", rumpun: "sf", campuses: ["Ganesha"], jacket: "Kuning, dalam biru", colors: ["#FFD100", "#1F4E9E"], base: "Labtek XI (Labtek Biru)" },
  { name: "HIMAMIKRO \"Archaea\" ITB", full: "Himpunan Mahasiswa Mikrobiologi", majors: ["Mikrobiologi"], faculty: "SITH", rumpun: "sf", campuses: ["Ganesha"], jacket: "Ungu lembayung tua, dalam cokelat muda", colors: ["#4B2A63", "#B08D6A"], base: "Lembah TVST, Jalan 4" },
  { name: "HMF \"Ars Praeparandi\" ITB", full: "Himpunan Mahasiswa Farmasi", majors: ["Sains dan Teknologi Farmasi", "Farmasi Klinik dan Komunitas"], faculty: "SF", rumpun: "sf", campuses: ["Ganesha"], jacket: "Hijau army, dalam cokelat army", colors: ["#4B5320", "#7A6448"], base: "Basement Labtek VII Yusuf Panigoro" },
  { name: "HMO \"TRITON\" ITB", full: "Himpunan Mahasiswa Oseanografi", majors: ["Oseanografi"], faculty: "FITB", rumpun: "sf", campuses: ["Ganesha", "Cirebon"], jacket: "Biru muda, dalam biru tua", colors: ["#7DBBE6", "#16325C"], base: "Labtek XI (Labtek Biru)", note: "Punya komisariat di Cirebon." },
  { name: "HMME \"Atmosphaira\" ITB", full: "Himpunan Mahasiswa Meteorologi", majors: ["Meteorologi"], faculty: "FITB", rumpun: "sf", campuses: ["Ganesha"], jacket: "Biru tua, dalam putih", colors: ["#16325C", "#FFFFFF"], base: "Selasar timur Labtek Biru" },

  { name: "HMT-ITB", full: "Himpunan Mahasiswa Tambang", majors: ["Teknik Pertambangan"], faculty: "FTTM", rumpun: "kk", campuses: ["Ganesha", "Cirebon"], jacket: "Merah", colors: ["#C8102E"], base: "Labtek IV lantai 1", note: "Punya komisariat di Cirebon." },
  { name: "HMTM \"PATRA\" ITB", full: "Himpunan Mahasiswa Teknik Perminyakan", majors: ["Teknik Perminyakan"], faculty: "FTTM", rumpun: "kk", campuses: ["Ganesha", "Cirebon"], jacket: "Jingga", colors: ["#F26B21"], base: "Basement Gedung Teknik Perminyakan", note: "Punya komisariat di Cirebon." },
  { name: "HIMA TG \"TERRA\" ITB", full: "Himpunan Mahasiswa Teknik Geofisika", majors: ["Teknik Geofisika"], faculty: "FTTM", rumpun: "kk", campuses: ["Ganesha", "Cirebon"], jacket: "Merah bata", colors: ["#A5402D"], base: "Basic Science Center B lantai 2", note: "Di Cirebon berbentuk BSO." },
  { name: "IMMG ITB", full: "Ikatan Mahasiswa Metalurgi", majors: ["Teknik Metalurgi"], faculty: "FTTM", rumpun: "kk", campuses: ["Ganesha"], jacket: "Abu metalik, dalam abu muda", colors: ["#6E7479", "#C9CDD0"], base: "Dekat Laboratorium Pengolahan Bahan Galian" },
  { name: "HMTG \"GEA\" ITB", full: "Himpunan Mahasiswa Teknik Geologi", majors: ["Teknik Geologi"], faculty: "FITB", rumpun: "kk", campuses: ["Ganesha"], jacket: "Kuning", colors: ["#F7C600"], base: "Labtek IV lantai 1" },

  { name: "HMIF ITB", full: "Himpunan Mahasiswa Informatika", majors: ["Teknik Informatika", "Sistem dan Teknologi Informasi"], faculty: "STEI", rumpun: "el", campuses: ["Ganesha", "Jatinangor"], jacket: "Hijau lumut", colors: ["#5B6B3A"], base: "Labtek V Benny Subianto, dan GKU 1 Jatinangor" },
  { name: "HME ITB", full: "Himpunan Mahasiswa Elektroteknik", majors: ["Teknik Elektro", "Teknik Tenaga Listrik", "Teknik Biomedis"], faculty: "STEI", rumpun: "el", campuses: ["Ganesha"], jacket: "Abu-abu", colors: ["#8A9096"], base: "Basement antara Labtek VII dan VIII" },
  { name: "IMT \"Signum\" ITB", full: "Ikatan Mahasiswa Telekomunikasi \"Signum\" ITB", majors: ["Teknik Telekomunikasi"], faculty: "STEI", rumpun: "el", campuses: ["Ganesha"], jacket: "Abu tua", colors: ["#4A5056"], base: "Gedung LTRGM" },

  { name: "HMM ITB", full: "Himpunan Mahasiswa Mesin", majors: ["Teknik Mesin"], faculty: "FTMD", rumpun: "mk", campuses: ["Ganesha"], jacket: "Biru dongker, tiga garis di lengan kanan", colors: ["#14213D"], base: "Labtek II, Jalan D" },
  { name: "KMPN", full: "Keluarga Mahasiswa Teknik Penerbangan", majors: ["Teknik Dirgantara"], faculty: "FTMD", rumpun: "mk", campuses: ["Ganesha"], jacket: "Biru muda", colors: ["#7DBBE6"], base: "Labtek II, di sebelah HMM" },
  { name: "MTM ITB", full: "Himpunan Mahasiswa Teknik Material", majors: ["Teknik Material"], faculty: "FTMD", rumpun: "mk", campuses: ["Ganesha"], jacket: "Hitam, dalam abu tua", colors: ["#111111", "#5A6066"], base: "Selasar Labtek X (Labtek Biru)" },
  { name: "HMFT-ITB", full: "Himpunan Mahasiswa Teknik Fisika", majors: ["Teknik Fisika"], faculty: "FTI", rumpun: "mk", campuses: ["Ganesha"], jacket: "True blue", colors: ["#0F6FC6"], base: "Lembah TVST, Jalan 4" },

  { name: "HMS ITB", full: "Himpunan Mahasiswa Sipil", majors: ["Teknik Sipil"], faculty: "FTSL", rumpun: "ki", campuses: ["Ganesha"], jacket: "Hijau tua", colors: ["#0F4C35"], base: "Sisi timur Jalan C" },
  { name: "KMKL-ITB", full: "Keluarga Mahasiswa Teknik Kelautan", majors: ["Teknik Kelautan"], faculty: "FTSL", rumpun: "ki", campuses: ["Ganesha"], jacket: "Navy", colors: ["#1B2A4A"], base: "Gedung heritage di Jalan C" },
  { name: "HMTL ITB", full: "Himpunan Mahasiswa Teknik Lingkungan", majors: ["Teknik Lingkungan"], faculty: "FTSL", rumpun: "ki", campuses: ["Ganesha"], jacket: "Hijau", colors: ["#2E8B57"], base: "Sisi utara Jalan 6" },
  { name: "IMA-G ITB", full: "Ikatan Mahasiswa Arsitektur Gunadharma", majors: ["Arsitektur"], faculty: "SAPPK", rumpun: "ki", campuses: ["Ganesha"], jacket: "Electric blue dengan lis biru, merah, dan kuning", colors: ["#1A4DFF"], base: "Labtek IX B" },
  { name: "HMP \"Pangripta Loka\" ITB", full: "Himpunan Mahasiswa Planologi", majors: ["Perencanaan Wilayah dan Kota"], faculty: "SAPPK", rumpun: "ki", campuses: ["Ganesha", "Cirebon"], jacket: "Maroon", colors: ["#7B1E3A"], base: "Labtek IX A lantai 1", note: "Punya komisariat di Cirebon, yang tertua di sana." },
  { name: "IMG-ITB", full: "Ikatan Mahasiswa Geodesi", majors: ["Teknik Geodesi dan Geomatika"], faculty: "FITB", rumpun: "ki", campuses: ["Ganesha"], jacket: "Jingga", colors: ["#F26B21"], base: "Persimpangan Jalan J dan Jalan 6" },

  { name: "Himasda-ITB", full: "Himpunan Mahasiswa Sumber Daya Air", majors: ["Teknik dan Pengelolaan Sumber Daya Air"], faculty: "FTSL", rumpun: "jn", campuses: ["Jatinangor"], jacket: "Aquamarine", colors: ["#5FD3BC"], base: "Basement Labtek 1B", ig: "himasda_itb" },
  { name: "KMIL ITB", full: "Keluarga Mahasiswa Infrastruktur Lingkungan", majors: ["Rekayasa Infrastruktur Lingkungan"], faculty: "FTSL", rumpun: "jn", campuses: ["Jatinangor"], jacket: "Abu, dalam hijau", colors: ["#8A9096", "#2E8B57"], base: "Labtek 1B lantai 1", ig: "kmil_itb" },
  { name: "HMRH ITB", full: "Himpunan Mahasiswa Rekayasa Hayati", majors: ["Rekayasa Hayati"], faculty: "SITH", rumpun: "jn", campuses: ["Jatinangor"], jacket: "Cokelat, dalam putih", colors: ["#6B4226", "#FFFFFF"], base: "Labtek 1A lantai dasar", ig: "hmrh_itb" },
  { name: "HIMAREKTA \"Agrapana\" ITB", full: "Himpunan Mahasiswa Rekayasa Pertanian", majors: ["Rekayasa Pertanian"], faculty: "SITH", rumpun: "jn", campuses: ["Jatinangor"], jacket: "Abu, dalam kuning", colors: ["#8A9096", "#F7C600"], base: "Labtek 1A lantai 1" },
  { name: "HMH \"Selva\" ITB", full: "Himpunan Mahasiswa Rekayasa Kehutanan", majors: ["Rekayasa Kehutanan"], faculty: "SITH", rumpun: "jn", campuses: ["Jatinangor"], jacket: "Cokelat muda, dalam hitam", colors: ["#B08D6A", "#111111"], base: "Sebelah herbarium SITH", ig: "selva_itb" },
  { name: "HMPP \"Vadra\" ITB", full: "Himpunan Mahasiswa Teknologi Pascapanen", majors: ["Teknologi Pascapanen"], faculty: "SITH", rumpun: "jn", campuses: ["Jatinangor"], jacket: "Hijau spruce, dalam krem", colors: ["#2F4F43", "#F1E7CF"], base: "Labtek 1A lantai dasar", ig: "hmppvadra_itb" },
  { name: "HMPG ITB", full: "Himpunan Mahasiswa Teknik Pangan", majors: ["Teknik Pangan"], faculty: "FTI", rumpun: "jn", campuses: ["Jatinangor"], jacket: "Merah burgundy, dalam putih gading", colors: ["#7A1F35", "#F6EFDC"], base: "Gedung FTI Jatinangor lantai 2", ig: "hmpgitb" },
  { name: "HMTB \"RINUVA\" ITB", full: "Himpunan Mahasiswa Teknik Bioenergi dan Kemurgi", majors: ["Teknik Bioenergi dan Kemurgi"], faculty: "FTI", rumpun: "jn", campuses: ["Jatinangor"], jacket: "Kuning chartreuse", colors: ["#C8D400"], base: "Gedung FTI Jatinangor lantai 2", ig: "hmtb.itb" },
];

export interface HimpunanFilter { q?: string; rumpun?: Rumpun | ""; campus?: Campus | "" }
const fold = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ");
/** Every word typed must appear somewhere in the name, major, faculty, jacket or place. */
export function findHimpunan(list: Himpunan[], { q = "", rumpun = "", campus = "" }: HimpunanFilter): Himpunan[] {
  const words = fold(q).split(" ").filter(Boolean);
  return list.filter((h) => {
    if (rumpun && h.rumpun !== rumpun) return false;
    if (campus && !h.campuses.includes(campus)) return false;
    const hay = fold([h.name, h.full, ...h.majors, h.faculty, h.jacket, h.base, RUMPUN[h.rumpun].name].join(" "));
    return words.every((w) => hay.includes(w));
  });
}
