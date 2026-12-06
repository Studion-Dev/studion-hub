# AGENTS.md

Sistem pribadi satu user: landing page publik dengan event tracking, dan dashboard admin privat (tracking, konten, klien, project, pembayaran, timeline, jam kerja, invoice).
Stack: Astro (TypeScript, mode server), Tailwind, Supabase, Zod, Astro Actions, pnpm.

## Peta dokumen (baca sesuai kebutuhan, jangan baca semuanya)

| Kapan | Baca |
|---|---|
| Setiap sesi | `PLAN.md`: daftar status dan **hanya** bagian batch aktif (cari `### Batch N`) |
| Menyentuh tracking atau Batch 2 | `docs/tracking.md` |
| Membuat atau mengubah tabel | `docs/schema.md` |
| Batch 3 atau tampilan apa pun | `DESIGN.md` |

Jangan membaca ulang file yang sudah dibaca di sesi ini. Jangan membuka `pnpm-lock.yaml`, `node_modules`, `dist`, atau `.astro`.

## Alur sesi

1. Tentukan batch aktif (batch pertama yang belum selesai, kecuali pemilik menyebut lain).
2. Ringkas rencana dalam beberapa poin, lalu **tunggu persetujuan** sebelum menulis kode.
3. Kerjakan **hanya satu batch**, per item, dengan perubahan kecil yang bisa dites. Kalau ambigu atau tidak ada di dokumen, tanyakan.
4. Di akhir: jalankan pengecekan di bawah, centang item di `PLAN.md`, isi "Catatan sesi", beri ringkasan (file berubah, hal manual untuk pemilik, cara tes), dan usulkan pesan commit. Jangan commit atau push sendiri.

## Aturan wajib

**Keamanan**
- Semua route `/admin/*` dan Astro Action data admin dicek session di server, bukan hanya disembunyikan di tampilan.
- RLS aktif di semua tabel. Pakai anon key dan session user. **Jangan pakai `service_role`** tanpa persetujuan, dan jangan kirim ke klien.
- Jangan commit `.env`. Variabel baru masuk `.env.example` tanpa nilai asli.
- Semua input form dan endpoint divalidasi Zod di server.

**Data**
- Uang disimpan sebagai **integer rupiah**. Waktu sebagai `timestamptz`, tampil dalam Asia/Jakarta.
- Perubahan skema hanya lewat file SQL bernomor di `supabase/migrations/`. Agen tidak punya akses Supabase: tulis SQL-nya, pemilik yang menjalankan. Jangan buat perintah hapus data atau tabel tanpa konfirmasi.
- Pakai **data dummy**. Jangan taruh data klien asli di kode, seed, komentar, atau commit.

**Landing page**
- Layout tetap. Semua teks, harga, dan benefit dari `site_content` (fallback di `src/config/`), jangan ditulis langsung di komponen.
- Elemen yang dilacak diberi `data-track`. Struktur dan gaya mengikuti `DESIGN.md`. Jangan menyalin teks, gambar, atau branding situs lain.

**Cakupan dan dependency**
- Gunakan pnpm. **Jangan tambah dependency** tanpa bertanya. Pengecualian: paket Fontsource untuk Momo Trust Display dan Poppins.
- Jangan pakai framework UI (React, Vue, Svelte). Jangan menebak API Astro atau Supabase, baca dokumentasi versi yang terpasang.
- Di luar cakupan: integrasi WhatsApp API, payment gateway, Meta CAPI, email otomatis, multi-user, portal klien. Link `wa.me` biasa boleh.

**Kode**
- TypeScript ketat, hindari `any`. Nama tabel dan kolom ikut dokumen (Indonesia, `snake_case`), nama fungsi dan variabel bahasa Inggris, teks antarmuka Bahasa Indonesia.
- Komponen kecil. Logika data di `src/lib/` atau `src/actions/`. Operasi tulis dari form pakai Astro Actions.
- Mobile first, termasuk admin. Aksi hapus selalu minta konfirmasi.

## Perintah

```bash
pnpm dev              # server pengembangan
pnpm astro check      # cek tipe dan error
pnpm build            # build produksi
```

## Pengecekan sebelum batch dinyatakan selesai

- `pnpm astro check` dan `pnpm build` lolos.
- Semua item batch selesai dan memenuhi "Selesai bila" di `PLAN.md`.
- `/admin/*` terbukti tidak bisa diakses tanpa login.
- Tidak ada secret atau data asli di kode.
- Cara tes manual dijelaskan. Kalau ada pengecekan yang tidak bisa dijalankan, katakan jelas dan jangan mengklaim hasilnya.

Kalau ragu, berhenti dan tanyakan.