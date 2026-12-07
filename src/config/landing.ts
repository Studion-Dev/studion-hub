export type Project = {
	id: string;
	category: string;
	name: string;
	description: string;
	problem: string;
	solution: string;
	message: string;
};

export type Service = {
	title: string;
	tag: string;
	description: string;
};

export type ProcessStep = {
	title: string;
	tag: string;
	description: string;
};

export type PackageId = 'starter' | 'professional' | 'premium';

export type PackageItem = {
	id: PackageId;
	name: string;
	kicker: string;
	description: string;
	price: number;
	normalPrice: number;
	badge: string;
	highlighted: boolean;
	features: string[];
	excludedFeatures: string[];
	ctaLabel: string;
	message: string;
};

export type FaqItem = {
	question: string;
	answer: string;
};

export type LandingContent = {
	seo: {
		title: string;
		description: string;
	};
	whatsapp: {
		number: string;
		defaultMessage: string;
	};
	nav: {
		portfolio: string;
		services: string;
		process: string;
		pricing: string;
		about: string;
		contact: string;
		cta: string;
	};
	hero: {
		title: string;
		titleHighlight: string;
		subtitle: string;
		reassurance: string;
		availability: string;
		primaryCta: string;
		secondaryCta: string;
		chips: string[];
	};
	stats: {
		label: string;
		title: string;
		subtitle: string;
		items: { value: string; label: string }[];
	};
	projects: {
		label: string;
		title: string;
		subtitle: string;
		ctaLabel: string;
		cardLabel: string;
		items: Project[];
	};
	services: {
		label: string;
		title: string;
		titleAccent: string;
		subtitle: string;
		items: Service[];
		customTitle: string;
		customText: string;
		customCta: string;
		customMessage: string;
	};
	process: {
		label: string;
		title: string;
		titleAccent: string;
		subtitle: string;
		steps: ProcessStep[];
	};
	packages: {
		label: string;
		title: string;
		subtitle: string;
		priceNote: string;
		note: string;
		slots: {
			total: number;
			taken: number;
			label: string;
			endsAt: string;
		};
		items: PackageItem[];
		customTitle: string;
		customText: string;
		customCta: string;
		customMessage: string;
	};
	about: {
		label: string;
		title: string;
		titleAccent: string;
		lead: string;
		cardTitle: string;
		paragraphs: string[];
		points: { title: string; description: string }[];
		statValue: string;
		statLabel: string;
		availability: string;
	};
	faq: {
		label: string;
		title: string;
		subtitle: string;
		items: FaqItem[];
	};
	contact: {
		label: string;
		title: string;
		titleAccent: string;
		text: string;
		ctaLabel: string;
		message: string;
		whatsappDisplay: string;
		instagramLabel: string;
		instagramUrl: string;
		facebookLabel: string;
		facebookUrl: string;
	};
	footer: {
		tagline: string;
		status: string;
		note: string;
	};
};

