import type {
  FaqItem,
  PortfolioProject,
  PricingPackage,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '@/src/types';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'default',
  brand_name: 'ELQAVERE',
  brand_descriptor: 'DIGITAL STUDIO',
  tagline: 'Merancang Pengalaman Digital yang Bermakna.',
  brand_description:
    'ELQAVERE adalah studio digital independen yang membantu bisnis membangun kredibilitas serta menyederhanakan interaksi pelanggan melalui website yang strategis, estetis, dan fungsional.',
  whatsapp_display: '082133921190',
  whatsapp_number: '6282133921190',
  instagram_handle: '@elqavere.studio',
  instagram_url: 'https://instagram.com/elqavere.studio',
  email: 'hello@elqavere.studio',
  location: 'Indonesia · Melayani Klien Secara Remote & Nasional',
  footer_note: 'Studio digital independen untuk website dan sistem bisnis yang dirancang khusus.',
  seo_title: 'ELQAVERE Digital Studio — Merancang Pengalaman Digital yang Bermakna',
  seo_description:
    'Pengembangan website khusus, desain UI/UX, e-commerce, sistem reservasi, dan aplikasi web bisnis.',
  logo_url: null,
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-landing',
    slug: 'landing-page',
    title: 'Landing Page',
    short_description:
      'Halaman tunggal yang terarah untuk menyampaikan nilai penawaran secara jernih dan mendorong pengunjung menghubungi bisnis Anda.',
    description:
      'Dirancang untuk peluncuran produk, personal branding, maupun kampanye khusus yang membutuhkan tipografi rapi, waktu muat cepat, dan alur konversi yang jelas tanpa gangguan visual.',
    benefits: [
      'Alur narasi yang jelas dari proposisi nilai hingga ajakan konsultasi',
      'Pengalaman baca mobile-first yang ringan dan cepat dibuka',
      'Integrasi langsung ke formulir pemesanan dan WhatsApp',
    ],
    features: [
      'Tata letak responsif khusus',
      'Penyusunan struktur copywriting editorial',
      'Animasi scroll yang halus dan ringan',
      'Tombol konsultasi & pemesanan WhatsApp',
      'Pengaturan metadata SEO dasar',
    ],
    complexity: 'Essential',
    starting_price_note: 'Estimasi sesuai ruang lingkup',
    image_key: 'webLanding',
    is_active: true,
    display_order: 1,
  },
  {
    id: 'srv-company-profile',
    slug: 'company-profile',
    title: 'Company Profile',
    short_description:
      'Website multi-halaman yang merepresentasikan kredibilitas, kapabilitas, dan identitas perusahaan Anda dengan tenang dan berkelas.',
    description:
      'Ideal bagi studio, firma konsultan, klinik, dan perusahaan yang sedang berkembang untuk memiliki pusat informasi digital yang mencerminkan standar profesional kerja mereka.',
    benefits: [
      'Membangun kepercayaan dengan calon klien maupun mitra bisnis',
      'Navigasi terstruktur untuk layanan, portofolio, dan kontak',
      'Arsitektur konten fleksibel yang mudah dikembangkan',
    ],
    features: [
      'Hingga 6 halaman dirancang khusus',
      'Opsi CMS atau dashboard admin untuk edit konten',
      'Arsip portofolio atau proyek interaktif',
      'Formulir pertanyaan dengan validasi lengkap',
      'Standar performa dan aksesibilitas modern',
    ],
    complexity: 'Standard',
    starting_price_note: 'Estimasi sesuai ruang lingkup',
    image_key: 'webCompany',
    is_active: true,
    display_order: 2,
  },
  {
    id: 'srv-product-catalog',
    slug: 'product-catalog',
    title: 'Katalog Produk',
    short_description:
      'Katalog digital terkurasi untuk menampilkan koleksi, spesifikasi, dan varian produk dengan tautan pemesanan langsung.',
    description:
      'Cocok bagi merek yang berjualan melalui konsultasi, grosir, atau pemesanan WhatsApp dan ingin produk mereka tampil dengan penyajian editorial yang bersih.',
    benefits: [
      'Pengelompokan kategori rapi dengan filter dan pencarian cepat',
      'Menonjolkan detail material dan fotografi produk secara elegan',
      'Menghubungkan penelusuran langsung ke pemesanan WhatsApp',
    ],
    features: [
      'Filter kategori & halaman detail produk',
      'Dukungan galeri multi-foto',
      'Pemesanan WhatsApp per produk',
      'Opsi pengelolaan katalog melalui admin',
    ],
    complexity: 'Standard',
    starting_price_note: 'Estimasi sesuai ruang lingkup',
    image_key: 'webLinen',
    is_active: true,
    display_order: 3,
  },
  {
    id: 'srv-restaurant-coffee',
    slug: 'restaurant-coffee-shop-website',
    title: 'Website Restoran & Coffee Shop',
    short_description:
      'Website hospitality yang menampilkan atmosfer ruang, menu digital terstruktur, lokasi, dan reservasi meja yang mudah.',
    description:
      'Membawa kehangatan ruang makan atau roastery Anda ke dunia digital melalui perpaduan fotografi, menu musiman yang mudah dibaca di ponsel, dan akses reservasi cepat.',
    benefits: [
      'Menyampaikan karakter dan suasana venue secara akurat',
      'Memudahkan tamu melihat menu, jam buka, dan alamat dari ponsel',
      'Mendukung permintaan reservasi meja maupun acara privat',
    ],
    features: [
      'Tata letak menu digital berkategori',
      'Alur reservasi / pertanyaan via WhatsApp',
      'Galeri suasana dan kisah tempat',
      'Integrasi peta & jam operasional',
    ],
    complexity: 'Standard',
    starting_price_note: 'Estimasi sesuai ruang lingkup',
    image_key: 'webHospitality',
    is_active: true,
    display_order: 4,
  },
  {
    id: 'srv-beauty-treatment',
    slug: 'beauty-treatment-website',
    title: 'Website Beauty & Treatment',
    short_description:
      'Ruang digital yang tenang dan meyakinkan untuk klinik estetika, skincare atelier, serta layanan perawatan tubuh.',
    description:
      'Dirancang untuk menjelaskan jenis perawatan secara jelas, membangun rasa aman bagi calon pasien, dan merapikan alur pengajuan jadwal konsultasi.',
    benefits: [
      'Membangun kepercayaan sebelum klien berkunjung ke klinik',
      'Menampilkan daftar perawatan, durasi, dan persiapan secara transparan',
      'Mengurangi pertanyaan berulang lewat formulir jadwal terstruktur',
    ],
    features: [
      'Direktori perawatan beserta detail lengkap',
      'Alur pengajuan jadwal konsultasi',
      'Profil praktisi dan suasana ruang perawatan',
      'Bagian FAQ interaktif untuk pertanyaan umum',
    ],
    complexity: 'Standard',
    starting_price_note: 'Estimasi sesuai ruang lingkup',
    image_key: 'webSkincare',
    is_active: true,
    display_order: 5,
  },
  {
    id: 'srv-ecommerce',
    slug: 'ecommerce-website',
    title: 'Website E-Commerce',
    short_description:
      'Toko online lengkap dengan manajemen produk, keranjang belanja, pelacakan pesanan, serta integrasi checkout.',
    description:
      'Menggabungkan tampilan toko berestetika tinggi dengan kendali operasional praktis bagi tim Anda dalam mengelola stok dan pesanan pelanggan.',
    benefits: [
      'Pengalaman belanja nyaman di desktop maupun smartphone',
      'Alur checkout ringkas untuk meminimalkan pembatalan',
      'Pengelolaan produk dan status pesanan terpusat di dashboard',
    ],
    features: [
      'Varian produk, keranjang & alur checkout',
      'Panel admin manajemen pesanan',
      'Integrasi notifikasi pelanggan',
      'Pengaturan status stok produk',
      'Integrasi payment gateway (disesuaikan kebutuhan)',
    ],
    complexity: 'Advanced',
    starting_price_note: 'Penawaran khusus',
    image_key: 'webEcommerce',
    is_active: true,
    display_order: 6,
  },
  {
    id: 'srv-booking',
    slug: 'booking-reservation-system',
    title: 'Sistem Booking & Reservasi',
    short_description:
      'Sistem penjadwalan khusus untuk memudahkan pemesanan slot bagi bisnis hospitality, klinik, maupun jasa profesional.',
    description:
      'Hindari jadwal bentrok dan percakapan manual yang panjang melalui pemilihan tanggal dan jam terstruktur, kode referensi reservasi, serta rekap admin yang rapi.',
    benefits: [
      'Memberi kejelasan jadwal yang tersedia bagi pelanggan',
      'Mencatat kebutuhan reservasi secara lengkap sejak awal',
      'Memudahkan tim memantau dan mengonfirmasi agenda harian',
    ],
    features: [
      'Pemilih tanggal, jam & jenis layanan',
      'Pembuatan kode referensi reservasi otomatis',
      'Konfirmasi dan pembaruan status dari admin',
      'Notifikasi terintegrasi WhatsApp & email',
    ],
    complexity: 'Advanced',
    starting_price_note: 'Penawaran khusus',
    image_key: 'webBooking',
    is_active: true,
    display_order: 7,
  },
  {
    id: 'srv-custom-app',
    slug: 'custom-web-application',
    title: 'Aplikasi Web Khusus',
    short_description:
      'Aplikasi berbasis browser yang dirancang khusus mengikuti alur kerja dan kebutuhan data bisnis Anda.',
    description:
      'Ketika template standar tidak lagi memadai, kami merancang dan membangun aplikasi web terstruktur dengan React, TypeScript, dan basis data relasional.',
    benefits: [
      'Sepenuhnya mengikuti proses operasional internal bisnis',
      'Sistem login dan pembatasan akses berbasis peran yang aman',
      'Struktur kode modular untuk pengembangan jangka panjang',
    ],
    features: [
      'Analisis kebutuhan & perancangan basis data',
      'Kontrol akses berbasis peran (RBAC)',
      'Alur kerja interaktif khusus',
      'Integrasi API & layanan pihak ketiga',
    ],
    complexity: 'Enterprise',
    starting_price_note: 'Penawaran khusus',
    image_key: 'webDashboard',
    is_active: true,
    display_order: 8,
  },
  {
    id: 'srv-crm-dashboard',
    slug: 'crm-admin-dashboard',
    title: 'CRM & Admin Dashboard',
    short_description:
      'Antarmuka manajemen internal untuk mengelola prospek, klien, progres proyek, konten website, dan hak akses tim.',
    description:
      'Gantikan spreadsheet yang terpisah dengan satu ruang kerja tenang tempat tim Anda memantau prospek masuk, mengelola portofolio, dan mengekspor laporan.',
    benefits: [
      'Menyatukan data prospek, klien, dan catatan internal',
      'Memantau status pengerjaan, tenggat waktu, dan penanggung jawab',
      'Dilengkapi pencarian, filter, riwayat aktivitas, dan ekspor CSV',
    ],
    features: [
      'Pipeline manajemen prospek & klien',
      'Pelacakan progres proyek & log aktivitas',
      'Pengaturan hak akses sesuai peran tim',
      'Laporan visual & ekspor CSV',
    ],
    complexity: 'Enterprise',
    starting_price_note: 'Penawaran khusus',
    image_key: 'webDashboard',
    is_active: true,
    display_order: 9,
  },
];

