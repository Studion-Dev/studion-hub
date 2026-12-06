# Skema Database

Dokumen ini mencatat tabel, constraint, dan policy RLS yang sudah ada. Setiap perubahan skema dibuat sebagai file SQL bernomor di `supabase/migrations/`, lalu dijalankan pemilik project di Supabase SQL Editor. Agen tidak menjalankan migrasi.

## Aturan umum

- Nominal uang: **integer rupiah**, tanpa desimal.
- Waktu: `timestamptz`, ditampilkan dalam Asia/Jakarta.
- Nama tabel dan kolom: Bahasa Indonesia, `snake_case`.
- Pakai **data dummy** di kode, seed, dan dokumentasi. Jangan menaruh data klien asli.
- RLS aktif di semua tabel. Aplikasi memakai anon/publishable key, bukan `service_role`.
- Tidak ada perintah hapus tabel/data tanpa konfirmasi pemilik.

## Tabel `events`

Menyimpan event tracking dari landing page (Batch 2). Publik hanya boleh menulis lewat endpoint; tidak ada akses baca publik.

| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | `bigint` | identity, primary key |
| `name` | `text` | wajib, salah satu: `page_view`, `cta_whatsapp_click`, `package_select`, `demo_click` |
| `path` | `text` | wajib, panjang 1–512 |
| `referrer` | `text` | opsional, maksimal 2048 |
| `utm_source` | `text` | opsional, maksimal 200 |
| `utm_medium` | `text` | opsional, maksimal 200 |
| `utm_campaign` | `text` | opsional, maksimal 200 |
| `meta` | `jsonb` | wajib, default `{}`, harus object |
| `created_at` | `timestamptz` | wajib, default `now()` |

Index:

- `events_created_at_idx` — `created_at desc`
- `events_name_created_at_idx` — `name, created_at desc`
- `events_utm_source_idx` — `utm_source` (partial)
- `events_referrer_idx` — `referrer` (partial)

## Tabel `site_content`

Menyimpan konten landing page per key. Publik boleh membaca; hanya admin yang login boleh menulis.

| Kolom | Tipe | Aturan |
|---|---|---|
| `key` | `text` | primary key, panjang 1–100 |
| `value` | `jsonb` | wajib, harus object |
| `updated_at` | `timestamptz` | wajib, default `now()`, diperbarui trigger `set_updated_at` |

## RLS dan hak akses

| Tabel | `anon` | `authenticated` |
|---|---|---|
| `events` | `insert` saja | `insert`, `select` |
| `site_content` | `select` | `select`, `insert`, `update` |

Policy:

- `events_insert_public`: insert untuk `anon` dan `authenticated`, `with check (true)`.
- `events_select_admin`: select untuk `authenticated` (migrasi `002_events_admin_read.sql`).
- `site_content_select_public`: select untuk `anon` dan `authenticated`.
- `site_content_insert_admin`: insert untuk `authenticated`.
- `site_content_update_admin`: update untuk `authenticated`.

Catatan:

- Tidak ada policy `select` untuk `anon` di `events`, jadi data tracking tidak bisa dibaca dari browser walaupun memakai anon key. Hanya admin yang login yang bisa membacanya.
- Tidak ada policy `delete` di `site_content`. Penghapusan konten, bila nanti dibutuhkan, harus lewat migrasi dan keputusan pemilik.
- Sign-up publik dimatikan di Supabase, jadi `authenticated` hanya berisi satu user admin.

## Migrasi

- `001_init.sql` — `events` dan `site_content` (Batch 1).
- `002_events_admin_read.sql` — grant select dan policy baca `events` untuk admin (Batch 2).
- Tabel `clients`, `projects`, `payments`, `activities`, `time_logs`, `invoices` menyusul di batch masing-masing.