export const defaultLandingContent: LandingContent = {
	seo: {
		title: 'Studion Web — Website Profesional, Kencang & Siap Online',
		description:
			'Jasa pembuatan website custom untuk bisnis: landing page, company profile, dan katalog. Cepat, SEO dasar, mobile-first, dan langsung ke WhatsApp.',
	},
	whatsapp: {
		number: '628982177722',
		defaultMessage: 'Halo Studion Web, saya mau konsultasi proyek website.',
	},
	nav: {
		portfolio: 'Portofolio',
		services: 'Layanan',
		process: 'Proses',
		pricing: 'Harga',
		about: 'Tentang',
		contact: 'Kontak',
		cta: 'Konsultasi WA',
	},
	hero: {
		title: 'Katalog online,',
		titleHighlight: 'orderan rapi masuk WhatsApp',
		subtitle:
			'Pelanggan bisa menemukan dan memilih produk dengan mudah dalam satu halaman, lalu lanjut ke WhatsApp dengan pesanan yang sudah tertata. Tampilannya mengikuti brand tokomu.',
		reassurance: 'Konsultasi awal gratis. Scope, harga, dan timeline dibahas terbuka.',
		availability: 'Katalog online untuk florist',
		primaryCta: 'Konsultasi gratis via WA',
		secondaryCta: 'Lihat portofolio',
		chips: ['Katalog satu link', 'Pesan rapi ke WA', 'Sesuai brand toko', 'Ramah di HP'],
	},
	stats: {
		label: 'Florist telah online',
		title: 'Sudah dipakai toko bunga yang rapi mengatur katalognya.',
		subtitle:
			'Beberapa toko bunga sudah memakai katalog online ini untuk memajang buket dan menerima pesanan lewat WhatsApp.',
		items: [
			{ value: '10+', label: 'Proyek selesai' },
			{ value: '4', label: 'Langkah mudah' },
			{ value: '3+', label: 'Pilihan paket' },
		],
	},
	projects: {
		label: 'Toko florist pilihan',
		title: 'Lihat katalog toko bunga yang sudah jadi.',
		subtitle:
			'Setiap contoh dibuat dengan warna dan logo masing-masing toko. Pelanggan bisa memilih produk, lalu lanjut ke WhatsApp dengan pesanan yang sudah rapi.',
		ctaLabel: 'Lihat detail proyek',
		cardLabel: 'Florist · Katalog · Pesan WA',
		items: [
			{
				id: 'kembara',
				category: 'Travel',
				name: 'Kembara Nusantara Travel',
				description:
					'Menata paket open trip dan itinerary dalam satu alur yang rapi, sehingga calon wisatawan bisa membandingkan pilihan dan langsung menghubungi tim.',
				problem: 'Info paket wisata tercecer',
				solution: 'Katalog open trip terstruktur',
				message:
					'Halo Studion Web, saya lihat proyek Kembara Nusantara Travel di portfolio. Saya mau buat website serupa untuk bisnis saya.',
			},
			{
				id: 'dearme',
				category: 'Florist',
				name: 'Dearme Petals',
				description:
					'Naik kelas dari link bio sederhana menjadi website utuh yang menampilkan katalog bunga artifisial, cerita brand, dan alur pemesanan yang jelas.',
				problem: 'Terbatas di format Linktree',
				solution: 'Website brand eksklusif',
				message:
					'Halo Studion Web, saya lihat proyek Dearme Petals di portfolio. Saya mau buat website serupa untuk bisnis saya.',
			},
			{
				id: 'space-craft',
				category: 'Interior',
				name: 'Space Craft Studio',
				description:
					'Memperkenalkan layanan desain interior untuk apartemen studio lewat halaman yang menonjolkan contoh ruang, kalkulator estimasi, dan jadwal survei.',
				problem: 'Portofolio interior sulit diakses',
				solution: 'Landing page + kalkulator biaya',
				message:
					'Halo Studion Web, saya lihat proyek Space Craft Studio di portfolio. Saya mau buat website serupa untuk bisnis saya.',
			},
			{
				id: 'nusa-selera',
				category: 'Catering',
				name: 'Nusa Selera Catering',
				description:
					'Menyatukan paket katering, galeri hidangan, dan alur reservasi dalam satu halaman elegan agar calon klien mudah melihat kesesuaian menu.',
				problem: 'Menu & layanan tersebar',
				solution: 'Company profile catering',
				message:
					'Halo Studion Web, saya lihat proyek Nusa Selera Catering di portfolio. Saya mau buat website serupa untuk bisnis saya.',
			},
			{
				id: 'rosenufa',
				category: 'Florist',
				name: 'Rosenufa Florist',
				description:
					'Menata etalase buket dan bunga papan agar pelanggan dapat memilih berdasarkan jenis acara dengan mudah, lengkap dengan ulasan pelanggan.',
				problem: 'Katalog gambar berantakan',
				solution: 'Katalog visual rapi & terstruktur',
				message:
					'Halo Studion Web, saya lihat proyek Rosenufa Florist di portfolio. Saya mau buat website serupa untuk bisnis saya.',
			},
			{
				id: 'blooms-craft',
				category: 'Florist',
				name: 'Blooms and Craft',
				description:
					'Membangun etalase digital untuk rangkaian bunga segar dan dried flowers buatan tangan, dengan alur pesan langsung ke WhatsApp dan informasi same-day delivery.',
				problem: 'Brand belum punya etalase digital',
				solution: 'Landing page artisanal florist',
				message:
					'Halo Studion Web, saya lihat proyek Blooms and Craft di portfolio. Saya mau buat website serupa untuk bisnis saya.',
			},
			{
				id: 'crown-floral',
				category: 'Florist',
				name: 'Crown Floral Corporate',
				description:
					'Menampilkan layanan karangan bunga papan dan event perusahaan secara profesional, didukung informasi invoice, faktur pajak, dan SLA pengiriman.',
				problem: 'Kebutuhan B2B butuh kredibilitas',
				solution: 'Website corporate florist',
				message:
					'Halo Studion Web, saya lihat proyek Crown Floral Corporate di portfolio. Saya mau buat website serupa untuk bisnis saya.',
			},
			{
				id: 'aura-fleur',
				category: 'Florist',
				name: 'Aura Fleur',
				description:
					'Menghadirkan pengalaman visual mewah untuk layanan florist haute couture, lengkap dengan koleksi pilihan, konsultasi bespoke, dan bukti kepuasan klien.',
				problem: 'Kesan premium belum tersampaikan',
				solution: 'Website haute couture florist',
				message:
					'Halo Studion Web, saya lihat proyek Aura Fleur di portfolio. Saya mau buat website serupa untuk bisnis saya.',
			},
		],
	},
	services: {
		label: 'Solusi untuk florist',
		title: 'Katalog rapi,',
		titleAccent: 'orderan jelas.',
		subtitle:
			'Bukan sekadar tampilan cantik. Setiap bagian dibuat supaya pelanggan lebih mudah memilih dan owner tidak perlu lagi mengulang jawaban yang sama.',
		items: [
			{
				title: 'Semua produk dalam satu link',
				tag: 'Mudah dicari',
				description:
					'Pelanggan tidak perlu lagi membuka PDF atau mencari harga di chat lama. Semua buket ada di satu halaman, bisa difilter per kategori.',
			},
			{
				title: 'Tampilan mengikuti toko kamu',
				tag: 'Sesuai brand',
				description:
					'Warna, logo, dan gaya foto disesuaikan dengan toko kamu, bukan tampilan template yang dipakai banyak toko lain.',
			},
			{
				title: 'Pesanan langsung masuk WA dengan format jelas',
				tag: 'Pesan rapi',
				description:
					'Setiap tombol pesan membawa nama produk dan harga ke WhatsApp, jadi pelanggan tidak lupa menulis detail penting.',
			},
			{
				title: 'Nyaman dibuka dari bio Instagram',
				tag: 'Ramah di HP',
				description:
					'Pelanggan yang membuka dari HP langsung melihat katalog tanpa harus zoom atau scroll berlebihan.',
			},
		],
		customTitle: 'Butuh fitur custom atau integrasi khusus?',
		customText: 'Scope bisa disesuaikan dengan alur bisnis dan kebutuhan brand Anda.',
		customCta: 'Diskusi kebutuhan web',
		customMessage:
			'Halo Studion Web, saya butuh website dengan fitur custom. Boleh diskusi kebutuhannya?',
	},
	process: {
		label: 'Langkah mudah',
		title: 'Empat langkah,',
		titleAccent: 'katalog siap dipakai',
		subtitle:
			'Tidak perlu paham teknis. Kamu cukup kirim logo, foto produk, dan informasi bisnis, sisanya kami yang kerjakan.',
		steps: [
			{
				tag: 'Mulai dari WA',
				title: 'Kirim logo dan katalog',
				description:
					'Kirim logo, foto buket, dan daftar harga, bisa dalam bentuk PDF atau foto biasa. Kami bantu rapikan dari bahan yang sudah kamu punya.',
			},
			{
				tag: 'Warna & logo',
				title: 'Tampilan disesuaikan brand',
				description:
					'Kami susun tampilan dengan warna dan gaya toko kamu, lalu kamu lihat hasil awalnya sebelum lanjut.',
			},
			{
				tag: 'Sesuai paket',
				title: 'Revisi sesuai kebutuhan',
				description:
					'Kamu bisa minta perubahan sesuai jatah revisi di paket yang kamu pilih, misalnya ganti foto atau harga.',
			},
			{
				tag: 'Langsung dipakai',
				title: 'Siap dibagikan',
				description:
					'Setelah kamu setuju, link katalog siap dipasang di bio Instagram, dibagikan ke pelanggan, dan dipakai untuk menerima pesanan WA.',
			},
		],
	},
	packages: {
		label: 'Harga',
		title: 'Investasi tepat untuk pertumbuhan bisnis.',
		subtitle:
			'Transparan tanpa biaya tersembunyi. Pilih paket yang paling sesuai, lalu diskusikan detailnya.',
		priceNote: 'sekali bayar',
		note: 'Semua paket bisa didiskusikan sesuai kebutuhan. Detail scope dibahas sebelum proyek dimulai.',
		slots: {
			total: 10,
			taken: 0,
			label: 'Kuota harga promo',
			endsAt: '',
		},
		items: [
			{
				id: 'starter',
				name: 'Starter',
				kicker: 'Kebutuhan dasar',
				description: 'Solusi hemat untuk profil bisnis dasar yang simpel dan cepat tayang.',
				price: 800000,
				normalPrice: 800000,
				badge: '',
				highlighted: false,
				features: [
					'Basic domain (1 tahun pertama)',
					'Hosting shared',
					'1 halaman utama + 1 halaman detail',
					'SSL & keamanan website',
					'Responsive design (HP & desktop)',
					'WhatsApp direct CTA',
					'1x revisi layout & konten',
					'Garansi maintenance 7 hari',
				],
				excludedFeatures: [
					'Custom domain (.com / .id)',
					'Bantuan copywriting',
					'Basic SEO & Google Search Console',
					'Form booking otomatis ke WA',
				],
				ctaLabel: 'Pilih Starter',
				message: 'Halo Studion Web, saya tertarik dengan paket Starter.',
			},
			{
				id: 'professional',
				name: 'Professional',
				kicker: 'Paling ideal',
				description:
					'Untuk membangun kepercayaan brand, lengkap dengan domain resmi dan optimasi dasar.',
				price: 1200000,
				normalPrice: 1200000,
				badge: 'Best value',
				highlighted: true,
				features: [
					'Custom domain (.com / .id) aktif 1 tahun',
					'Hosting shared',
					'3 halaman utama + halaman detail',
					'SSL & keamanan website',
					'Responsive design (HP & desktop)',
					'WhatsApp direct CTA',
					'Custom design sesuai branding',
					'Bantuan copywriting persuasif',
					'Basic SEO & setup Google Search Console',
					'2x revisi layout & konten',
					'Garansi maintenance 14 hari',
					'Form booking otomatis ke WA',
				],
				excludedFeatures: [
					'Integrasi Google Maps',
					'Custom design interaktif & animasi',
					'Garansi maintenance 30 hari',
				],
				ctaLabel: 'Pilih Professional',
				message: 'Halo Studion Web, saya tertarik dengan paket Professional.',
			},
			{
				id: 'premium',
				name: 'Premium',
				kicker: 'Fitur & tampilan maksimal',
				description:
					'Paket lengkap untuk performa maksimal, siap ditemukan di Google, dengan prioritas penuh.',
				price: 1900000,
				normalPrice: 1900000,
				badge: '',
				highlighted: false,
				features: [
					'Custom domain (.com / .id) aktif 1 tahun',
					'Hosting',
					'Hingga 5 halaman utama + halaman detail',
					'SSL & keamanan website',
					'Responsive design (HP & desktop)',
					'WhatsApp direct CTA',
					'Custom design interaktif & animasi halus',
					'Copywriting lengkap & mendalam',
					'Basic SEO & setup Google Search Console',
					'Integrasi peta lokasi (Google Maps)',
					'Form booking / pemesanan otomatis ke WA',
					'3x revisi layout & konten',
					'Garansi maintenance 30 hari',
				],
				excludedFeatures: [],
				ctaLabel: 'Pilih Premium',
				message: 'Halo Studion Web, saya tertarik dengan paket Premium.',
			},
		],
		customTitle: 'Punya alokasi anggaran spesifik?',
		customText:
			'Scope fitur bisa disesuaikan dengan kebutuhan dan budget yang Anda siapkan. Diskusikan dulu, tidak harus langsung mulai.',
		customCta: 'Chat custom website',
		customMessage:
			'Halo Studion Web, saya ingin diskusi penawaran custom sesuai budget yang saya siapkan.',
	},
	about: {
		label: 'Tentang katalog ini',
		title: 'Katalog sederhana',
		titleAccent: 'untuk toko bunga yang ingin rapi',
		lead:
			'Kami bantu florist baru dan menengah punya tampilan online yang jelas, tanpa perlu paham teknologi. Pelanggan lebih mudah memilih, dan kamu tetap menerima pesanan lewat WhatsApp seperti biasa.',
		cardTitle: 'Aset digital terbaik dimulai dari fondasi yang tepat.',
		paragraphs: [
			'Banyak UMKM dan brand independen kesulitan berkembang karena website lambat, memakai template pasaran, atau alur transaksinya ribet.',
			'Studion Web menggabungkan estetika modern dengan performa kodingan yang rapi agar bisnis Anda terlihat kredibel dan siap bersaing.',
		],
		points: [
			{
				title: 'Dibuat untuk toko bunga',
				description:
					'Dari susunan produk sampai tombol pesan, semuanya disiapkan untuk florist yang masih terima pesanan lewat WhatsApp.',
			},
			{
				title: 'Pesanan tetap lewat WhatsApp',
				description:
					'Tidak ada sistem pembayaran online atau dashboard yang harus dipelajari. Kamu tetap terima dan atur pesanan di WA.',
			},
			{
				title: 'Harga jelas sejak awal',
				description:
					'Semua biaya dan jumlah revisi sudah tertulis di halaman harga sebelum kamu memutuskan.',
			},
		],
		statValue: '100%',
		statLabel: 'Tampilan sesuai brand tokomu',
		availability: 'Khusus florist dan toko bunga.',
	},
	faq: {
		label: 'FAQ',
		title: 'Pertanyaan yang sering muncul.',
		subtitle: 'Informasi seputar proses pengerjaan dan ketentuan proyek.',
		items: [
			{
				question: 'Apa bedanya dengan Linktree atau katalog PDF?',
				answer:
					'Pelanggan bisa dengan mudah melihat semua produk dalam satu halaman, tapi setiap produk punya tombol pesan yang langsung membuka WhatsApp dengan nama produk dan harga sudah tertulis. Pesanan tetap diterima dan diproses lewat WA.',
			},
			{
				question: 'Apakah pelanggan harus daftar akun atau bayar lewat aplikasi?',
				answer:
					'Tidak. Pelanggan cukup membuka link, memilih produk, lalu lanjut ke WhatsApp. Pembayaran tetap lewat QRIS toko atau transfer seperti biasa.',
			},
			{
				question: 'Kalau produk saya lebih dari batas paket, bagaimana?',
				answer:
					'Kamu bisa menambah produk dengan membeli tambahan batas produk, atau naik ke paket yang lebih tinggi. Detailnya bisa didiskusikan saat konsultasi.',
			},
			{
				question: 'Apakah saya bisa mengganti harga atau foto produk sendiri?',
				answer:
					'Perubahan kecil seperti harga dan foto bisa kamu minta kepada kami sesuai jatah revisi di paketmu. Untuk perubahan di luar jatah revisi, bisa dibeli tambahan.',
			},
			{
				question: 'Apa saja yang tidak termasuk dalam harga?',
				answer:
					'Custom domain .com, sistem catatan order, kelola katalog, tambahan revisi, dan tambahan produk. Semuanya bisa ditambahkan terpisah jika dibutuhkan.',
			},
		],
	},
	contact: {
		label: 'Mulai pesan katalog',
		title: 'Mau katalog',
		titleAccent: 'yang rapi untuk tokomu?',
		text: 'Tanyakan apa saja lewat WhatsApp. Kami bantu cek kebutuhan toko kamu dan kasih saran paket yang paling pas.',
		ctaLabel: 'Konsultasi via WhatsApp',
		message: 'Halo Studion Web, saya ingin diskusi proyek website.',
		whatsappDisplay: '+62 898-2177-722',
		instagramLabel: '@dion.site',
		instagramUrl: 'https://instagram.com/dion.site',
		facebookLabel: 'Studion Web',
		facebookUrl: 'https://facebook.com/share/19gvqjN5kq/',
	},
	footer: {
		tagline: 'Tailor-made web development untuk bisnis yang ingin tampil kredibel.',
		status: 'Available for new projects',
		note: 'Built with Astro & Tailwind.',
	},
};