export const DEFAULT_PORTFOLIO: PortfolioProject[] = [
  {
    id: 'port-maison-verre',
    slug: 'maison-verre-dining',
    title: 'Maison Verre Dining Room',
    category: 'Restaurant',
    project_label: 'Concept Project',
    summary:
      'Konsep website restoran fine dining dengan sajian menu musiman, fotografi suasana hangat, serta alur reservasi private dining yang terstruktur.',
    description:
      'Studi konsep internal untuk mengeksplorasi bagaimana tipografi serif yang tenang, latar warm ivory, dan ruang kosong proporsional dapat merepresentasikan pengalaman bersantap eksklusif.',
    challenge:
      'Banyak website restoran menyembunyikan informasi menu dan tombol reservasi di balik animasi berat atau elemen promosi yang berlebihan.',
    solution:
      'Menyusun ritme halaman satu kolom yang bersih untuk menu, dipadukan akses reservasi yang selalu mudah dijangkau melalui smartphone.',
    features: [
      'Tata letak menu musiman dengan keterangan diet',
      'Alur pertanyaan reservasi meja dan acara privat',
      'Galeri fotografi editorial dengan lazy loading',
      'Informasi jam operasional, dress code, dan lokasi',
    ],
    tech_notes: ['React & TypeScript', 'Tailwind CSS', 'Desain Mobile-First', 'Animasi Scroll'],
    cover_image_key: 'webHospitality',
    gallery_urls: [],
    live_demo_url: '',
    is_featured: true,
    is_published: true,
    display_order: 1,
  },
  {
    id: 'port-kora-roastery',
    slug: 'kora-coffee-atelier',
    title: 'Kora Coffee Atelier',
    category: 'Coffee Shop',
    project_label: 'Concept Project',
    summary:
      'Konsep specialty roastery dan coffee shop yang menyatukan cerita asal biji kopi, katalog retail, dan pemesanan langsung melalui WhatsApp.',
    description:
      'Eksplorasi retail hospitality modern—menyeimbangkan kehangatan fotografi travertine dan kayu walnut dengan penelusuran katalog single-origin yang ringkas.',
    challenge:
      'Roastery independen sering membutuhkan halaman profil kafe sekaligus jalur pemesanan biji kopi yang praktis tanpa proses checkout yang rumit.',
    solution:
      'Mengintegrasikan katalog roast singkat lengkap dengan profil rasa dan tombol pemesanan WhatsApp otomatis di samping panduan seduh dan lokasi kafe.',
    features: [
      'Katalog biji kopi dengan informasi origin & tasting notes',
      'Pemesanan langsung via WhatsApp dengan ringkasan produk',
      'Menu kafe, jadwal buka, dan panduan lokasi',
      'Struktur katalog siap dikelola lewat dashboard admin',
    ],
    tech_notes: ['React & TypeScript', 'Grid Responsif', 'Integrasi WhatsApp', 'Optimasi Gambar'],
    cover_image_key: 'webRoastery',
    gallery_urls: [],
    live_demo_url: '',
    is_featured: true,
    is_published: true,
    display_order: 2,
  },
  {
    id: 'port-sorelle-atelier',
    slug: 'sorelle-botanical-clinic',
    title: 'Sorelle Botanical Sanctuary',
    category: 'Beauty & Treatment',
    project_label: 'Demo Project',
    summary:
      'Website klinik estetika dan perawatan botani yang dirancang untuk memberikan ketenangan, kejelasan prosedur, dan kemudahan pengajuan jadwal.',
    description:
      'Proyek demo yang menunjukkan bagaimana bisnis perawatan tubuh dan wajah dapat mengganti banner promosi padat dengan halaman editorial yang membangun kepercayaan.',
    challenge:
      'Calon klien klinik sering ragu memesan jadwal apabila informasi durasi perawatan, persiapan awal, dan estimasi sesi sulit ditemukan.',
    solution:
      'Menyajikan daftar perawatan berdasarkan kebutuhan kulit lengkap dengan durasi, panduan persiapan, akordeon FAQ, dan formulir pengajuan konsultasi.',
    features: [
      'Direktori perawatan berkategori beserta durasi sesi',
      'Formulir pengajuan jadwal konsultasi',
      'Bagian FAQ untuk pertanyaan umum calon pasien',
      'Galeri ruangan klinik responsif untuk mobile',
    ],
    tech_notes: ['React & TypeScript', 'Formulir Tervalidasi', 'Tipografi Editorial', 'Aset Ringan'],
    cover_image_key: 'webBooking',
    gallery_urls: [],
    live_demo_url: '',
    is_featured: true,
    is_published: true,
    display_order: 3,
  },
  {
    id: 'port-verdan-linen',
    slug: 'verdan-home-linen-commerce',
    title: 'Verdan Linen & Objects',
    category: 'E-Commerce',
    project_label: 'Concept Project',
    summary:
      'Konsep toko e-commerce perlengkapan rumah dan linen alami yang menonjolkan detail tekstur, katalog bersih, dan ringkasan pesanan yang sederhana.',
    description:
      'Dibuat untuk memperlihatkan bagaimana kartu produk yang tenang, margin yang lega, dan spesifikasi bahan yang jelas dapat meningkatkan keyakinan pembeli.',
    challenge:
      'Template toko online yang terlalu padat sering mengalihkan perhatian pengunjung dari kualitas material dan pengerjaan produk.',
    solution:
      'Menggunakan grid produk editorial dengan filter minimalis, kesiapan pilihan varian, serta alur ringkasan belanja yang langsung dipahami.',
    features: [
      'Filter koleksi berdasarkan kategori dan warna bahan',
      'Lembar detail material dan panduan perawatan',
      'Alur keranjang & ringkasan pesanan minimalis',
      'Siap dihubungkan dengan manajemen stok admin',
    ],
    tech_notes: ['React & TypeScript', 'Komponen Modular', 'Skema Supabase', 'UI Responsif'],
    cover_image_key: 'webLinen',
    gallery_urls: [],
    live_demo_url: '',
    is_featured: true,
    is_published: true,
    display_order: 4,
  },
  {
    id: 'port-alder-partners',
    slug: 'alder-advisory-profile',
    title: 'Alder Advisory Group',
    category: 'Company Profile',
    project_label: 'Concept Project',
    summary:
      'Konsep website profil perusahaan untuk firma konsultan independen, biro arsitektur, dan layanan penasihat profesional.',
    description:
      'Menitikberatkan pada wibawa tipografi, penyampaian kapabilitas yang ringkas, serta alur pertanyaan bisnis yang terhormat tanpa statistik berlebihan.',
    challenge:
      'Banyak firma konsultan tampil seragam ketika menggunakan template korporat standar dengan foto stok yang terasa kaku.',
    solution:
      'Struktur editorial dengan aksen hijau hutan gelap, penomoran bidang praktik, dan halaman konsultasi yang tenang.',
    features: [
      'Ringkasan bidang praktik beserta halaman detail',
      'Tata letak arsip proyek dan keterlibatan pilihan',
      'Formulir pertanyaan eksekutif dengan validasi',
      'Tipografi berstandar publikasi cetak',
    ],
    tech_notes: ['React & TypeScript', 'Grid Editorial', 'HashRouter SPA', 'Metadata SEO'],
    cover_image_key: 'webAdvisory',
    gallery_urls: [],
    live_demo_url: '',
    is_featured: false,
    is_published: true,
    display_order: 5,
  },
  {
    id: 'port-elqavere-os',
    slug: 'studio-crm-operations',
    title: 'Studio Lead & Project Ledger',
    category: 'Custom Application',
    project_label: 'Demo Project',
    summary:
      'Aplikasi CRM, manajemen konten, dan pelacakan progres proyek yang terintegrasi dengan Supabase serta kontrol hak akses berbasis peran.',
    description:
      'Dibangun langsung di dalam ELQAVERE untuk mendemonstrasikan bagaimana dashboard internal khusus menyatukan data prospek, klien, portofolio, harga, dan log aktivitas.',
    challenge:
      'Studio dan tim bisnis kerap kesulitan melacak prospek yang tersebar di berbagai aplikasi chat, spreadsheet, dan panel terpisah.',
    solution:
      'Satu ruang kerja terpadu dengan status pipeline, ekspor CSV aman, riwayat aktivitas, dan sinkronisasi konten langsung ke website publik.',
    features: [
      'Kontrol akses untuk Super Admin, Admin, Marketing & Developer',
      'Pipeline prospek lengkap dengan pintasan WhatsApp',
      'CRUD layanan, harga, portofolio, testimoni & FAQ',
      'Log aktivitas dan ekspor laporan CSV',
    ],
    tech_notes: ['React & TypeScript', 'Supabase & RLS', 'Recharts', 'Keamanan RBAC'],
    cover_image_key: 'webDashboard',
    gallery_urls: [],
    live_demo_url: '#/admin',
    is_featured: false,
    is_published: true,
    display_order: 6,
  },
  {
    id: 'port-senja-dining',
    slug: 'senja-courtyard-bistro',
    title: 'Senja Courtyard Bistro',
    category: 'Restaurant',
    project_label: 'Client Project',
    summary:
      'Website profil dan reservasi meja untuk bistro kontemporer yang ingin menyatukan atmosfer taman malam dengan akses menu yang cepat.',
    description:
      'Dirancang agar tamu yang datang dari media sosial dapat langsung meninjau sajian unggulan, memeriksa kapasitas area outdoor, dan mengajukan reservasi lewat WhatsApp.',
    challenge:
      'Tamu sering harus menunggu balasan admin hanya untuk melihat menu terbaru dan jam tutup akhir pekan.',
    solution:
      'Membangun menu digital berbasis kategori yang mudah diperbarui serta ringkasan reservasi otomatis berisi tanggal, jam, dan jumlah tamu.',
    features: [
      'Menu makanan & minuman dengan pembagian kategori jelas',
      'Ringkasan reservasi otomatis menuju WhatsApp admin',
      'Informasi area indoor, courtyard, dan jam operasional',
      'Optimasi kecepatan buka melalui jaringan seluler',
    ],
    tech_notes: ['React & TypeScript', 'Menu Digital', 'Integrasi WhatsApp', 'SEO Lokal'],
    cover_image_key: 'webBistro',
    gallery_urls: [],
    live_demo_url: '',
    is_featured: false,
    is_published: true,
    display_order: 7,
  },
  {
    id: 'port-lumen-skincare',
    slug: 'lumen-apothecary-store',
    title: 'Nara Apothecary & Skincare',
    category: 'E-Commerce',
    project_label: 'Client Project',
    summary:
      'Etalase digital dan katalog belanja untuk lini perawatan kulit botani dengan panduan kandungan bahan serta formulir pemesanan praktis.',
    description:
      'Menghadirkan pengalaman berbelanja yang bersih dan edukatif agar pelanggan memahami fungsi setiap produk sebelum membeli.',
    challenge:
      'Deskripsi bahan aktif yang panjang sering tampak membingungkan pada layar ponsel jika tata letak kurang terstruktur.',
    solution:
      'Mengelompokkan informasi produk menjadi manfaat utama, cara pakai, dan catatan kecocokan kulit dengan navigasi ringan.',
    features: [
      'Katalog perawatan berdasarkan kebutuhan kulit',
      'Kartu detail kandungan dan panduan pemakaian',
      'Opsi konsultasi cepat sebelum pembelian',
      'Tampilan gambar tajam dengan ukuran file teroptimasi',
    ],
    tech_notes: ['React & TypeScript', 'Tailwind CSS', 'Struktur Katalog', 'Lazy Media'],
    cover_image_key: 'webSkincare',
    gallery_urls: [],
    live_demo_url: '',
    is_featured: false,
    is_published: true,
    display_order: 8,
  },
  {
    id: 'port-karsa-coffee',
    slug: 'karsa-roast-subscription',
    title: 'Karsa Roast & Beans',
    category: 'Coffee Shop',
    project_label: 'Concept Project',
    summary:
      'Konsep situs langganan kopi mingguan untuk kedai dan perkantoran dengan pilihan profil sangrai serta jadwal pengiriman teratur.',
    description:
      'Dirancang untuk menjembatani penjualan retail kedai kopi dengan kebutuhan pasokan rutin kantor maupun pelanggan rumahan.',
    challenge:
      'Pesanan berulang dari klien bisnis sering dicatat manual sehingga jadwal pengiriman dan jumlah stok sulit dipantau.',
    solution:
      'Menyusun halaman paket langganan kopi dengan pilihan gilingan, frekuensi kirim, serta formulir penawaran khusus untuk kebutuhan B2B.',
    features: [
      'Pilihan paket langganan rumahan dan perkantoran',
      'Keterangan profil sangrai dan tingkat keasaman',
      'Formulir permintaan sampel untuk kafe mitra',
      'Siap dikembangkan menjadi dashboard pesanan rutin',
    ],
    tech_notes: ['React & TypeScript', 'Desain Responsif', 'Alur Pemesanan B2B', 'Animasi Halus'],
    cover_image_key: 'webRoastery',
    gallery_urls: [],
    live_demo_url: '',
    is_featured: false,
    is_published: true,
    display_order: 9,
  },
];

