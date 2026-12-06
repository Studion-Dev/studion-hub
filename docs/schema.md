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
| `name` | `text` | wajib, salah satu: `page_view`, `cta_whatsapp_click`, `package_select`, `demo_click`, `project_click` |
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

## Tabel `clients`

Menyimpan data klien. Hanya admin yang login yang boleh mengakses; tidak ada akses publik.

| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | `bigint` | identity, primary key |
| `nama` | `text` | wajib, 1–120 karakter |
| `kontak` | `text` | opsional, maksimal 200 |
| `sumber` | `text` | opsional, maksimal 100 |
| `status` | `text` | wajib, default `prospek`; salah satu `prospek`, `aktif`, `selesai`, `nonaktif` |
| `catatan` | `text` | opsional, maksimal 4000 |
| `created_at` | `timestamptz` | wajib, default `now()` |

Index:

- `clients_created_at_idx` — `created_at desc`
- `clients_status_created_at_idx` — `status, created_at desc`

## Tabel `projects`

Project milik klien. Hanya admin yang boleh mengakses.

| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | `bigint` | identity, primary key |
| `client_id` | `bigint` | wajib, referensi `clients.id`, `on delete restrict` |
| `nama` | `text` | wajib, 1–150 karakter |
| `total_harga` | `integer` | wajib, ≥ 0, rupiah |
| `status` | `text` | wajib, default `berjalan`; `berjalan`, `selesai`, `batal` |
| `deadline` | `date` | opsional |
| `created_at` | `timestamptz` | wajib, default `now()` |

Index: `client_id`, `status`, `deadline`.

## Tabel `payments`

Pembayaran project. Hanya admin.

| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | `bigint` | identity, primary key |
| `project_id` | `bigint` | wajib, referensi `projects.id`, `on delete restrict` |
| `jenis` | `text` | wajib, `dp`, `pelunasan`, `lainnya` |
| `jumlah` | `integer` | wajib, > 0, rupiah |
| `tanggal` | `date` | wajib, default `current_date` |
| `catatan` | `text` | opsional, maksimal 1000 |
| `created_at` | `timestamptz` | wajib, default `now()` |

Index: `project_id`, `tanggal`.

## Tabel `activities`

Timeline komunikasi dan progres klien/project. Hanya admin.

| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | `bigint` | identity, primary key |
| `client_id` | `bigint` | wajib, referensi `clients.id`, `on delete cascade` |
| `project_id` | `bigint` | opsional, referensi `projects.id`, `on delete set null` |
| `tipe` | `text` | wajib, `chat`, `meeting`, `milestone`, `catatan` |
| `isi` | `text` | wajib, 1–4000 karakter |
| `waktu` | `timestamptz` | wajib, default `now()` |

Index: `client_id + waktu desc`, `project_id + waktu desc` (partial).

## Tabel `invoices`

Satu project hanya punya satu invoice. Hanya admin.

| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | `bigint` | identity, primary key |
| `project_id` | `bigint` | wajib, unik, referensi `projects.id`, `on delete restrict` |
| `nomor` | `text` | wajib, unik, format `INV-YYYYMM-NNN` |
| `tanggal` | `date` | wajib, default `current_date` |
| `status` | `text` | wajib, `unpaid`, `partial`, `paid` |
| `items` | `jsonb` | wajib, array `{ nama, qty, harga }` |
| `catatan` | `text` | opsional, maksimal 1000 |
| `created_at` | `timestamptz` | wajib, default `now()` |

Index: `tanggal desc`, `status`.

Status invoice dihitung dari total item dan total pembayaran project. Item invoice adalah snapshot saat invoice dibuat.

## RLS dan hak akses

| Tabel | `anon` | `authenticated` |
|---|---|---|
| `events` | `insert` saja | `insert`, `select` |
| `site_content` | `select` | `select`, `insert`, `update` |
| `clients` | — | `select`, `insert`, `update`, `delete` |
| `projects` | — | `select`, `insert`, `update`, `delete` |
| `payments` | — | `select`, `insert`, `update`, `delete` |
| `activities` | — | `select`, `insert`, `update`, `delete` |
| `invoices` | — | `select`, `insert`, `update`, `delete` |

Policy:

- `events_insert_public`: insert untuk `anon` dan `authenticated`, `with check (true)`.
- `events_select_admin`: select untuk `authenticated` (migrasi `002_events_admin_read.sql`).
- `site_content_select_public`: select untuk `anon` dan `authenticated`.
- `site_content_insert_admin`: insert untuk `authenticated`.
- `site_content_update_admin`: update untuk `authenticated`.
- `clients_admin_all`: semua akses untuk `authenticated` (migrasi `004_clients.sql`).
- `projects_admin_all`: semua akses untuk `authenticated` (migrasi `005_projects_payments.sql`).
- `payments_admin_all`: semua akses untuk `authenticated` (migrasi `005_projects_payments.sql`).
- `activities_admin_all`: semua akses untuk `authenticated` (migrasi `006_activities.sql`).
- `invoices_admin_all`: semua akses untuk `authenticated` (migrasi `007_invoices.sql`).

Catatan:

- Tidak ada policy `select` untuk `anon` di `events`, jadi data tracking tidak bisa dibaca dari browser walaupun memakai anon key. Hanya admin yang login yang bisa membacanya.
- Tidak ada policy `delete` di `site_content`. Penghapusan konten, bila nanti dibutuhkan, harus lewat migrasi dan keputusan pemilik.
- `clients` tidak bisa diakses `anon` sama sekali.
- `projects` dan `payments` juga hanya untuk `authenticated`.
- `activities` juga hanya untuk `authenticated`; menghapus project tidak menghapus timeline (project_id menjadi null), menghapus klien menghapus timeline klien.
- `invoices` hanya untuk `authenticated`; project yang sudah punya invoice tidak bisa dihapus.
- Klien dengan project tidak bisa dihapus (`on delete restrict`).
- Project dengan pembayaran tidak bisa dihapus; pembayaran harus dihapus dulu.
- Sign-up publik dimatikan di Supabase, jadi `authenticated` hanya berisi satu user admin.

## Migrasi

- `001_init.sql` — `events` dan `site_content` (Batch 1).
- `002_events_admin_read.sql` — grant select dan policy baca `events` untuk admin (Batch 2).
- `003_project_click.sql` — tambah `project_click` ke constraint nama event (revisi landing page).
- `004_clients.sql` — tabel `clients` + RLS admin (Batch 5).
- `005_projects_payments.sql` — tabel `projects` dan `payments` + RLS admin (Batch 6).
- `006_activities.sql` — tabel `activities` + RLS admin (Batch 7).
- `007_invoices.sql` — tabel `invoices` + RLS admin (Batch 9).
- Tabel `time_logs` (Batch 8) dilewati atas permintaan pemilik.
