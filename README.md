# StudionWeb

Sistem pribadi satu user: landing page publik dengan event tracking dan dashboard admin privat (tracking, konten, klien, project, pembayaran, timeline, jam kerja, invoice).

Dokumen acuan:

- `AGENTS.md` — aturan kerja dan keamanan
- `PLAN.md` — urutan batch dan kriteria selesai
- `DESIGN.md` — arahan desain

## Stack

- Astro 7 (`output: 'server'`), TypeScript strict
- Tailwind CSS 4
- Supabase (Postgres, Auth, RLS) via `@supabase/supabase-js` dan `@supabase/ssr`
- Zod (`astro/zod`) dan Astro Actions
- Font self-host: Momo Trust Display (heading) dan Poppins (isi)
- pnpm

## Prasyarat

- Node.js `>= 22.23.4`
- pnpm 11+

## Setup lokal

```bash
pnpm install
cp .env.example .env
```

Di PowerShell:

```powershell
Copy-Item .env.example .env
```

Isi `.env` dengan nilai dari Supabase Dashboard → Project Settings → API:

```dotenv
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<publishable-key-atau-anon-key>
```

Jangan memakai `service_role` atau secret key. File `.env` sudah di-ignore Git.

## Setup Supabase (manual)

1. Buat project Supabase.
2. Authentication → matikan **Allow new users to sign up**.
3. Authentication → Users → **Add user** untuk satu akun admin.
4. Buka SQL Editor, jalankan migrasi berurutan: `001_init.sql`, `002_events_admin_read.sql`, `003_project_click.sql`, `004_clients.sql`, `005_projects_payments.sql`, `006_activities.sql`, `007_invoices.sql`.
5. Pastikan RLS aktif di tabel `events`, `site_content`, `clients`, `projects`, `payments`, `activities`, dan `invoices`.

## Perintah

```bash
pnpm dev          # server pengembangan
pnpm astro check  # cek tipe dan error
pnpm build        # build produksi
pnpm preview      # pratinjau hasil build
```

Menjalankan hasil build langsung dengan adapter Node butuh env tersedia di proses. Contoh di lokal:

```bash
node --env-file=.env dist/server/entry.mjs
```

## Rute

- `/` — landing page agency (portofolio, layanan, proses, harga, tentang, kontak)
- `/portofolio/[slug]` — halaman detail proyek
- `/admin/login` — masuk admin
- `/admin` — dashboard kosong, wajib login
- `/admin/tracking` — ringkasan event tracking, wajib login
- `/admin/tracking/test` — halaman uji pengiriman event, wajib login
- `/admin/content` — kelola harga, benefit/exclude paket, kuota, deadline promo, dan kartu unggulan, wajib login
- `/admin/clients` — daftar, cari, dan filter klien, wajib login
- `/admin/clients/new` — tambah klien, wajib login
- `/admin/clients/[id]` — detail, edit, dan hapus klien, wajib login
- `/admin/projects` — daftar project + filter status, wajib login
- `/admin/projects/new` — tambah project, wajib login
- `/admin/projects/[id]` — detail project, pembayaran, dan sisa tagihan, wajib login
- `/admin/invoices` — daftar invoice + filter status, wajib login
- `/admin/invoices/new` — buat invoice dari project, wajib login
- `/admin/invoices/[id]` — invoice print-friendly, wajib login

## Konten landing page

Semua teks, harga, dan benefit dibaca dari `site_content`; fallback ada di `src/config/landing.ts`. Bentuk tiap key dijelaskan di `docs/content.md`. Harga, benefit/exclude per paket, kuota, dan deadline promo diubah dari `/admin/content`. Konten lain masih lewat Supabase Table Editor. Default saat ini mengikuti konten portfolio Studion Web; periksa kembali sebelum publikasi.

## Event tracking

- Endpoint: `POST /api/track` (lihat `docs/tracking.md`).
- Script klien: `scripts/track.js`, dimuat lewat komponen `TrackingScript.astro`.
- Dashboard: `/admin/tracking`.
- Migrasi terkait: `002_events_admin_read.sql` dan `003_project_click.sql`.

## Keamanan

- Semua route `/admin/*` dicek session di server lewat `src/middleware.ts`.
- Supabase Auth memakai cookie (`@supabase/ssr`), bukan localStorage.
- RLS aktif di semua tabel. `events` hanya boleh di-insert; `site_content` publik hanya boleh dibaca.
- Operasi tulis dari form memakai Astro Actions dan validasi Zod.
- Jangan commit `.env`, kredensial, atau data klien asli.

## Deploy

Project memakai adapter **Vercel** (`@astrojs/vercel`).

1. Hubungkan repo ke Vercel.
2. Framework Preset: **Astro**.
3. Build Command: `pnpm build`.
4. Output Directory: kosongkan (adapter Vercel mengatur output sendiri; jangan isi `dist`).
5. Tambahkan environment variable untuk Production dan Preview:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
6. Deploy, lalu set custom domain di Project → Domains.

Catatan:

- `pnpm-workspace.yaml` mengatur `nodeLinker: hoisted`. Ini diperlukan karena adapter Vercel membuat symlink saat membundel function, dan Windows tanpa Developer Mode menolak symlink (`EPERM`). Di Vercel (Linux) linker ini tetap kompatibel.
- Jika semua halaman 404 padahal build sukses, cek bahwa adapter masih `@astrojs/vercel` dan Output Directory di Vercel **kosong** (bukan `dist`). Output yang benar ada di `.vercel/output`.
- Jangan commit folder `.vercel/`; folder itu sudah di-ignore.

Untuk VPS/Node, ganti adapter ke `@astrojs/node` dan jalankan `node dist/server/entry.mjs` dengan env runtime. Backup database sebelum deploy; lihat `docs/backup.md`.

## Migrasi database

Perubahan skema hanya lewat file SQL bernomor di `supabase/migrations/`. Pemilik project menjalankan SQL di Supabase SQL Editor; agen tidak menjalankan migrasi. Jangan membuat perintah hapus tabel/data tanpa konfirmasi.
