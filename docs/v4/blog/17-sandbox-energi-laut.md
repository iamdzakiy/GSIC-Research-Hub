---
slug: sandbox-energi-laut
title: "Ombak yang Tidak Pernah Libur, Tapi Alatnya Bisa Rusak"
excerpt: "Membaca gelombang, angin, matahari, dan arus di sekitar pulau: mana yang bisa diandalkan, kapan, dan satu soal hitungan yang datanya perlu kamu curigai."
tags: [Sandbox, Energi, Riset]
series: Sandbox Energi
seriesOrder: 2
cover: /blog/gsic/cover-sb-ombak.svg
byline: "GSIC Research, dari materi HMO TRITON ITB"
checkedAt: 2026-12-23
---

Panel surya berhenti saat matahari terbenam. Ombak dari Samudra Hindia tetap datang, karena sebagian besarnya adalah alun yang dibangkitkan badai ribuan kilometer jauhnya. Itu sebabnya HMO "TRITON", himpunan Oseanografi ITB, memberi materinya judul "Ombak yang Tidak Pernah Libur". Judulnya benar untuk ombak. Untuk alat penangkapnya, ceritanya lain.

## Letak menentukan hampir segalanya

Materi TRITON merangkum model gelombang 25 tahun (1991 sampai 2015) dari studi Rizal dan Ningsih [1]. Pantai yang menghadap Samudra Hindia menerima daya sekitar 20 sampai 31 kW per meter muka gelombang. Laut pedalaman seperti Laut Jawa dan Selat Makassar di bawah 4 kW per meter. Di dekat Pulau Enggano angkanya sekitar 42 kW per meter.

Jadi sebelum memilih teknologi, pilih dulu pulaunya. Rancangan yang masuk akal di Enggano bisa sia-sia di Laut Jawa.

## Setiap sumber punya jam libur

![Tabel kapan tiap sumber energi bisa diandalkan](/blog/gsic/ombak-jam-libur.svg "Tidak ada satu baris pun yang hijau sepanjang tahun.")

Daya gelombang di barat Sumatra pada bulan terkuat (Juli sampai Agustus) sekitar 2,8 kali bulan terlemah (Desember sampai Januari), tetapi tidak pernah nol [2]. Angin paling lemah di masa peralihan, Maret sampai Mei, justru saat matahari bagus. Malam hari surya hilang, ombak tidak.

Perhatikan kolom badai. Di sana hampir semuanya jatuh sekaligus, dan itu alasan cadangan tetap dibutuhkan sebaik apa pun campurannya. Gelombang tinggi 2 meter ke atas sudah berbahaya bagi kapal kecil, termasuk kapal pengantar solar.

## Cara orang oseanografi tahu semua ini

Potensi energi tidak bisa ditebak dengan berdiri di pantai. TRITON menyebut tiga sumber data yang saling mengecek:

| Sumber data | Kuatnya | Lemahnya |
|---|---|---|
| Alat di laut (buoy, ADCP, stasiun cuaca) | paling akurat | satu titik, mahal |
| Satelit (altimetri, scatterometer) | cakupan luas | jarang lewat titik yang sama |
| Model numerik (WAVEWATCH III, SWAN) | data panjang dan rapat | harus divalidasi dulu |

Model regional yang dipakai punya jarak antartitik sekitar 14 km, terlalu kasar untuk teluk dan tanjung tempat alat akan dipasang. Untuk lokasi nyata kamu perlu pengukuran setempat dan model pantai.

Rumus praktis daya gelombang di air dalam adalah P ≈ 0,49 × Hs² × Te (kW per meter), dengan Hs tinggi gelombang signifikan dalam meter dan Te periode dalam detik. Ombak 2 meter berperiode 12 detik membawa sekitar 24 kW per meter.

## Yang membuatnya belum menyala

Uji coba konverter jenis kolom air berosilasi oleh BPPT di selatan Yogyakarta pada 2007 terkendala operasional, dan komponennya banyak diimpor. Ada juga soal yang jarang masuk proposal: kapan kamu bisa merawatnya? Di pantai terbuka, laut cukup tenang (Hs di bawah 1,5 m) hanya sekitar 20 sampai 40 persen waktu [2]. Di balik pulau angkanya 90 sampai 100 persen.

## Latihan: Giant Sea Wall Pantura

TRITON membawa satu soal. Tanggul 575 km, 15 persen panjangnya dipasangi konverter gelombang, fluks rata-rata 6 kW/m (Hs 1,1 m, periode 5,5 detik), efisiensi sistem 30 persen, faktor kapasitas 25 persen. Cukupkah untuk kebutuhan 100 MW?

Hitungan sesuai soal: panjang efektif 86,25 km, daya gelombang teoretis 517,5 MW, kapasitas terpasang 155 MW, daya rata-rata 38,8 MW, atau sekitar 39 persen kebutuhan.

Sekarang curigai soalnya. Pertama, kalau 6 kW/m sudah rata-rata tahunan, mengalikan lagi dengan faktor kapasitas bisa berarti memotong dua kali. Kedua, masukkan Hs 1,1 dan periode 5,5 ke rumus di atas, dan hasilnya sekitar 3,3 kW/m, bukan 6. Periode 5,5 detik belum tentu periode energi Te, tetapi selisih sebesar itu harus dijelaskan sebelum angka 39 persen dipakai untuk apa pun. Kalau 3,3 kW/m yang benar, kontribusinya tinggal sekitar separuh.

## Bahan diskusi

- Gabungan sumber apa yang paling cocok untuk Pulau Lentera, dan siapa yang menjaga listrik saat badai?
- Kalau jendela perawatan hanya beberapa bulan, desain apa yang kamu ubah?
- Nelayan dan jalur kapal memakai laut yang sama. Siapa yang perlu diajak bicara sebelum memasang apa pun?

## Sumber

1. [Rizal & Ningsih (2022). Description and variation of ocean wave energy in Indonesian seas and adjacent waters. Ocean Engineering 251](https://tethys-engineering.pnnl.gov/publications/description-variation-ocean-wave-energy-indonesian-seas-adjacent-waters)
2. Rizal & Ningsih (2020). Ocean wave energy potential along the west coast of the Sumatra island, Indonesia. Journal of Ocean Engineering and Marine Energy 6, 137–154.
3. Ningsih (2022). Karakteristik Gelombang Laut di Perairan Indonesia. Orasi Ilmiah, Forum Guru Besar ITB.

Angka dan tabel berasal dari materi HMO "TRITON" ITB di Sandbox 12 Desember 2026, yang mengutip sumber di atas. Hitungan ulang soal latihan dan catatan atas datanya dari GSIC.
