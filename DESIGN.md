# DESIGN.md: Arahan Desain StudionWeb

Dibaca bersama `AGENTS.md` dan `PLAN.md`. Berlaku untuk Batch 3 (landing page) dan sebagai panduan singkat untuk halaman admin.

## 1. Prinsip

- Referensi desain adalah situs produk pencatatan order untuk UMKM. Yang dipinjam hanya **urutan section, pola visual, dan gaya microcopy**. Dilarang menyalin teks, gambar, logo, nama, atau branding dari situs itu atau situs lain. Agen tidak perlu membuka situs referensi.
- Pengunjung adalah pemilik usaha (florist, katering rumahan, toko kue) yang sebagian besar datang dari iklan di HP. Karena itu: **mobile first, ringan, CTA jelas**.
- Satu tujuan utama halaman: pengunjung menekan tombol WhatsApp (`cta_whatsapp_click`).
- Layout tetap. Semua teks, harga, dan benefit dibaca dari `site_content` (lihat `AGENTS.md`). Selama konten final belum ada, pakai placeholder yang jelas, jangan mengarang klaim.
- **Tidak boleh ada angka, testimoni, logo klien, atau klaim palsu.** Section bukti sosial hanya tampil kalau datanya nyata dan diaktifkan lewat `site_content`.

## 2. Pola yang dipinjam

| Pola | Penerapan di StudionWeb |
|---|---|
| Navbar menempel di atas dengan tautan anchor dan satu tombol aksi | Anchor: Demo, Paket, Cara Kerja, FAQ. Tombol: "Chat WhatsApp" |
| Hero berlapis: label kecil untuk audiens, judul berisi manfaat, subjudul spesifik, dua CTA (utama dan sekunder), kalimat penenang di bawah CTA | Label niche, judul manfaat, CTA utama WhatsApp, CTA sekunder "Lihat demo", kalimat penenang dari `site_content` |
| Visual utama berupa mockup layar HP berisi data contoh yang realistis, bukan foto stok | Mockup Link-in-Bio dan katalog per niche, dibuat dengan HTML dan Tailwind |
| Perjalanan bernomor (01, 02, 03) dengan kartu kecil dan mini UI di tiap tahap | Dipakai untuk menjelaskan alur pesanan: pembeli memilih produk, mengisi keranjang, lalu pesanan rapi masuk ke WhatsApp pemilik |
| Langkah singkat "Cuma 3 langkah untuk mulai" | Section Cara Kerja, tiga langkah, teks dari `site_content` |
| Paket harga dengan lencana "Populer", daftar fitur, dan grid "Sudah termasuk di semua paket" | Tiga kartu paket, Business ditonjolkan sebagai pilihan utama (lencana, ukuran sedikit lebih besar), Professional sebagai pembanding |
| Strip bukti sosial (angka dan logo berjalan) | Opsional dan hanya dengan data nyata |
| CTA penutup yang mengulang ajakan, lalu footer ringkas | Sama |
| Microcopy: kalimat pendek, sapaan "kamu", manfaat konkret, kata kerja di awal ("Catat", "Buka", "Cetak") | Nada mengikuti teks di `site_content` |

## 3. Urutan section landing page

1. **Navbar**
2. **Hero** + banner promo dan sisa kuota (data dari `site_content`, bukan hitungan palsu)
3. **Demo per niche**: tab Florist / Katering / Toko Kue, tiap tab menampilkan mockup HP dan tombol "Lihat demo" (`demo_click`)
4. **Alur pesanan ke WhatsApp**: tiga tahap bernomor dengan mini UI
5. **Cara kerja**: tiga langkah. Jangan menulis durasi pengerjaan kecuali ada di `site_content`
6. **Paket**: tiga kartu, tabel perbandingan, grid "Sudah termasuk di semua paket". Di layar kecil, tabel perbandingan menjadi kartu bertumpuk atau accordion, jangan scroll horizontal
7. **Bukti sosial** (opsional, hanya jika ada data nyata)
8. **FAQ** (accordion memakai `<details>`)
9. **CTA penutup** dan footer

Jangan menambah atau menghapus section tanpa bertanya.

## 4. Gaya visual

### Warna (signature StudionWeb: biru, kuning, slate, putih)

Definisikan sebagai token (CSS variables atau theme Tailwind) di satu tempat, `src/styles/global.css`, supaya bisa diganti tanpa menyentuh komponen. Nilai hex di bawah mengikuti palet Tailwind dan boleh diganti kalau signature punya kode warna sendiri.

