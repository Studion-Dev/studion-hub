# PLAN.md: Sistem Manajemen Freelance StudionWeb

Dokumen ini adalah sumber kebenaran untuk apa yang dibangun, urutannya, dan kapan sebuah tahap dianggap selesai. Baca juga `AGENTS.md` (aturan kerja) dan `DESIGN.md` (arahan desain) sebelum mengerjakan apa pun.

## 1. Tujuan

Satu sistem pribadi (single user, bukan untuk klien) yang terdiri dari:

1. **Landing page publik** (portofolio dan penawaran StudionWeb) dengan event tracking.
2. **Dashboard admin privat** untuk:
   - memantau hasil tracking landing page,
   - mengubah konten landing page (harga, benefit, teks) tanpa mengubah layout,
   - mencatat klien, project, pembayaran (DP dan pelunasan), timeline aktivitas, jam kerja, dan invoice.

Semua berjalan di dalam satu website dan satu database. Tidak ada integrasi ke aplikasi luar (WhatsApp API, payment gateway, Meta CAPI, email otomatis).

## 2. Stack

- Astro (`output: 'server'`, adapter menyusul saat deploy), TypeScript
- Tailwind CSS
- Supabase (Postgres, Auth, RLS) dengan `@supabase/supabase-js` dan `@supabase/ssr`
- Zod untuk validasi
- Astro Actions untuk operasi tulis dari form admin
- Font self-host lewat paket Fontsource: Momo Trust Display (judul) dan Poppins (isi)
- pnpm sebagai package manager

Tidak dipakai dulu: library chart, library PDF, state management berat, framework UI tambahan (React, Vue, dll).

## 3. Keputusan yang sudah dikunci

- Hanya ada satu user admin. Pendaftaran publik dimatikan di Supabase.
- Semua nominal uang disimpan sebagai **integer rupiah**, bukan desimal.
- Semua waktu disimpan sebagai `timestamptz`.
- Konten landing page berasal dari tabel `site_content`, dengan fallback default di `src/config/`. Layout tidak boleh bergantung pada isi konten.
- Invoice di-export lewat halaman print-friendly (CSS `@media print`), bukan library PDF.
- Link WhatsApp di landing page hanyalah link `wa.me` biasa, bukan integrasi.
- Satu batch dikerjakan per sesi, dan harus lolos kriteria selesai sebelum lanjut.

## 4. Struktur folder

```
studionweb/
├─ public/
├─ scripts/
│  └─ track.js               # script tracking ringan untuk landing page
├─ src/
│  ├─ actions/               # index.ts + file per modul
│  ├─ components/
│  │  ├─ landing/
│  │  └─ admin/
│  ├─ config/                # default konten (fallback)
│  ├─ layouts/
│  │  ├─ BaseLayout.astro
│  │  └─ AdminLayout.astro
│  ├─ lib/                   # supabase.ts, auth.ts, track.ts, money.ts, format.ts
│  ├─ pages/
│  │  ├─ index.astro         # landing page
│  │  ├─ api/track.ts        # endpoint event tracking
│  │  └─ admin/
│  │     ├─ login.astro
│  │     ├─ index.astro      # ringkasan
│  │     ├─ tracking.astro
│  │     ├─ content.astro
│  │     ├─ clients/
│  │     ├─ projects/
│  │     └─ invoices/
│  ├─ styles/global.css
│  └─ middleware.ts          # proteksi semua route /admin
├─ supabase/
│  └─ migrations/            # SQL bernomor, contoh: 001_init.sql
├─ .env.example
├─ AGENTS.md
├─ DESIGN.md
├─ PLAN.md
└─ astro.config.mjs
```

## 5. Skema database