export const DEFAULT_PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'pkg-starter',
    code: 'STARTER',
    name: 'Starter',
    audience: 'Untuk usaha kecil, personal branding, dan landing page terfokus.',
    description:
      'Website satu halaman atau ringkas yang dirancang khusus untuk menampilkan identitas merek secara jelas dan menangkap pertanyaan melalui WhatsApp atau email.',
    price_label: 'Penawaran Khusus',
    price_note: 'Investasi akhir dikonfirmasi setelah diskusi ruang lingkup.',
    pages_included: '1–3 halaman',
    admin_dashboard: 'Belum termasuk (tersedia sebagai tambahan)',
    revisions: 'Hingga 2 putaran revisi terstruktur',
    timeline: 'Estimasi 1–2 minggu',
    domain_info: 'Bantuan pengaturan domain milik klien & DNS',
    hosting_info: 'Deployment statis (GitHub Pages / Cloudflare / Vercel)',
    maintenance_info: 'Opsi paket perawatan bulanan',
    additional_costs: 'Pembelian domain, font berbayar, atau copywriting dihitung terpisah bila diperlukan',
    features: [
      'Tata letak responsif khusus (desktop, tablet, mobile)',
      'Sistem tipografi editorial dan palet warna merek',
      'Integrasi kontak & WhatsApp tervalidasi',
      'Pengaturan SEO dasar dan OpenGraph',
      'Optimasi kecepatan dan kompresi gambar',
    ],
    is_popular: false,
    is_active: true,
    display_order: 1,
  },
  {
    id: 'pkg-business',
    code: 'BUSINESS',
    name: 'Business',
    audience: 'Untuk UMKM berkembang, restoran, klinik, dan perusahaan.',
    description:
      'Website multi-halaman atau katalog digital menyeluruh yang disesuaikan dengan perjalanan pelanggan, dilengkapi struktur rapi dan opsi pengelolaan konten.',
    price_label: 'Penawaran Khusus',
    price_note: 'Investasi akhir ditentukan setelah analisis kebutuhan.',
    pages_included: '5–8 halaman',
    admin_dashboard: 'Opsi dashboard CMS ringan',
    revisions: 'Hingga 3 putaran revisi terstruktur',
    timeline: 'Estimasi 3–5 minggu',
    domain_info: 'Konfigurasi domain khusus & SSL',
    hosting_info: 'Pengaturan hosting produksi & serah terima',
    maintenance_info: 'Dukungan pasca-peluncuran 30 hari termasuk',
    additional_costs: 'Paket cloud Supabase, sesi foto khusus, atau halaman tambahan dikutip terpisah',
    features: [
      'Semua fitur dalam paket Starter',
      'Arsitektur multi-halaman (Layanan, Portofolio, Proses, Tentang)',
      'Katalog, menu, atau galeri proyek dengan filter',
      'Formulir pemesanan proyek atau reservasi multi-langkah',
      'Animasi scroll halus dan interaksi hover terukur',
      'Persiapan metadata siap analitik & sitemap',
    ],
    is_popular: true,
    is_active: true,
    display_order: 2,
  },
  {
    id: 'pkg-custom',
    code: 'CUSTOM',
    name: 'Custom',
    audience: 'Untuk e-commerce, sistem booking, CRM, dan aplikasi web bisnis.',
    description:
      'Sistem digital full-stack yang dirancang khusus mengikuti alur operasional perusahaan Anda, lengkap dengan basis data, autentikasi, dan dashboard admin.',
    price_label: 'Penawaran Khusus',
    price_note: 'Disusun khusus setelah tahap penemuan teknis.',
    pages_included: 'Arsitektur sesuai kebutuhan',
    admin_dashboard: 'Termasuk dengan hak akses berbasis peran (RBAC)',
    revisions: 'Tinjauan & persetujuan per milestone',
    timeline: 'Estimasi 6–10+ minggu',
    domain_info: 'Konfigurasi penuh domain, subdomain & DNS email',
    hosting_info: 'Arsitektur hosting cloud & basis data terkelola',
    maintenance_info: 'Retainer SLA & pengembangan berkala sesuai kebutuhan',
    additional_costs: 'API pihak ketiga, payment gateway, dan biaya cloud dibayar langsung ke penyedia',
    features: [
      'Analisis kebutuhan & skema basis data relasional',
      'Autentikasi & pembatasan hak akses berbasis peran (RLS)',
      'Dashboard admin untuk prospek, klien, pesanan, atau reservasi',
      'Alur kerja khusus, ekspor CSV, dan log aktivitas',
      'Tinjauan keamanan, pengujian, dan dokumentasi serah terima',
    ],
    is_popular: false,
    is_active: true,
    display_order: 3,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'testi-1',
    client_name: 'Nadia Pramudita',
    client_role: 'Pemilik',
    company_name: 'Senja Courtyard Bistro',
    quote:
      'Tampilan website kami berubah menjadi jauh lebih tenang dan sesuai dengan suasana restoran. Tamu sekarang bisa langsung melihat menu lengkap dan mengirim reservasi WhatsApp tanpa bolak-balik bertanya jam buka.',
    outcome: 'Alur reservasi jauh lebih rapi dan cepat ditangani tim admin.',
    is_published: true,
    created_at: '2026-09-12T08:00:00Z',
    updated_at: '2026-09-12T08:00:00Z',
  },
  {
    id: 'testi-2',
    client_name: 'Raka Mahendra',
    client_role: 'Direktur Operasional',
    company_name: 'Nara Apothecary & Skincare',
    quote:
      'Proses diskusi dari awal sangat terstruktur. Setiap detail produk, manfaat bahan, hingga cara pemesanan disusun dengan bersih sehingga pelanggan lebih percaya diri saat memilih rangkaian perawatan.',
    outcome: 'Pertanyaan berulang mengenai cara pakai berkurang signifikan.',
    is_published: true,
    created_at: '2026-10-04T09:30:00Z',
    updated_at: '2026-10-04T09:30:00Z',
  },
  {
    id: 'testi-3',
    client_name: 'Arif Wibisono',
    client_role: 'Managing Partner',
    company_name: 'Wibisono & Rekan Konsultan',
    quote:
      'Kami menghindari website yang terlalu ramai. ELQAVERE memahami arah estetika yang kami butuhkan—tipografi yang tegas, navigasi mudah, dan presentasi layanan yang meyakinkan bagi klien korporat.',
    outcome: 'Kredibilitas profil firma saat pertemuan bisnis meningkat.',
    is_published: true,
    created_at: '2026-11-18T10:15:00Z',
    updated_at: '2026-11-18T10:15:00Z',
  },
  {
    id: 'testi-4',
    client_name: 'Clarissa Gunawan',
    client_role: 'Co-Founder',
    company_name: 'Kora Coffee Atelier',
    quote:
      'Formulir pemesanan yang terhubung langsung ke WhatsApp sangat membantu tim kami mencatat pesanan biji kopi dengan lengkap. Website juga terasa ringan dibuka melalui jaringan ponsel.',
    outcome: 'Pencatatan pesanan lebih konsisten dan minim kesalahan.',
    is_published: true,
    created_at: '2026-12-02T14:00:00Z',
    updated_at: '2026-12-02T14:00:00Z',
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Mengapa harga akhir baru dikonfirmasi setelah konsultasi?',
    answer:
      'Setiap bisnis memiliki jumlah halaman, kedalaman fitur, dan alur kerja yang berbeda. Menganalisis kebutuhan terlebih dahulu memastikan Anda hanya membayar fitur yang benar-benar bermanfaat tanpa biaya tersembunyi.',
    category: 'Harga',
    display_order: 1,
    is_published: true,
  },
  {
    id: 'faq-2',
    question: 'Bagaimana alur pemesanan website di ELQAVERE?',
    answer:
      'Isi kebutuhan proyek Anda melalui formulir Mulai Proyek yang terdiri dari empat langkah singkat. Sistem akan membuat ID request unik dan menyiapkan pesan terstruktur langsung ke WhatsApp admin kami.',
    category: 'Proses',
    display_order: 2,
    is_published: true,
  },
  {
    id: 'faq-3',
    question: 'Apakah saya bisa mengelola konten dan prospek sendiri setelah rilis?',
    answer:
      'Ya. Untuk paket yang menyertakan dashboard admin atau CMS, kami menyiapkan akses berbasis peran sehingga tim Anda dapat memperbarui portofolio, layanan, harga, FAQ, testimoni, dan status prospek tanpa menyentuh kode.',
    category: 'Teknis',
    display_order: 3,
    is_published: true,
  },
  {
    id: 'faq-4',
    question: 'Bagaimana status proyek yang ditampilkan di halaman portofolio?',
    answer:
      'Setiap entri diberi label yang transparan. Client Project merupakan proyek klien, sedangkan Concept Project dan Demo Project dibuat secara internal untuk memperlihatkan arah desain serta kapabilitas teknis kami.',
    category: 'Portofolio',
    display_order: 4,
    is_published: true,
  },
  {
    id: 'faq-5',
    question: 'Apakah ELQAVERE membantu pemasangan domain dan hosting?',
    answer:
      'Ya. Kami membantu konfigurasi domain, SSL, dan publikasi website—baik melalui GitHub Pages untuk website statis maupun hosting cloud yang dipadukan dengan Supabase untuk aplikasi berbasis database.',
    category: 'Teknis',
    display_order: 5,
    is_published: true,
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Penemuan & Penyelarasan',
    subtitle: 'Memahami bisnis di balik layar',
    description:
      'Kami memetakan tujuan bisnis, target audiens, kebutuhan konten, dan alur operasional agar setiap keputusan desain maupun teknis memiliki dasar yang kuat.',
    deliverables: ['Dokumen kebutuhan', 'Peta halaman & konten', 'Estimasi ruang lingkup'],
  },
  {
    number: '02',
    title: 'Arsitektur Informasi',
    subtitle: 'Menyusun kejelasan sebelum estetika',
    description:
      'Struktur navigasi, perjalanan pengguna, dan model basis data dirancang dengan rapi supaya pengunjung mudah bertindak dan tim internal memiliki alur yang jelas.',
    deliverables: ['Struktur navigasi', 'Alur pengguna', 'Skema data (jika diperlukan)'],
  },
  {
    number: '03',
    title: 'Desain UI/UX Editorial',
    subtitle: 'Menyelaraskan proporsi, tipografi, dan ritme',
    description:
      'Kami merancang sistem visual yang tenang melalui tipografi terukur, alokasi warna proporsional, serta tata letak mobile-first agar nyaman dibaca.',
    deliverables: ['Sistem visual', 'Tata letak desktop & mobile', 'Tinjauan prototipe'],
  },
  {
    number: '04',
    title: 'Pengembangan & Integrasi',
    subtitle: 'Membangun kode yang cepat dan terawat',
    description:
      'Desain yang disetujui diterjemahkan ke kode React dan TypeScript yang responsif, terhubung ke formulir pemesanan, WhatsApp, serta Supabase bila diperlukan.',
    deliverables: ['Kode produksi frontend', 'Basis data & kebijakan RLS', 'Sistem animasi ringan'],
  },
  {
    number: '05',
    title: 'Uji Kualitas & Pengujian',
    subtitle: 'Memeriksa setiap interaksi dan ukuran layar',
    description:
      'Seluruh validasi formulir, hak akses, responsivitas mobile, status pemuatan, metadata SEO, dan performa diperiksa secara menyeluruh sebelum rilis.',
    deliverables: ['Audit lintas perangkat', 'Verifikasi formulir & integrasi', 'Persetujuan revisi'],
  },
  {
    number: '06',
    title: 'Peluncuran & Serah Terima',
    subtitle: 'Publikasi aman dengan dokumentasi jelas',
    description:
      'Website dipublikasikan lengkap dengan pengaturan domain, dokumentasi konfigurasi, serta panduan penggunaan admin agar tim Anda dapat berjalan lancar sejak hari pertama.',
    deliverables: ['Deployment produksi', 'Panduan teknis & penggunaan', 'Masa dukungan pasca-rilis'],
  },
];