| Token | Tailwind | Hex | Peran |
|---|---|---|---|
| `brand` | blue-600 | `#2563EB` | Warna merek, tautan, elemen interaktif non-CTA |
| `brand-dark` | blue-700 | `#1D4ED8` | Hover dan state aktif biru |
| `brand-soft` | blue-50 | `#EFF6FF` | Latar lembut untuk blok penekanan |
| `accent` | yellow-400 | `#FACC15` | CTA utama, lencana, highlight |
| `accent-dark` | yellow-500 | `#EAB308` | Hover CTA kuning |
| `ink` | slate-900 | `#0F172A` | Judul dan teks kuat |
| `body` | slate-600 | `#475569` | Teks isi |
| `line` | slate-200 | `#E2E8F0` | Garis dan border |
| `surface` | slate-50 | `#F8FAFC` | Latar section selang-seling |
| `paper` | white | `#FFFFFF` | Latar utama |

Aturan pemakaian:
- **CTA utama (WhatsApp)**: latar kuning, teks `ink` tebal, sudut sangat membulat. Tombol sekunder: outline biru atau latar putih dengan border `line`.
- **Kuning dipakai hemat**: hanya untuk CTA utama, lencana, dan highlight, supaya CTA menonjol. **Jangan pernah memakai kuning sebagai warna teks di atas putih** (kontras kurang).
- Judul memakai `ink`. Kata kunci di judul boleh diberi warna `brand`.
- Section berselang-seling putih dan `surface`. Blok penekanan (banner promo, CTA penutup) boleh memakai latar `brand` dengan teks putih, atau `ink` dengan teks putih.
- Harga coret memakai warna abu-abu (slate-400) dengan garis coret. Harga promo besar dengan `ink` atau `brand`.
- Tema terang saja, tidak perlu mode gelap.

### Font

- **Momo Trust Display**: judul (h1 sampai h3), angka harga, lencana, logo wordmark, dan teks yang perlu dipertegas. Bobot yang tersedia di paket Fontsource: 400.
- **Poppins**: paragraf, navigasi, tombol, tabel, form. Bobot yang dipakai: 400, 500, 600.
- Halaman admin memakai Poppins saja.
- Cadangan (fallback): `system-ui, sans-serif`.
- Pasang lewat paket **Fontsource** (self-host), hanya subset latin dan hanya bobot yang dipakai. Jangan memuat font dari CDN pihak ketiga. Preload font judul di hero kalau memungkinkan.
- Ukuran dasar teks 16px. Judul hero di mobile sekitar 32 sampai 36px, naik di layar lebar dengan `clamp()`.

### Bentuk (arah umum, bukan dari referensi)

Sudut membulat besar (kartu `rounded-2xl`, tombol `rounded-full`), banyak ruang kosong, kartu dengan bayangan tipis, satu warna aksen yang konsisten.

## 5. Aturan teknis desain

- Mobile first. Tes di lebar 360px, lalu naik ke tablet dan desktop.
- Mockup HP dibuat dengan HTML dan Tailwind. Data contoh di dalamnya berasal dari `src/config/`, bukan hardcode di komponen.
- Gambar lewat `astro:assets` (format webp atau avif), `loading="lazy"` kecuali gambar hero.
- Animasi seminimal mungkin, wajib menghormati `prefers-reduced-motion`.
- JavaScript hanya untuk script tracking dan interaksi kecil (tab demo, accordion). Tidak ada library animasi atau slider.
- Aksesibilitas: kontras teks cukup, area tap minimal 44px, fokus keyboard terlihat, semua gambar punya `alt`.
- Tombol WhatsApp memakai link `wa.me` dengan teks awal dari `site_content`. Semua CTA, paket, dan demo diberi `data-track` sesuai `PLAN.md` bagian 6.
- Usulan tambahan: bar CTA WhatsApp tetap di bawah layar pada tampilan mobile.
- Target awal: skor Lighthouse mobile minimal 90 untuk performa.

## 6. Yang tidak boleh dilakukan

- Menyalin teks, gambar, logo, atau nama dari situs referensi.
- Mengarang angka, testimoni, nama klien, atau garansi yang tidak ada di `site_content`.
- Menampilkan fitur yang tidak ada di paket (misalnya payment gateway atau integrasi otomatis).
- Menaruh teks konten langsung di komponen.
- Memakai warna di luar token atau font selain Momo Trust Display dan Poppins.
- Mengerjakan halaman admin dengan gaya dekoratif yang berat.

## 7. Halaman admin (singkat)

Tema terang dengan token warna yang sama (biru untuk aksi utama, slate untuk teks, kuning hanya untuk lencana atau penanda penting). Font Poppins saja. Bagian atas berisi kartu ringkasan (event hari ini, klien aktif, tagihan belum lunas). Tabel harus nyaman di HP, form sederhana, dan aksi hapus selalu minta konfirmasi. Tidak perlu dekorasi.