| Tabel | Kolom utama |
|---|---|
| `events` | id, name, path, referrer, utm_source, utm_medium, utm_campaign, meta (jsonb), created_at |
| `site_content` | key (unik), value (jsonb), updated_at |
| `clients` | id, nama, kontak, sumber, status, catatan, created_at |
| `projects` | id, client_id, nama, total_harga, status, deadline, created_at |
| `payments` | id, project_id, jenis (`dp` / `pelunasan` / `lainnya`), jumlah, tanggal, catatan |
| `activities` | id, client_id, project_id (opsional), tipe (`chat` / `meeting` / `milestone` / `catatan`), isi, waktu |
| `time_logs` | id, project_id, tanggal, durasi_menit, catatan |
| `invoices` | id, project_id, nomor (unik), tanggal, status (`unpaid` / `partial` / `paid`), items (jsonb), catatan |

Aturan RLS:
- `events`: publik hanya boleh INSERT (lewat endpoint). Tidak ada akses baca publik.
- `site_content`: publik boleh SELECT, hanya admin yang boleh INSERT/UPDATE.
- Tabel lainnya: hanya user yang login (admin) yang boleh akses penuh.

## 6. Spesifikasi event tracking

| Event | Kapan dikirim | Meta |
|---|---|---|
| `page_view` | Saat halaman dimuat | UTM dan referrer terbaca otomatis |
| `cta_whatsapp_click` | Klik tombol ke WhatsApp | `lokasi` (hero, paket, footer, dll) |
| `package_select` | Klik atau pilih paket | `paket` (starter / professional / business), `harga` |
| `demo_click` | Klik preview demo | `niche` (florist / katering / bakery) |

Aturan endpoint `POST /api/track`:
- Validasi payload dengan Zod, tolak event di luar daftar di atas.
- Batasi ukuran body dan terapkan rate limit sederhana per IP.
- Tidak menyimpan data pribadi pengunjung.
- Pengiriman memakai `navigator.sendBeacon` agar tidak memblokir klik.

## 7. Batch pengerjaan

Centang item di sini setiap selesai.

### Batch 1: Fondasi
- [x] Init Astro (TypeScript), Tailwind, adapter server, struktur folder di atas
- [x] Koneksi Supabase (`lib/supabase.ts`, client server dengan cookie)
- [x] Migrasi `001_init.sql`: tabel `events` dan `site_content` beserta RLS
- [x] `BaseLayout` dan `AdminLayout`
- [x] Halaman `/admin/login` (email dan password)
- [x] `middleware.ts` yang memblokir `/admin/*` tanpa session
- [x] `.env.example` dan `README` singkat cara menjalankan

**Selesai bila:** bisa login, masuk ke halaman admin kosong, dan akses `/admin` tanpa login diarahkan ke login.

### Batch 2: Event tracking
- [x] Endpoint `POST /api/track` sesuai spesifikasi di bagian 6
- [x] `scripts/track.js` untuk `page_view` dan klik berbasis atribut `data-track`
- [x] Halaman `/admin/tracking`: total per jenis event (hari ini, 7 hari, 30 hari), tabel event terbaru, ringkasan per UTM dan referrer
- [x] Halaman dummy untuk menguji pengiriman event

**Selesai bila:** klik di halaman dummy muncul di dashboard tracking dengan data yang benar.

### Batch 3: Landing page v1
- [x] Struktur section dan gaya mengikuti `DESIGN.md` (palet, font, dan token warna sudah ditentukan di sana)
- [x] Section: hero, tiga niche, demo, tabel perbandingan paket, benefit, FAQ, CTA, banner promo
- [x] Semua teks, harga, dan benefit dibaca dari `site_content` dengan fallback ke `src/config/`
- [x] Atribut `data-track` terpasang di semua CTA, paket, dan demo
- [x] Responsif (mobile first) dan meta SEO dasar

**Selesai bila:** landing page tampil lengkap dan semua event di bagian 6 tercatat.

### Batch 4: Content manager
- [x] Halaman `/admin/content` untuk harga, benefit per paket, dan slot promo (konten lain menyusul)
- [x] Validasi dengan Zod, simpan ke `site_content`
- [x] Perubahan tampil di landing page tanpa rebuild

