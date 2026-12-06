# Event Tracking

Dokumen ini melengkapi `PLAN.md` bagian 6. Batch 2 membangun endpoint, script klien, dashboard tracking, dan halaman uji.

## Daftar event

| Event | Kapan dikirim | `meta` |
|---|---|---|
| `page_view` | Saat halaman dimuat | `{}` (UTM dan referrer masuk field terpisah) |
| `cta_whatsapp_click` | Klik CTA WhatsApp | `{ "lokasi": "hero" }` — string, maks 50 |
| `package_select` | Klik atau pilih paket | `{ "paket": "starter", "harga": 1500000 }` — `paket` salah satu `starter`/`professional`/`business`, `harga` integer rupiah opsional |
| `demo_click` | Klik preview demo | `{ "niche": "florist" }` — salah satu `florist`/`katering`/`bakery` |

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
- Pengiriman memakai `navigator.sendBeacon` dengan JSON; fallback `fetch` + `keepalive`.
- Tidak memblokir klik atau navigasi. Tidak membaca cookie iklan.
- Script dimuat lewat bundler Astro dari `scripts/track.js`, bukan file terpisah di `public/`.

Contoh pemasangan:

```html
<a href="https://wa.me/..." data-track="cta_whatsapp_click" data-lokasi="hero">
  Chat WhatsApp
</a>

<button data-track="package_select" data-paket="business" data-harga="2500000">
  Pilih Business
</button>

<a href="#demo" data-track="demo_click" data-niche="florist">
  Lihat demo florist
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

## Privasi dan retensi

- Hanya data yang tercantum di kontrak di atas yang disimpan.
- Tidak ada retensi/penghapusan otomatis. Penghapusan data, bila diperlukan, dilakukan manual oleh pemilik dengan konfirmasi.

## RLS

- `events`: `anon` dan `authenticated` boleh insert; hanya `authenticated` yang boleh select (migrasi `002_events_admin_read.sql`).
- Endpoint memakai anon/publishable key. Dashboard memakai session admin.
