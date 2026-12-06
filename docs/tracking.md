# Event Tracking

Dokumen ini melengkapi `PLAN.md` bagian 6. Batch 2 membangun endpoint, script klien, dashboard tracking, dan halaman uji.

## Daftar event

| Event | Kapan dikirim | `meta` |
|---|---|---|
| `page_view` | Saat halaman dimuat | `{}` (UTM dan referrer masuk field terpisah) |
| `cta_whatsapp_click` | Klik CTA WhatsApp | `{ "lokasi": "hero" }` — string, maks 50 |
| `package_select` | Klik atau pilih paket | `{ "paket": "professional", "harga": 1200000 }` — `paket` salah satu `starter`/`professional`/`premium`, `harga` integer rupiah opsional |
| `project_click` | Klik CTA pada kartu proyek di landing | `{ "proyek": "kembara" }` — slug proyek, maks 80 |
| `demo_click` | Klik tombol “Lihat demo” di halaman detail proyek | `{ "proyek": "kembara" }` — slug proyek, maks 80 |

Event di luar daftar ini ditolak di server.

## Kontrak `POST /api/track`

Body JSON:

```json
{
  "name": "cta_whatsapp_click",
  "path": "/",
  "referrer": "https://contoh.com/",
  "utm_source": "instagram",
  "utm_medium": "social",
  "utm_campaign": "promo-desember",
  "meta": { "lokasi": "hero" }
}
```

Aturan server:

- Hanya `POST`. Method lain ditolak.
- Body maksimal 8 KB, divalidasi Zod per jenis event.
- `path` wajib, 1–512 karakter. `referrer` maks 2048. `utm_*` maks 200.
- Rate limit sederhana 60 event/menit per IP, disimpan di memori proses (bukan di database).
- Respons sukses `204 No Content`. Error: `400` payload tidak valid, `413` body terlalu besar, `429` rate limit, `500` gagal simpan.
- `Cache-Control: no-store`.
- Tidak menyimpan IP, user agent, atau data pribadi pengunjung. IP hanya dipakai sementara untuk rate limit.

## Script klien `scripts/track.js`

- Mengirim `page_view` sekali saat halaman dimuat.
- Membaca `document.referrer` dan UTM dari URL saat itu.
- Delegasi klik untuk elemen `[data-track]`, memakai elemen terdekat.
- Meta diambil dari atribut data:
  - `data-lokasi`
  - `data-paket`
  - `data-harga` (dikonversi ke integer)
  - `data-niche`
  - `data-proyek`
- Pengiriman memakai `navigator.sendBeacon` dengan JSON; fallback `fetch` + `keepalive`.
- Tidak memblokir klik atau navigasi. Tidak membaca cookie iklan.
- Script dimuat lewat bundler Astro dari `scripts/track.js`, bukan file terpisah di `public/`.

Contoh pemasangan:

```html
<a href="https://wa.me/..." data-track="cta_whatsapp_click" data-lokasi="hero">
  Chat WhatsApp
</a>

<a href="https://wa.me/..." data-track="package_select" data-paket="professional" data-harga="1200000">
  Pilih Professional
</a>

<a href="https://wa.me/..." data-track="project_click" data-proyek="kembara">
  Buat website serupa
</a>
```

## Dashboard `/admin/tracking`

- Total per jenis event untuk hari ini, 7 hari, dan 30 hari.
- Tabel 50 event terbaru.
- Ringkasan per `utm_source` dan `referrer` dari 30 hari terakhir.
- Waktu ditampilkan dalam Asia/Jakarta.
- Halaman dilindungi login dan memakai `noindex`.
- Agregasi dilakukan di server dari data 30 hari (tanpa library chart).

## Halaman uji

`/admin/tracking/test` — halaman dummy di balik login, berisi tombol untuk tiap event dan contoh tautan UTM. Event dari halaman ini tercatat sebagai data nyata; belum ada penghapusan otomatis.

## Pemasangan di landing page dan detail proyek

- `TrackingScript` dipasang di `src/pages/index.astro` dan `src/pages/portofolio/[slug].astro`.
- `page_view` terkirim saat landing dibuka dan saat halaman detail proyek dibuka (path detail ikut tercatat).
- `cta_whatsapp_click`: navbar (desktop), hero, banner custom layanan, banner custom harga, CTA proses, kartu WhatsApp di kontak, submit form kontak, CTA di halaman detail proyek, dan tombol floating WhatsApp di mobile.
- `package_select`: tombol utama di tiga kartu paket, dengan `data-paket` dan `data-harga`.
- `project_click`: tautan “Lihat detail proyek” di 8 kartu proyek, dengan `data-proyek`.
- `demo_click`: tombol “Lihat demo” di halaman detail proyek, dengan `data-proyek`; URL demo masih dummy.
- Form kontak hanya menyusun pesan WhatsApp di browser; tidak menulis ke database.
- Social proof memakai nama proyek nyata dan jumlah proyek/layanan/paket; tidak ada testimoni atau logo palsu.
- Ticker promo di atas layar menampilkan label kuota, sisa kuota, deadline, dan status promo. Ticker tidak mengirim event tambahan.

## Privasi dan retensi

- Hanya data yang tercantum di kontrak di atas yang disimpan.
- Tidak ada retensi/penghapusan otomatis. Penghapusan data, bila diperlukan, dilakukan manual oleh pemilik dengan konfirmasi.

## RLS

- `events`: `anon` dan `authenticated` boleh insert; hanya `authenticated` yang boleh select (migrasi `002_events_admin_read.sql`). Migrasi `003_project_click.sql` menambah `project_click` ke constraint nama event.
- Endpoint memakai anon/publishable key. Dashboard memakai session admin.