export const WEBSITE_TYPES = [
  'Landing Page',
  'Company Profile',
  'Katalog Produk',
  'Website Restoran',
  'Website Beauty & Treatment',
  'E-Commerce',
  'Sistem Booking',
  'Aplikasi Khusus',
  'Lainnya',
];

export const PROJECT_OBJECTIVES = [
  'Membangun Kredibilitas Bisnis',
  'Menampilkan Produk',
  'Menghasilkan Prospek',
  'Meningkatkan Penjualan',
  'Mempermudah Reservasi',
  'Mengelola Operasional Bisnis',
];

export const BUDGET_RANGES = [
  'Di bawah Rp 3.000.000',
  'Rp 3.000.000 – Rp 7.500.000',
  'Rp 7.500.000 – Rp 15.000.000',
  'Rp 15.000.000 – Rp 30.000.000',
  'Di atas Rp 30.000.000',
  'Diskusikan setelah analisis kebutuhan',
];

export const COMMON_FEATURES = [
  'Desain Responsif Mobile',
  'Integrasi Pemesanan WhatsApp',
  'Dashboard Admin / CMS',
  'Katalog Produk / Menu Digital',
  'Sistem Booking / Reservasi',
  'Integrasi Pembayaran Online',
  'Dukungan Multi-Bahasa',
  'Pengaturan SEO & Metadata',
  'Basis Data & Autentikasi Khusus',
  'Log Aktivitas & Ekspor CSV',
];

