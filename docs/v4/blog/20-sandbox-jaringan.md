---
slug: sandbox-satu-jaringan
title: "Satu Jaringan untuk Seribu Rumah, dan Kenapa Itu Belum Cukup"
excerpt: "Microgrid, kurva bebek, inersia, lalu pengakuan yang tidak enak: banyak pulau masih jalan dengan diesel karena hitungan uang."
tags: [Sandbox, Energi, Riset]
series: Sandbox Energi
seriesOrder: 5
cover: /blog/gsic/cover-sb-jaringan.svg
byline: "GSIC Research, dari materi HME ITB"
checkedAt: 2026-12-23
---

Yusuf Aji Nugraha dan Kenzie Nauval dari HME ITB merancang Pulau Lentera sebagai sebuah microgrid: jaringan kecil yang bisa berjalan sendiri. Sekitar 2.500 rumah, sekolah, puskesmas, pasar, pelabuhan, dan cold storage ikan. Sesudah gambarnya rapi, mereka mencapnya "sweet talk". Bagian sesudah cap itu yang paling layak dibaca.

## Gambar idealnya

![Aliran daya dari sumber ke rumah lewat bus 20 kV dan trafo](/blog/gsic/microgrid-aliran.svg "Tegangan dinaikkan untuk menempuh jarak, diturunkan lagi di dekat pemakai.")

PLTS atap, PLTS darat, turbin angin, dan baterai disambung ke jaringan 20 kV, lalu trafo di tiang menurunkannya ke 0,4 kV. Tegangan tinggi berarti arus kecil, dan rugi panas di kabel ikut kecil. Tetap ada yang hilang: susut jaringan PLN secara nasional 8,55 persen pada 2024.

## Kurva bebek

![Kurva beban, produksi surya, dan beban bersih selama 24 jam](/blog/gsic/kurva-bebek.svg "Kurva ilustrasi. Bentuk bebek muncul dari selisih beban dan surya.")

Siang hari surya melebihi kebutuhan. Sore hari surya hilang tepat saat orang pulang, memasak, dan menyalakan lampu. Ada tiga cara mengatur sisi pemakaian:

- **Memangkas puncak:** baterai dilepas saat beban melewati batas.
- **Menggeser beban:** cuci, setrika, dan pompa air pindah ke siang.
- **Mengisi lembah:** surplus siang dipakai untuk es balok nelayan, irigasi, atau mengisi motor listrik.

## Inersia

Genset punya rotor berat yang terus berputar, sehingga frekuensi tidak langsung jatuh saat ada gangguan. Panel dan baterai tidak punya itu. Inverter grid-forming membentuk tegangan dan frekuensi sendiri dan bisa meniru perilaku tersebut lewat kendali. Ini masih bidang riset yang aktif, dengan urusan proteksi dan pemulihan gangguan yang belum selesai [1].

## Lalu uangnya

Menurut angka yang dibawa HME:

| Hal | Angka |
|---|---|
| Biaya pokok pembangkitan Jawa-Bali (penetapan 2017) | Rp911 per kWh |
| Biaya pokok di sistem pulau kecil (penetapan 2017) | sampai Rp2.677 per kWh |
| Tarif pelanggan 450 VA | Rp415 per kWh |
| BBM untuk PLTD daerah terpencil (2022) | 2,7 juta kiloliter, sekitar Rp16 triliun |
| Penjualan listrik Jawa, Madura, Bali vs Sulawesi sampai Papua (2022) | 194,42 vs 20,34 TWh |

Tarifnya sama di seluruh Indonesia, ongkosnya tidak. Selisihnya ditutup subsidi, dan investor lebih tertarik ke jaringan yang pasarnya sudah besar. Sejak Permen ESDM 2/2024, kelebihan listrik PLTS atap juga tidak lagi mengurangi tagihan, jadi ide warga sebagai "prosumer" kehilangan salah satu insentifnya.

Angka biaya dan tarif berasal dari tahun yang berbeda. Pakai sebagai gambaran besarnya, bukan untuk menghitung subsidi tahun ini.

## Sudah pernah dicoba

Sumba dicanangkan sebagai pulau ikonik energi terbarukan. Studi Wibisono dkk. mencatat rasio elektrifikasinya naik dari 24,5 persen (2010) ke 50,9 persen (2018), tetapi pada pemantauan 2018 hanya 44 persen sistem surya komunal Prai Witu yang berfungsi, dan kepercayaan warga pada energi terbarukan ikut turun karena diesel terpusat terasa lebih andal [2]. Gambar jaringan yang benar belum menjawab siapa yang merawatnya.

## Bahan diskusi

HME menutup dengan lingkaran ini: haruskah pulau sejahtera dulu agar jaringannya kuat, atau jaringan diperkuat dulu agar pulaunya sejahtera?

- Beban produktif apa yang bisa membuat listrik Lentera menghasilkan uang?
- Maukah kamu mencuci siang hari kalau listrik murahnya hanya ada siang? Kalau tidak, apa yang bikin warga mau?
- Siapa yang menanggung selisih biaya, dan sampai kapan?

## Sumber

1. [Lin dkk. (2020). Research Roadmap on Grid-Forming Inverters. NREL](https://research-hub.nrel.gov/en/publications/research-roadmap-on-grid-forming-inverters/)
2. [Wibisono dkk. (2024). The ideational impacts of Indonesia's renewable energy project failures. Energy for Sustainable Development 83](https://doi.org/10.1016/j.esd.2024.101587)
3. Kepmen ESDM 1772 K/20/MEM/2018 tentang biaya pokok penyediaan pembangkitan PLN tahun 2017.
4. Permen ESDM 2/2024 tentang PLTS atap.
5. Fortune IDN (23 Maret 2022). PLN habiskan Rp16 triliun untuk BBM listrik di wilayah terpencil.
6. CNBC Indonesia (8 Februari 2023). Penjualan listrik PLN 2022.

Rancangan microgrid dan angka ekonomi berasal dari materi HME ITB di Sandbox 12 Desember 2026. Contoh Sumba ditambahkan GSIC.