**Selesai bila:** harga diubah di admin, landing page di-refresh, dan harga baru tampil.

### Batch 5: Klien
- [x] Migrasi tabel `clients`
- [x] List (cari dan filter status), detail, tambah, edit, hapus (dengan konfirmasi)

**Selesai bila:** klien bisa dicatat dan dicari.

### Batch 6: Project dan pembayaran
- [x] Migrasi `projects` dan `payments`
- [x] Project terhubung ke klien, dengan total harga, status, dan deadline
- [x] Catat DP dan pelunasan, sisa tagihan dihitung otomatis
- [x] Ringkasan di halaman klien: jumlah project, total nilai, total terbayar

**Selesai bila:** satu project bisa dicatat dari awal sampai lunas dengan angka sisa yang benar.

### Batch 7: Timeline
- [x] Migrasi `activities`
- [x] Tambah catatan (chat, meeting, milestone) per klien atau project
- [x] Tampilan timeline urut waktu di halaman klien dan project

**Selesai bila:** riwayat komunikasi dan progres satu project terbaca berurutan.

### Batch 8: Jam kerja
- [ ] Migrasi `time_logs`
- [ ] Input jam kerja per project dan total jam per project
- [ ] Rate efektif per jam (total harga dibagi total jam)

**Selesai bila:** total jam dan rate efektif tampil di halaman project.

### Batch 9: Invoice
- [x] Migrasi `invoices`
- [x] Nomor invoice otomatis (format `INV-YYYYMM-001`)
- [x] Buat invoice dari project (item, DP yang sudah dibayar, sisa)
- [x] Status invoice mengikuti pembayaran
- [x] Halaman invoice print-friendly, bisa disimpan sebagai PDF lewat browser

**Selesai bila:** invoice bisa dibuat, dicetak, dan statusnya sesuai pembayaran.

### Batch 10: Rapikan dan deploy
- [x] Review semua RLS dan semua route `/admin`
- [x] Ringkasan dashboard (`/admin`) menggabungkan tracking, klien aktif, tagihan belum lunas
- [ ] Backup database dan catatan restore (panduan di `docs/backup.md`, eksekusi oleh pemilik)
- [ ] Deploy (adapter sesuai hosting) dan custom domain

**Selesai bila:** sistem berjalan di domain sendiri dan semua route admin terbukti terlindungi.

## 8. Di luar cakupan (jangan dikerjakan kecuali diminta)

- Integrasi WhatsApp API atau auto-reply
- Payment gateway dan pembayaran online
- Meta CAPI
- Pengiriman email otomatis
- Multi-user dan role
- Portal untuk klien

## 9. Catatan sesi

