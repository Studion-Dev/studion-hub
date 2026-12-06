# Backup dan Restore

Database: Supabase Postgres. Pemilik project yang menjalankan backup/restore; agen tidak punya akses langsung.

## Yang perlu dibackup

Tabel aplikasi di schema `public`:

- `site_content`
- `clients`
- `projects`
- `payments`
- `activities`
- `invoices`
- `events`

Konfigurasi Supabase (Auth users, storage, project settings) tidak ikut dalam dump `public` biasa. Gunakan fitur backup project dari dashboard Supabase untuk cakupan penuh.

## Backup manual dengan pg_dump

Simpan connection string sebagai variabel environment, jangan tulis password di terminal history atau file yang di-commit.

```bash
pg_dump "$SUPABASE_DB_URL" \
  --no-owner \
  --no-privileges \
  --schema=public \
  --file="studionweb-$(date +%Y%m%d-%H%M).sql"
```

Data saja:

```bash
pg_dump "$SUPABASE_DB_URL" \
  --no-owner \
  --no-privileges \
  --schema=public \
  --data-only \
  --file="studionweb-data-$(date +%Y%m%d-%H%M).sql"
```

Schema + RLS + policy ikut pada dump tanpa `--data-only`.

## Restore

Selalu uji restore ke project staging/kosong dulu, bukan langsung ke produksi.

```bash
psql "$STAGING_DB_URL" --file="studionweb-YYYYMMDD-HHMM.sql"
```

Setelah restore, cek:

1. Semua tabel ada.
2. RLS aktif di semua tabel.
3. Policy dan grant sesuai `docs/schema.md`.
4. User admin bisa login.
5. Landing page dan dashboard membaca data.

## Aturan

- Jangan commit file backup. Folder `backups/`, `*.dump`, dan `*.sql.gz` sudah di-ignore.
- Jangan menaruh connection string atau password di kode/commit.
- Backup sebelum migrasi besar, sebelum deploy, dan rutin sesuai kebutuhan.
- Simpan salinan di luar repo (drive pribadi/object storage).
- Catat tanggal backup terakhir di catatan pribadi.
