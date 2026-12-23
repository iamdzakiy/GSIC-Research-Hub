---
slug: sandbox-pulau-kecil-energi-terbarukan
title: "Mataharinya Gratis, Kenapa Pulau Kecil Masih Pakai Diesel?"
excerpt: "Empat pulau, lima studi, dan satu pertanyaan yang jawabannya lebih rumit daripada memasang panel surya. Bekal untuk Sandbox dan ide riset energi."
tags: [Sandbox, Energi, Riset]
series: Sandbox
seriesOrder: 1
cover: /blog/gsic/cover-pulau.svg
---

Di banyak pulau kecil Indonesia, lampu menyala karena ada kapal yang datang. Kapal itu membawa solar untuk genset, sebab pulaunya tidak tersambung ke jaringan listrik besar. Kalau ombak tinggi dan kapal terlambat, listrik ikut terlambat. Ongkos kirimnya mahal, pasokannya rapuh [1], sementara matahari bersinar hampir sepanjang tahun di atas atap yang sama.

Pertanyaan yang wajar: kenapa tidak diganti saja? Beberapa tim peneliti sudah menghitungnya untuk pulau yang nyata, dan jawabannya berbeda-beda.

## Legundi dan Lombok, dua hasil yang jauh

Rancangan yang paling sering diteliti adalah sistem hibrida. Panel surya melayani siang hari, baterai menyimpan kelebihannya, dan genset diesel tetap ada untuk malam panjang atau cuaca mendung.

![Diagram sistem hibrida surya, baterai, dan diesel](/blog/gsic/pulau-hibrida.svg "Dalam banyak rancangan, diesel tetap tinggal sebagai cadangan.")

Untuk Pulau Legundi di Lampung, simulasi dengan 170,2 kWp panel surya dan baterai 1.036 kWh di samping tiga genset memberi hasil yang menggiurkan. Hampir 80 persen listriknya datang dari energi terbarukan, dan konsumsi bahan bakar turun 79,3 persen [2].

Di Lombok, tim lain menghitung penambahan 1 MWp surya dan 1 MWh baterai pada pembangkit diesel 6 MW. Konsumsi bahan bakar spesifiknya turun 4,70 persen [3].

![Perbandingan penurunan bahan bakar di dua studi](/blog/gsic/solar-pulau.svg "Dua metrik ini tidak persis sama, jadi jangan dibaca sebagai peringkat.")

Teknologinya mirip. Yang berbeda adalah porsinya. Panel di Legundi dirancang untuk mengambil alih sebagian besar beban, sedangkan panel di Lombok kecil dibanding pembangkit yang dibantunya. Dari dua studi ini saja sudah kelihatan bahwa "pasang panel surya" belum menjawab apa-apa sebelum ada angka seberapa besar.

## Harga jam-jam gelap

Lalu bagaimana kalau dieselnya dibuang sama sekali? Untuk Pulau Sebira di ujung utara Kepulauan Seribu, konfigurasi termurah menurunkan biaya listrik rata-rata sekitar 20 persen, menjadi Rp4.879 per kWh. Skenario seratus persen terbarukan secara teknis bisa, dengan biaya Rp10.938 per kWh [4].

![Biaya listrik dua skenario di Pulau Sebira](/blog/gsic/sebira-lcoe.svg "Baterai dan panel tambahan untuk menutup hari-hari terburuk membuat biayanya melonjak.")

Lonjakan itu datang dari beberapa hari terburuk dalam setahun. Sistem tanpa diesel harus punya baterai dan panel cukup untuk melewati deretan hari mendung, dan sebagian besar waktu kapasitas sebesar itu menganggur.

Di Pulau Enggano, dua rancangan terbarukan lain, termasuk panel terapung dan energi gelombang, menghasilkan listrik seharga USD 306 dan 382 per MWh. Biaya diesel yang jadi pembandingnya USD 246 per MWh. Faktor yang paling memengaruhi hasilnya adalah biaya modal di awal [5]. Matahari dan ombak memang gratis, dan alat untuk menangkapnya harus dibeli sekarang.