export const PORTFOLIO_CATEGORIES = [
  'All Projects',
  'Restaurant',
  'Coffee Shop',
  'Beauty & Treatment',
  'Company Profile',
  'E-Commerce',
  'Custom Application',
] as const;

export const PORTFOLIO_CATEGORY_LABELS: Record<string, string> = {
  'All Projects': 'Semua Proyek',
  Restaurant: 'Restoran',
  'Coffee Shop': 'Coffee Shop',
  'Beauty & Treatment': 'Beauty & Treatment',
  'Company Profile': 'Company Profile',
  'E-Commerce': 'E-Commerce',
  'Custom Application': 'Aplikasi Khusus',
};

export const PROJECT_LABEL_DISPLAY: Record<string, string> = {
  'Concept Project': 'Proyek Konsep',
  'Demo Project': 'Proyek Demo',
  'Client Project': 'Proyek Klien',
};

export const LEAD_STATUSES = [
  'New Lead',
  'Contacted',
  'Consultation',
  'Proposal Sent',
  'Negotiation',
  'Approved',
  'In Progress',
  'Completed',
  'Rejected',
] as const;

export const PROJECT_STATUSES = [
  'Discovery',
  'Design',
  'Development',
  'Review',
  'Launch',
  'Completed',
  'On Hold',
] as const;
