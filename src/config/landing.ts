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
		eyebrow: string;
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
		title: string;
		subtitle: string;
		projectsLabel: string;
		servicesLabel: string;
		packagesLabel: string;
	};
	projects: {
		label: string;
		title: string;
		subtitle: string;
		ctaLabel: string;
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
		eyebrow: 'Studion Web — Agency Website Development',
		title: 'Website profesional.',
		titleHighlight: 'Kencang & siap online.',
		subtitle:
			'Membantu business owner memiliki website kustom yang cepat, elegan, dan dirancang untuk meningkatkan kepercayaan calon pelanggan.',
		reassurance: 'Konsultasi awal gratis. Scope, harga, dan timeline dibahas terbuka.',
		availability: 'Menerima project landing page & company profile baru bulan ini.',
		primaryCta: 'Konsultasi gratis via WA',
		secondaryCta: 'Lihat portofolio',
		chips: ['High performance', 'Basic SEO ready', 'Mobile responsive', 'Astro + Tailwind'],
	},
	stats: {
		title: 'Dipercaya oleh bisnis dari berbagai niche.',
		subtitle:
			'Delapan proyek pilihan yang dirancang untuk travel, florist, interior, dan catering.',
		projectsLabel: 'Proyek pilihan',
		servicesLabel: 'Layanan',
		packagesLabel: 'Paket',
	},
	projects: {
		label: 'Selected works',
		title: 'Karya pilihan.',
		subtitle:
			'Kumpulan website yang dirancang untuk memperkuat kehadiran digital dan meningkatkan kepercayaan bisnis.',
		ctaLabel: 'Lihat detail proyek',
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
		label: 'Layanan',
		title: 'Value & solusi',
		titleAccent: 'yang Anda dapat.',
		subtitle:
			'Bukan sekadar website cantik, tapi aset digital yang dirancang untuk performa dan konversi bisnis.',
		items: [
			{
				title: 'Super fast loading',
				tag: 'Performance',
				description:
					'Dibangun di atas Astro agar halaman ringan, cepat dibuka, dan nyaman dipakai dari HP.',
			},
			{
				title: 'Custom UI/UX design',
				tag: 'Eksklusif',
				description:
					'Desain dibuat mengikuti branding bisnis Anda, bukan template pasaran yang dipakai banyak orang.',
			},
			{
				title: 'Basic SEO optimized',
				tag: 'Google ready',
				description:
					'Struktur HTML semantik, meta tags, dan Open Graph agar website lebih mudah ditemukan dan dibagikan.',
			},
			{
				title: 'Direct WhatsApp CTA',
				tag: 'Sales ready',
				description:
					'Tombol dan form diarahkan langsung ke WhatsApp bisnis untuk mempercepat respons calon klien.',
			},
		],
		customTitle: 'Butuh fitur custom atau integrasi khusus?',
		customText: 'Scope bisa disesuaikan dengan alur bisnis dan kebutuhan brand Anda.',
		customCta: 'Diskusi kebutuhan web',
		customMessage:
			'Halo Studion Web, saya butuh website dengan fitur custom. Boleh diskusi kebutuhannya?',
	},
	process: {
		label: 'Proses kerja',
		title: 'Proses kerja',
		titleAccent: 'terstruktur',
		subtitle:
			'Tanpa ribet. Empat langkah jelas untuk membawa ide bisnis Anda menjadi website yang siap tayang.',
		steps: [
			{
				tag: 'Orientasi',
				title: 'Diskusi & kebutuhan',
				description:
					'Diskusi via WhatsApp untuk menggali tujuan bisnis, gaya desain, dan fitur utama yang wajib ada.',
			},
			{
				tag: 'Visualisasi brand',
				title: 'Desain & layout',
				description:
					'Perancangan tata letak visual yang mengutamakan kenyamanan pengunjung dan alur konversi.',
			},
			{
				tag: 'Eksekusi',
				title: 'Development & coding',
				description:
					'Website dibangun dari tampilan responsif sampai tombol dan formulir yang berfungsi dengan lancar.',
			},
			{
				tag: 'Siap tayang',
				title: 'Uji coba & launching',
				description:
					'Anda mencoba langsung websitenya. Setelah detail dirapikan, website resmi dirilis.',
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
		label: 'Tentang Studion Web',
		title: 'Solusi simpel',
		titleAccent: 'untuk bisnis Anda',
		lead:
			'Kami hadir untuk memotong alur rumit pembuatan website. Pendekatan kami personal, langsung ke poin, dan berfokus penuh pada hasil akhir bisnis Anda.',
		cardTitle: 'Aset digital terbaik dimulai dari fondasi yang tepat.',
		paragraphs: [
			'Banyak UMKM dan brand independen kesulitan berkembang karena website lambat, memakai template pasaran, atau alur transaksinya ribet.',
			'Studion Web menggabungkan estetika modern dengan performa kodingan yang rapi agar bisnis Anda terlihat kredibel dan siap bersaing.',
		],
		points: [
			{
				title: 'Fokus konversi bisnis',
				description: 'Website dibentuk agar calon klien mudah memahami layanan dan menghubungi Anda.',
			},
			{
				title: 'Transparan tanpa hidden fee',
				description: 'Semua biaya dan kustomisasi dibahas tuntas di awal sebelum proyek dimulai.',
			},
		],
		statValue: '100%',
		statLabel: 'Tailor-made & performance driven',
	},
	faq: {
		label: 'FAQ',
		title: 'Pertanyaan yang sering muncul.',
		subtitle: 'Informasi seputar proses pengerjaan dan ketentuan proyek.',
		items: [
			{
				question: 'Apakah harga sudah termasuk domain dan hosting?',
				answer:
					'Sudah. Semua paket mencakup setup hosting dan bantuan konfigurasi domain sesuai paket yang dipilih, tanpa biaya tersembunyi.',
			},
			{
				question: 'Berapa lama proses pengerjaan websitenya?',
				answer:
					'Rata-rata 3–7 hari kerja, tergantung kelengkapan materi dan kompleksitas paket yang dipilih.',
			},
			{
				question: 'Bagaimana kalau saya punya alokasi anggaran khusus?',
				answer:
					'Bisa didiskusikan. Scope fitur dapat disesuaikan dengan anggaran yang Anda siapkan.',
			},
			{
				question: 'Berapa kali revisi yang saya dapat?',
				answer:
					'Starter 1x, Professional 2x, dan Premium 3x revisi layout & konten sesuai detail paket.',
			},
		],
	},
	contact: {
		label: 'Mulai proyek',
		title: 'Mari buat',
		titleAccent: 'website impian',
		text: 'Punya pertanyaan atau ingin diskusi awal? Hubungi kami lewat WhatsApp atau media sosial.',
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