Satu hal yang perlu kamu tahu sebelum mengutip angka-angka ini di proposal: semuanya hasil simulasi. Tidak ada yang mengukur sistem yang sudah bertahun-tahun beroperasi dengan rancangan tersebut. Studi Sebira juga terbit di jurnal pendidikan dasar, tempat yang janggal untuk studi kelistrikan, jadi angkanya sebaiknya dicek dengan sumber lain dulu.

## Rencana di atas kertas

Pemerintah punya rencana besar. RUPTL PLN 2025-2034 memuat tambahan kapasitas 69,5 GW [6], dan 42,6 GW di antaranya energi baru terbarukan, ditambah 10,3 GW penyimpanan [7].

![Komposisi tambahan kapasitas RUPTL 2025-2034](/blog/gsic/ruptl.svg "Kategori terbarukan pada rincian IESR mencakup 0,5 GW nuklir.")

Catatan pelaksanaannya kurang meyakinkan. IESR mencatat hanya 1,6 GW yang terwujud dari rencana 10 GW di RUPTL sebelumnya, sampai pertengahan 2025 [7]. Kementerian ESDM sendiri menyebut masih ada 5.758 desa yang belum mendapat layanan listrik [6]. Pulau-pulau dengan genset tadi termasuk yang beruntung.

## Kalau kamu mau menelitinya

Godaan terbesar anak teknik, dan ini berlaku juga untuk kami, adalah langsung merancang sistemnya. Padahal di setiap studi tadi keputusan pentingnya ada di pertanyaan yang lebih kecil. Berapa hari berturut-turut mendung terpanjang di lokasi itu? Kapan persisnya warga memakai listrik paling banyak, dan apakah kulkas ikan bisa digeser ke siang hari? Berapa cepat baterai menua di udara asin bersuhu 33 derajat? Siapa yang memperbaiki inverter kalau teknisi terdekat harus naik kapal enam jam?

Pertanyaan terakhir tidak akan muncul dari simulasi. Ia muncul dari menelepon operator genset di pulau itu.

Pilih satu pulau dan satu pertanyaan, lalu telusuri akarnya dengan [fishbone dan 5 Whys](/blog/pkm-bootcamp-ep1-dari-keresahan-ke-masalah-riset) sebelum memilih alat.

## Sumber

1. [Mosa dkk. (2026). PV-BESS-Diesel untuk Ndoriwoy, Ende. E3S Web of Conferences](https://consensus.app/papers/details/w:c0b247c0-b27f-4f55-a812-764dc780e2ae/?utm_source=claude_desktop)
2. [Azman dkk. (2024). Legundi Island. MethodsX](https://consensus.app/papers/details/w:67b67227-75e5-4398-95eb-7b3df48331fe/?utm_source=claude_desktop)
3. [Prabowo dkk. (2026). Hybrid Diesel-Solar di Lombok](https://consensus.app/papers/details/w:7850ad1d-a6e5-42f8-ba98-c13bd5623aa2/?utm_source=claude_desktop)
4. [Adi dkk. (2026). Optimasi sistem hibrida Pulau Sebira](https://consensus.app/papers/details/w:15b890d5-2d2d-4998-a4ea-933f6333ca7e/?utm_source=claude_desktop)
5. [Rufinaldo dkk. (2025). Wave dan floating PV, Enggano](https://consensus.app/papers/details/w:fd130358-8012-4898-a9fe-5ef4289754ad/?utm_source=claude_desktop)
6. [KESDM. FAQ RUPTL PLN 2025-2034](https://gatrik.esdm.go.id/gatrik/gatrik-api//storage/migrasi/download_index/files/daa0b-faq-ruptl-pln-2025-2034.pdf)
7. [IESR (27 Mei 2025). Strategi capai target energi terbarukan di RUPTL 2025-2034](https://iesr.or.id/pemerintah-perlu-pastikan-strategi-capai-target-energi-terbarukan-di-ruptl-2025-2034/)