- **2026-12-06** — Batch 1 diimplementasikan: Astro 7 + TypeScript strict, Tailwind 4 + token desain, adapter Node standalone, struktur folder, koneksi Supabase berbasis cookie, migrasi `001_init.sql` (sudah dijalankan pemilik; RLS terverifikasi), `BaseLayout`/`AdminLayout`, login/logout lewat Astro Actions, middleware proteksi `/admin`, dan `README`.
- Sign-up publik Supabase sudah dimatikan.
- Keputusan: `typescript` dipin ke 6.x karena `@astrojs/check`/Volar belum mendukung TypeScript 7. Environment Supabase memakai `astro:env` (`access: 'secret'`).
- Login manual dengan user admin asli **berhasil**. Kriteria "Selesai bila" Batch 1 terpenuhi; Batch 1 selesai.
- Batch 2 persiapan: `docs/tracking.md` dan migrasi `002_events_admin_read.sql` sudah dibuat. Migrasi menunggu dijalankan pemilik sebelum dashboard tracking bisa membaca `events`.
- **2026-12-06** — Batch 2 diimplementasikan: endpoint `POST /api/track` (validasi Zod per event, batas body 8 KB, rate limit 60/menit/IP, tanpa data pribadi), `scripts/track.js` + `TrackingScript.astro`, dashboard `/admin/tracking`, halaman uji `/admin/tracking/test`, dan helper format Asia/Jakarta. Migrasi `002` sudah dijalankan pemilik.
- Tes endpoint: event valid `204`, nama/meta invalid `400`, body 9 KB `413`, method salah `405`, rate limit `429`; `/admin/tracking` dan halaman uji tetap `302` ke login tanpa session.
- Verifikasi manual berhasil: klik di halaman uji muncul di dashboard, UTM tercatat, dan logout dari halaman tracking berfungsi. Kriteria "Selesai bila" Batch 2 terpenuhi; Batch 2 selesai.
- **2026-12-06** — Batch 3 landing page v1: seluruh section dari `DESIGN.md` (kecuali bukti sosial yang belum punya data nyata), mockup HP berbasis HTML, tab niche, tabel perbandingan responsif, FAQ `<details>`, banner promo, sticky CTA mobile, meta SEO/OG, dan `TrackingScript`. Konten dibaca dari `site_content` dengan fallback `src/config/landing.ts`; bentuk key didokumentasikan di `docs/content.md`. Semua CTA/paket/demo punya `data-track`.
- Catatan: default harga, produk contoh, dan nomor WhatsApp masih placeholder dan harus diganti sebelum publikasi. Saat menjalankan hasil build secara standalone, env harus disediakan (contoh lokal: `node --env-file=.env dist/server/entry.mjs`).
- **2026-12-06** — Revisi landing page mengikuti pola visual camemo dan konten portfolio: hero kartu besar + browser mockup + rail layanan, strip angka nyata (8 proyek/4 layanan/3 paket), 8 kartu proyek, 4 layanan, 4 tahap proses, 3 paket portfolio (Rp800rb/Rp1,2jt/Rp1,9jt), tentang, FAQ, dan kontak WhatsApp/Instagram/Facebook. Latar grid kotak besar dengan mask memudar, smooth scroll, dan mobile lebih minimal. Tab niche, alur pesanan, dan mockup HP dihapus. Palet dan font tetap `DESIGN.md`.
- Event `project_click` ditambahkan ke endpoint, dashboard, script, dan dokumentasi; migrasi `supabase/migrations/003_project_click.sql` disiapkan.
- Belum beres: migrasi `003` harus dijalankan pemilik sebelum klik proyek bisa tersimpan. Verifikasi visual manual di 360px/tablet/desktop (navbar muncul setelah scroll, grid diam, opening, footer) dan cek `page_view`, CTA, paket, serta proyek dari landing muncul di dashboard.
- **2026-12-06** — Revisi navbar, latar, footer, dan opening: navbar floating pill yang muncul setelah scroll melewati 50% tinggi hero dan hilang saat kembali ke atas; grid latar dibuat `fixed` agar diam saat scroll; footer mengikuti struktur portfolio (brand + status, nav, back-to-top, siluet wordmark besar, copyright/credit); opening overlay dengan huruf wordmark stagger, fade konten, dan slide-up, plus fallback reduced-motion/noscript. Field konten `footer.status` ditambahkan.
- Catatan: opening tampil setiap load dan mengunci scroll sekitar 2 detik; kalau terlalu lama, durasi bisa dipendekkan.
- **2026-12-06** — Revisi LP lanjutan sebelum Batch 4: font heading diganti Momo Trust Display; hero dibuat lebih compact dengan mockup tetap; Layanan, Proses, About, dan Kontak direstyle mengikuti folder `sample/` (bento layanan, proses zig-zag, about split, kontak + form tiket WhatsApp); social proof jadi band gelap dengan angka dan marquee nama proyek nyata; proyek tampil 4 lalu tombol “Lihat semua”; harga memakai section gelap kontras; FAQ dipertahankan. Setiap proyek punya halaman detail `/portofolio/[slug]` dengan `page_view`, `project_click` dari kartu, `demo_click` dari link demo dummy, dan CTA WhatsApp.
- Catatan: `sample/` dikecualikan dari `tsconfig` karena memakai `@lucide/astro`; ikon di komponen produksi dibuat inline tanpa dependency baru. Migrasi `003` masih perlu dijalankan pemilik sebelum `project_click` tersimpan. Batch 4 (content manager) menyusul.
- **2026-12-06** — Batch 4 (scope harga/benefit/kuota): `/admin/content` + Astro Action `content.updatePackages`. Bisa mengubah harga promo, harga normal, daftar benefit, daftar “Belum termasuk”, total kuota, kuota terisi, label urgensi, dan deadline promo. Kuota global dan tidak fix. Kartu Best value memakai glow kuning, bukan background kuning.
- **2026-12-06** — Tambahan urgency: ticker berjalan fixed di atas layar (promo, sisa kuota, deadline) dengan navbar digeser ke bawahnya; panel kuota di section Harga memakai angka besar + progress bersegmen + deadline; CTA WhatsApp navbar disembunyikan di bawah `lg` dan diganti tombol floating logo WhatsApp di kanan bawah.
- Default `normalPrice` saat ini sama dengan `price` untuk Professional/Premium, dan data `packages` yang sudah tersimpan memiliki kuota terisi 10/10. Isi harga normal dan turunkan kuota terisi lewat admin untuk melihat promo aktif. Verifikasi manual tersisa: login admin → ubah harga/benefit/exclude/kuota/deadline → simpan → refresh landing; uji kuota penuh dan deadline lewat.
- **2026-12-06** — Admin bisa memilih satu kartu unggulan (Starter/Professional/Premium) dan label badge-nya. Kartu unggulan otomatis mendapat glow; badge kartu lain dikosongkan. Validasi action memastikan hanya satu kartu unggulan.
- **2026-12-06** — Batch 5 (Klien): migrasi `004_clients.sql`, halaman list + pencarian + filter status, detail, tambah, edit, dan hapus dengan konfirmasi. Status: `prospek`, `aktif`, `selesai`, `nonaktif`. Aksi memakai Astro Actions + requireUser; RLS hanya authenticated. Navigasi admin ditambah “Klien”.
- Belum beres: migrasi `004` harus dijalankan pemilik sebelum halaman klien bisa membaca/menulis tabel. Verifikasi manual CRUD dan pencarian masih menunggu.
- **2026-12-06** — Batch 6 (Project & pembayaran): migrasi `005_projects_payments.sql`, tabel `projects` + `payments` dengan RLS admin. Halaman project list/filter, tambah, detail, edit, pembayaran DP/pelunasan/lainnya, hapus pembayaran, serta ringkasan project + sisa tagihan di detail klien. Total terbayar dan sisa dihitung dari pembayaran. Hapus project dibatasi jika masih ada pembayaran; hapus klien dibatasi jika masih ada project.
- Belum beres: migrasi `005` harus dijalankan pemilik. Verifikasi manual: buat project Rp1.000.000 → DP Rp400.000 (sisa Rp600.000) → pelunasan Rp600.000 (sisa Rp0/lunas) → cek ringkasan klien.
- **2026-12-06** — Batch 7 (Timeline): migrasi `006_activities.sql`, tabel `activities` (klien wajib, project opsional, tipe `chat/meeting/milestone/catatan`). Form aktivitas di detail klien (bisa terkait project) dan detail project; timeline terbaru di atas; waktu disimpan `timestamptz` dan diinput dalam Asia/Jakarta; hapus aktivitas dengan konfirmasi. Navigasi tidak berubah.
- Belum beres: migrasi `006` harus dijalankan pemilik. Verifikasi manual: tambah chat/meeting/milestone di klien dan project, pastikan urutan waktu benar dan aktivitas project tampil juga di timeline klien.
- Catatan: **Batch 8 (Jam kerja) dilewati atas permintaan pemilik.** Nomor batch berikutnya tetap mengikuti dokumen.
- **2026-12-06** — Batch 9 (Invoice): migrasi `007_invoices.sql`, satu invoice per project, nomor otomatis `INV-YYYYMM-NNN`, item snapshot dari nama + total project, status `unpaid/partial/paid` dihitung dari pembayaran dan disinkronkan saat pembayaran dibuat/dihapus. Halaman list + filter status, buat invoice, dan halaman invoice print-friendly (`window.print`) dengan item, pembayaran, sisa, dan catatan.
- Belum beres: migrasi `007` harus dijalankan pemilik. Verifikasi manual: buat invoice dari project → cek nomor/tanggal/item → tambah DP → status invoice jadi `sebagian` → pelunasan → `lunas` → cetak/simpan PDF.
- **2026-12-06** — Batch 10 (sebagian): audit semua route `/admin` tanpa login → 302, semua action data memakai `requireUser`, RLS direview. Dashboard `/admin` dirombak: hero ringkasan, KPI tracking, klien aktif, project berjalan, invoice belum lunas/piutang, deadline terdekat, aktivitas terbaru, klien terbaru, dan aksi cepat. Panduan backup/restore dibuat di `docs/backup.md`; `.gitignore` menambah file backup. README ditambah bagian deploy Node standalone.
- **2026-12-06** — Deploy Vercel: adapter diganti `@astrojs/vercel` v12 (dari `@astrojs/node`), output `server`. Ini memperbaiki 404 semua halaman di Vercel karena output Node standalone tidak bisa dijalankan platform. Build lokal Windows butuh `nodeLinker: hoisted` (`pnpm-workspace.yaml`) karena adapter membuat symlink dan Windows tanpa Developer Mode menolak `EPERM`. README deploy diperbarui untuk Vercel.
- Belum beres: redeploy di Vercel + setting env `SUPABASE_URL`/`SUPABASE_ANON_KEY`, backup database aktual, dan verifikasi visual dashboard setelah login admin.
- **2026-12-07** — Copywriting landing diganti ke produk katalog florist sesuai `text.txt`: hero, social proof, selected works, solusi, langkah mudah, tentang, FAQ, dan CTA penutup. Badge Layanan/Langkah/Tentang/Kontak diseragamkan dengan gaya Project. Footer kartu layanan ("Guaranteed quality") dihapus total. Countdown promo ditambahkan di ticker kanan dan kartu Harga (komponen `Countdown.astro`, helper `getCountdownParts`), layout kartu promo dirapikan. Statistik social proof jadi nilai eksplisit, label kartu proyek dan pill Tentang pindah ke `site_content` schema.
- **2026-12-07** — Revisi hero: label "Katalog online untuk florist" pindah ke pill availability, baris eyebrow dihapus; headline jadi "Katalog online, / orderan rapi masuk WhatsApp"; deskripsi dan teks bawah CTA dikecilkan. Ticker dan card promo section Harga hanya dirender saat promo aktif, padding atas halaman dan posisi navbar menyesuaikan. Countdown diperbaiki: deadline dibaca dengan `Date.parse` (sebelumnya `Number` menghasilkan `NaN` sehingga tidak berjalan).
- **2026-12-06** — Visual polish: shell admin diganti sidebar gelap + topbar/mobile nav, login dibuat split-screen, dashboard/tracking/content/clients/projects/invoices mendapat hero, kartu statistik, filter, dan tabel/kartu yang lebih konsisten. Form klien/project/payment/activity diberi header. Print invoice disesuaikan agar sidebar/topbar tidak ikut tercetak. Font admin tetap Poppins.
- Catatan: halaman admin butuh sesi login untuk verifikasi visual; halaman login sudah dicek di 1440px dan 500px. `astro check` dan `build` lolos.