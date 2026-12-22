---
slug: sandbox-pulau-kecil-energi-terbarukan
title: "Pulau Kecil, Energi Terbarukan: Mulai dari Pertanyaan yang Tepat"
excerpt: "Apa yang bisa dan tidak bisa dijanjikan panel surya di pulau yang bergantung pada diesel, dan ide riset yang lahir dari sana."
tags: [Sandbox, Energi, Riset]
series: Sandbox
seriesOrder: 1
cover: /blog/gsic/cover-pulau.svg
---

Banyak pulau kecil di Indonesia punya sistem listrik sendiri yang tidak tersambung ke jaringan besar, dan mengandalkan genset diesel. Bahan bakar harus dikirim lewat laut, jadi biayanya tinggi dan pasokannya rentan [1]. Di saat yang sama, mataharinya melimpah. Kenapa belum semuanya diganti?

## Bentuk solusi yang sering diteliti

![Diagram sistem hibrida surya, baterai, dan diesel](/blog/gsic/pulau-hibrida.svg "Diesel tidak selalu dibuang. Sering kali ia menjadi cadangan.")

Sistem **hibrida** menggabungkan panel surya, baterai, dan diesel. Surya mengisi beban siang hari, baterai menyimpan kelebihan, diesel menutup kekurangan.

## Hasilnya tergantung rancangan

- **Pulau Legundi, Lampung.** Simulasi 170,2 kWp surya dan baterai 1.036 kWh di samping tiga unit diesel: porsi energi terbarukan 79,9% dan konsumsi bahan bakar turun 79,3% [2].
- **Lombok.** Menambah 1 MWp surya dan 1 MWh baterai ke pembangkit diesel 6 MW menurunkan konsumsi bahan bakar spesifik 4,70% [3]. Sistem tambahannya jauh lebih kecil dibanding pembangkitnya.

![Perbandingan penurunan bahan bakar di dua studi](/blog/gsic/solar-pulau.svg "Dua metrik ini tidak persis sama. Gunakan sebagai gambaran, bukan peringkat.")

## "100% terbarukan" belum tentu termurah

Untuk Pulau Sebira di Kepulauan Seribu, konfigurasi optimal menurunkan biaya listrik rata-rata (LCOE) 20% menjadi Rp 4.879/kWh. Skenario 100% terbarukan secara teknis mungkin, tetapi LCOE-nya Rp 10.938/kWh [4].

![Biaya listrik dua skenario di Pulau Sebira](/blog/gsic/sebira-lcoe.svg "Lompatan biaya terutama untuk menutup jam-jam tanpa matahari.")

Di Pulau Enggano, studi lain mendapati biaya dua rancangan terbarukan (USD 306 dan 382/MWh) masih di atas biaya diesel yang dipakai sebagai pembanding (USD 246/MWh), dengan biaya modal sebagai faktor paling berpengaruh [5].

Semua angka di atas adalah **hasil simulasi**, bukan pengukuran sistem yang sudah beroperasi penuh dengan rancangan itu. Studi Sebira juga terbit di jurnal pendidikan dasar, di luar bidang energi, jadi perlakukan angkanya dengan lebih hati-hati.

## Konteks nasional

Rencana Usaha Penyediaan Tenaga Listrik (RUPTL) PLN 2025-2034 merencanakan tambahan 69,5 GW [6], termasuk 42,6 GW energi baru terbarukan dan 10,3 GW penyimpanan [7].

![Komposisi tambahan kapasitas RUPTL 2025-2034](/blog/gsic/ruptl.svg "Kategori terbarukan pada rincian IESR mencakup 0,5 GW nuklir.")

IESR menilai target ini lebih rendah daripada komitmen JETP (56 GW pada 2030) dan menyoroti realisasi yang lambat: 1,6 GW dari rencana 10 GW di RUPTL sebelumnya sampai pertengahan 2025 [7]. FAQ KESDM juga mencatat masih ada 5.758 desa yang belum mendapat layanan listrik [6].

## Empat sudut pandang, empat pertanyaan riset

- **Laut dan cuaca:** seberapa besar variasi sumber energi sepanjang musim di lokasi pilihanmu?
- **Kebumian:** apa risiko lokasi dan lahan untuk peralatan?
- **Fisika:** berapa rugi konversi dan bagaimana suhu memengaruhi panel serta baterai?
- **Elektro:** bagaimana mengatur daya supaya diesel jarang menyala tanpa mengorbankan keandalan?

Pilih **satu** pulau dan **satu** pertanyaan. Lalu pakai [fishbone dan 5 Whys](/blog/pkm-bootcamp-ep1-dari-keresahan-ke-masalah-riset) sebelum memilih solusi.

## Sumber

1. [Mosa dkk. (2026). PV-BESS-Diesel untuk Ndoriwoy, Ende. E3S Web of Conferences](https://consensus.app/papers/details/w:c0b247c0-b27f-4f55-a812-764dc780e2ae/?utm_source=claude_desktop)
2. [Azman dkk. (2024). Legundi Island. MethodsX](https://consensus.app/papers/details/w:67b67227-75e5-4398-95eb-7b3df48331fe/?utm_source=claude_desktop)
3. [Prabowo dkk. (2026). Hybrid Diesel-Solar di Lombok](https://consensus.app/papers/details/w:7850ad1d-a6e5-42f8-ba98-c13bd5623aa2/?utm_source=claude_desktop)
4. [Adi dkk. (2026). Optimasi sistem hibrida Pulau Sebira](https://consensus.app/papers/details/w:15b890d5-2d2d-4998-a4ea-933f6333ca7e/?utm_source=claude_desktop)
5. [Rufinaldo dkk. (2025). Wave dan floating PV, Enggano](https://consensus.app/papers/details/w:fd130358-8012-4898-a9fe-5ef4289754ad/?utm_source=claude_desktop)
6. [KESDM. FAQ RUPTL PLN 2025-2034](https://gatrik.esdm.go.id/gatrik/gatrik-api//storage/migrasi/download_index/files/daa0b-faq-ruptl-pln-2025-2034.pdf)
7. [IESR (27 Mei 2025). Strategi capai target energi terbarukan di RUPTL 2025-2034](https://iesr.or.id/pemerintah-perlu-pastikan-strategi-capai-target-energi-terbarukan-di-ruptl-2025-2034/)
