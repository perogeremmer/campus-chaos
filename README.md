# Campus Chaos · Arcade Lab

Sepuluh minigame kehidupan kampus, satu keyboard, sampai tiga pemain. Adu refleks dari kelas pagi sampai sidang skripsi. Sudah tembus target? Terus kejar poin sampai peluit berbunyi.

**[Unduh Campus-Chaos.html](https://github.com/perogeremmer/campus-chaos/raw/refs/heads/main/Campus-Chaos.html)** lalu buka di Chrome desktop. Semua gambar, font, dan suara sudah ada di file itu. Kamu bisa main offline tanpa instalasi.

![Undian, judul, tutorial, pertandingan tiga pemain, dan hasil ronde Campus Chaos](docs/arcade.jpg)

## Mulai main

Pilih **Mabar** untuk dua atau tiga orang di satu keyboard. Pilih **Latihan** untuk mencoba satu minigame. Kamu juga bisa bermain sendiri dan mengejar skor terbaik.

| Pemain | Kiri 🔴 | Tengah 🟡 | Kanan 🔵 |
| --- | --- | --- | --- |
| P1 | A | S | D |
| P2 | J | K | L |
| P3 | ← | ↓ | → |

Tekan **Spasi** untuk melewati undian dan demo, atau **Esc** untuk menjeda permainan.

## Jalannya pertandingan

- Tantangan diundi tanpa pengulangan setiap pertandingan. Ronde terakhir langsung menampilkan satu judul yang tersisa. Latihan langsung menuju judul pilihanmu.
- Saat ATTENTION! selesai, contoh otomatis memperlihatkan tombol dan aksi. Hitung mundur 3, 2, 1 menandai pergantian dari contoh ke giliranmu.
- Di Jangan Tidur!, ikuti tombol paling kiri di antrean. Selang-seling kiri dan kanan. Saat alarm muncul, tekan tengah. Minimal 30 ketukan benar dalam 7 detik, atau 36 dalam Kelas Kilat. Ketukan benar di atas target bernilai 20 poin. Salah tekan memotong 40 poin dan mengunci masukan selama 0,24 detik.
- Di Dosen Menoleh, tahan satu tombol saat AMAN. Lepas semua tombol saat AWAS. Ikon centang DISIMPAN artinya tidak ada tombol yang masih ditekan. Waktu toleransi setelah dosen menghadap pemain 0,1 detik. Jika ketahuan, progres turun hingga 23 poin persentase sekali dalam satu periode pengawasan.
- Saat waktu habis terdengar dua peluit. Jika semua pemain selesai lebih awal, ronde langsung masuk hasil. Di Mabar, pemenang ronde ditentukan oleh perolehan poin ronde itu. Skor total tertinggi menjadi juara pertandingan. Jika ada beberapa pemilik skor tertinggi, hasilnya seri.
- Skor versi eksperimen disimpan terpisah dan tidak dikirim ke OpenGame.

## Menjalankan dari kode sumber

Gunakan Node.js dan npm. Build ini diuji dengan Node.js 24.

```sh
git clone git@github.com:perogeremmer/campus-chaos.git
cd campus-chaos
npm ci
npm test
npm run build -- --standalone
```

Buka `Campus-Chaos.html` di direktori utama. Perintah build juga menghasilkan folder `dist/` untuk server web statis. Setelah mengubah kode, buat ulang HTML sebelum membagikannya.

## Pengujian di Chrome

Jalankan setelah build. Pasang Google Chrome lokal untuk pengujian Playwright.

| Perintah | Yang diuji |
| --- | --- |
| `node tests/lab.mjs` | Undian, demo, tombol, dan poin bonus |
| `node tests/phone.mjs` | Pelepasan tombol dan mouse di Dosen Menoleh |
| `node tests/match.mjs` | Sepuluh ronde dengan waktu dipercepat, peluit, dan juara |
| `node tests/speed.mjs 1920 1080 3 25 1` | Sampel FPS tiga pemain di 1080p selama 25 detik |

## Kode dan aset

- [Aturan dan skor](src/rules.js) menentukan tantangan yang sama untuk semua pemain.
- [Alur permainan](src/main.js), [demo](src/demo.js), dan [gambar Canvas 2D](src/draw.js) mengatur tampilan tiap ronde.
- [Audio](src/audio.js) memakai Web Audio untuk musik, peluit, dan efek. Lima klip suara Liam dibuat dengan ElevenLabs dan diputar secara lokal tanpa kunci API.
- Ilustrasi Campus Chaos dibuat dengan GPT Image. Lisensi font Bangers, Lilita One, dan Nunito disertakan di HTML dan `dist/credits.txt`.

Repo ini berisi edisi Arcade Lab untuk desktop. [Rilis OpenGame](https://opengame.io/g/89py7535sq) dikelola terpisah.
