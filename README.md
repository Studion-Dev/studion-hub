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
- Font self-host: Fredoka dan Poppins (Fontsource)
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
4. Buka SQL Editor, jalankan `supabase/migrations/001_init.sql`.
5. Pastikan RLS aktif di tabel `events` dan `site_content`.

## Perintah

```bash
pnpm dev          # server pengembangan
pnpm astro check  # cek tipe dan error
pnpm build        # build produksi
pnpm preview      # pratinjau hasil build
```

## Rute

- `/` — landing page (masih placeholder sampai Batch 3)
- `/admin/login` — masuk admin
- `/admin` — dashboard kosong, wajib login
- `/admin/tracking` — ringkasan event tracking, wajib login
- `/admin/tracking/test` — halaman uji pengiriman event, wajib login

## Event tracking

- Endpoint: `POST /api/track` (lihat `docs/tracking.md`).
- Script klien: `scripts/track.js`, dimuat lewat komponen `TrackingScript.astro`.
- Dashboard: `/admin/tracking`.
- Migrasi terkait: `002_events_admin_read.sql`.

## Keamanan

- Semua route `/admin/*` dicek session di server lewat `src/middleware.ts`.
- Supabase Auth memakai cookie (`@supabase/ssr`), bukan localStorage.
- RLS aktif di semua tabel. `events` hanya boleh di-insert; `site_content` publik hanya boleh dibaca.
- Operasi tulis dari form memakai Astro Actions dan validasi Zod.
- Jangan commit `.env`, kredensial, atau data klien asli.

## Migrasi database

Perubahan skema hanya lewat file SQL bernomor di `supabase/migrations/`. Pemilik project menjalankan SQL di Supabase SQL Editor; agen tidak menjalankan migrasi. Jangan membuat perintah hapus tabel/data tanpa konfirmasi.
