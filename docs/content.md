# Konten Landing Page

Konten landing page dibaca dari tabel `site_content`. Setiap baris berisi satu key dengan `value` berupa object JSON. Kalau key tidak ada atau bentuknya tidak valid, aplikasi memakai default di `src/config/landing.ts`.

## Aturan

- Jangan mengganti nama key.
- `value` harus object JSON, bukan array atau string.
- Harga uang berupa **integer rupiah** (contoh `1200000`), bukan format teks.
- Nomor WhatsApp hanya angka, contoh `628982177722`.
- `projects.items[].id` harus slug unik: huruf kecil, angka, dan tanda hubung.
- Minimal 1 proyek; paket harus tepat 3 (`starter`, `professional`, `premium`).
- `process.steps` minimal 3, idealnya 4.
- Teks di-escape oleh Astro; jangan menaruh HTML di dalam teks.

## Daftar key

| Key | Isi |
|---|---|
| `seo` | `title`, `description` |
| `whatsapp` | `number`, `defaultMessage` |
| `nav` | `portfolio`, `services`, `process`, `pricing`, `about`, `contact`, `cta` |
| `hero` | `title`, `titleHighlight`, `subtitle`, `reassurance`, `availability`, `primaryCta`, `secondaryCta`, `chips[]` |
| `stats` | `label`, `title`, `subtitle`, `items[]` (`value`, `label`) |
| `projects` | `label`, `title`, `subtitle`, `ctaLabel`, `cardLabel`, `items[]` |
| `services` | `label`, `title`, `titleAccent`, `subtitle`, `items[]`, `customTitle`, `customText`, `customCta`, `customMessage` |
| `process` | `label`, `title`, `titleAccent`, `subtitle`, `steps[]` |
| `packages` | `label`, `title`, `subtitle`, `priceNote`, `note`, `slots`, `items[]`, `customTitle`, `customText`, `customCta`, `customMessage` |
| `about` | `label`, `title`, `titleAccent`, `lead`, `cardTitle`, `paragraphs[]`, `points[]`, `statValue`, `statLabel`, `availability` |
| `faq` | `label`, `title`, `subtitle`, `items[]` |
| `contact` | `label`, `title`, `titleAccent`, `text`, `ctaLabel`, `message`, `whatsappDisplay`, `instagramLabel`, `instagramUrl`, `facebookLabel`, `facebookUrl` |
| `footer` | `tagline`, `status`, `note` |

## Bentuk item

`projects.items[]`:

```json
{
  "id": "kembara",
  "category": "Travel",
  "name": "Kembara Nusantara Travel",
  "description": "...",
  "problem": "Info paket wisata tercecer",
  "solution": "Katalog open trip terstruktur",
  "message": "Halo Studion Web, saya lihat proyek ..."
}
```

`services.items[]`:

```json
{
  "title": "Super fast loading",
  "tag": "Performance",
  "description": "..."
}
```

`process.steps[]`:

```json
{
  "title": "Diskusi & kebutuhan",
  "tag": "Orientasi",
  "description": "..."
}
```

`packages.items[]`:

```json
{
  "id": "professional",
  "name": "Professional",
  "kicker": "Paling ideal",
  "description": "...",
  "price": 1200000,
  "normalPrice": 1500000,
  "badge": "Best value",
  "highlighted": true,
  "features": ["Custom domain (.com / .id) aktif 1 tahun"],
  "excludedFeatures": ["Integrasi Google Maps"],
  "ctaLabel": "Pilih Professional",
  "message": "Halo Studion Web, saya tertarik dengan paket Professional."
}
```

`packages.slots`:

```json
{
  "total": 10,
  "taken": 3,
  "label": "Kuota harga promo",
  "endsAt": "2026-12-31"
}
```

Saat `taken >= total` atau tanggal `endsAt` sudah lewat, landing memakai `normalPrice` dan banner promo diganti catatan “Kuota promo sudah habis” / “Promo berakhir”. Total kuota dan deadline bisa diubah lewat admin. Selama promo aktif dan `endsAt` terisi, hitung mundur tampil di ticker atas dan kartu section Harga; hitung mundur berhenti dan berubah menjadi “Promo berakhir” saat waktunya habis. `excludedFeatures` tampil sebagai bagian “Belum termasuk”.

`stats.items[]` memakai `value` (contoh `"10+"`) dan `label`. Jangan mengandalkan hitungan otomatis karena angkanya bisa berbeda dari jumlah kartu. `projects.cardLabel` dipakai sebagai badge di setiap kartu proyek. `about.availability` adalah teks pill di bawah kartu Tentang.

`about.points[]` memakai `title` dan `description`. `faq.items[]` memakai `question` dan `answer`.

## Halaman detail proyek

Setiap item `projects.items[]` otomatis punya halaman `/portofolio/<id>`. Kartu proyek menuju halaman ini dan mengirim event `project_click`. Di halaman detail:

- Tombol “Lihat demo” memakai URL dummy `https://demo.studionweb.id/<id>` dan mengirim `demo_click` dengan meta `proyek`.
- Tombol “Buat website serupa” membuka WhatsApp dan mengirim `cta_whatsapp_click`.
- `page_view` tercatat dengan path halaman detail.

Ganti URL demo dummy di komponen `src/pages/portofolio/[slug].astro` saat demo asli tersedia.

## Data default

Default di `src/config/landing.ts` memakai copy landing katalog florist: 8 proyek dummy, 4 solusi, 4 langkah, dan 3 paket. Proyek non-florist tetap ada di grid (badge kartu disamakan), sedangkan ticker social proof hanya menampilkan proyek kategori `Florist`. Nomor WhatsApp dan tautan sosial masih memakai kontak Studion Web. Periksa kembali sebelum publikasi.

Gambar proyek belum dipakai; kartu proyek memakai mockup browser abstrak. Kalau nanti ada screenshot asli, tambahkan lewat `astro:assets`.

## Cara mengubah konten

Batch 4 sudah menyediakan `/admin/content` untuk mengubah:

- harga promo dan harga normal tiap paket,
- daftar benefit per paket dan daftar “Belum termasuk”,
- total kuota, kuota terisi, label urgensi, dan deadline promo,
- kartu unggulan (hanya satu) dan label badge-nya.

Konten lain (hero, layanan, proses, about, kontak, FAQ) masih lewat Supabase Table Editor sampai cakupan content manager diperluas.
