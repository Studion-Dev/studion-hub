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
- Font self-host lewat paket Fontsource: Fredoka (judul) dan Poppins (isi)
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
- [ ] Struktur section dan gaya mengikuti `DESIGN.md` (palet, font, dan token warna sudah ditentukan di sana)
- [ ] Section: hero, tiga niche, demo, tabel perbandingan paket, benefit, FAQ, CTA, banner promo
- [ ] Semua teks, harga, dan benefit dibaca dari `site_content` dengan fallback ke `src/config/`
- [ ] Atribut `data-track` terpasang di semua CTA, paket, dan demo
- [ ] Responsif (mobile first) dan meta SEO dasar

**Selesai bila:** landing page tampil lengkap dan semua event di bagian 6 tercatat.

### Batch 4: Content manager
- [ ] Halaman `/admin/content` dengan form per kelompok konten (hero, paket, benefit, promo)
- [ ] Validasi dengan Zod, simpan ke `site_content`
- [ ] Perubahan tampil di landing page tanpa rebuild

**Selesai bila:** harga diubah di admin, landing page di-refresh, dan harga baru tampil.

### Batch 5: Klien
- [ ] Migrasi tabel `clients`
- [ ] List (cari dan filter status), detail, tambah, edit, hapus (dengan konfirmasi)

**Selesai bila:** klien bisa dicatat dan dicari.

### Batch 6: Project dan pembayaran
- [ ] Migrasi `projects` dan `payments`
- [ ] Project terhubung ke klien, dengan total harga, status, dan deadline
- [ ] Catat DP dan pelunasan, sisa tagihan dihitung otomatis
- [ ] Ringkasan di halaman klien: jumlah project, total nilai, total terbayar

**Selesai bila:** satu project bisa dicatat dari awal sampai lunas dengan angka sisa yang benar.

### Batch 7: Timeline
- [ ] Migrasi `activities`
- [ ] Tambah catatan (chat, meeting, milestone) per klien atau project
- [ ] Tampilan timeline urut waktu di halaman klien dan project

**Selesai bila:** riwayat komunikasi dan progres satu project terbaca berurutan.

### Batch 8: Jam kerja
- [ ] Migrasi `time_logs`
- [ ] Input jam kerja per project dan total jam per project
- [ ] Rate efektif per jam (total harga dibagi total jam)

**Selesai bila:** total jam dan rate efektif tampil di halaman project.

### Batch 9: Invoice
- [ ] Migrasi `invoices`
- [ ] Nomor invoice otomatis (format `INV-YYYYMM-001`)
- [ ] Buat invoice dari project (item, DP yang sudah dibayar, sisa)
- [ ] Status invoice mengikuti pembayaran
- [ ] Halaman invoice print-friendly, bisa disimpan sebagai PDF lewat browser

**Selesai bila:** invoice bisa dibuat, dicetak, dan statusnya sesuai pembayaran.

### Batch 10: Rapikan dan deploy
- [ ] Review semua RLS dan semua route `/admin`
- [ ] Ringkasan dashboard (`/admin`) menggabungkan tracking, klien aktif, tagihan belum lunas
- [ ] Backup database dan catatan restore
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