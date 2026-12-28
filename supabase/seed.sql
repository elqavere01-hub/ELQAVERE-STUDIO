-- ELQAVERE DIGITAL STUDIO — Seed Data Awal (Bahasa Indonesia)
-- Jalankan KETIGA di SQL Editor Supabase (setelah schema.sql dan policies.sql).

insert into public.site_settings (
  id, brand_name, brand_descriptor, tagline, brand_description,
  whatsapp_display, whatsapp_number, instagram_handle, instagram_url,
  email, location, footer_note, seo_title, seo_description
) values (
  'default',
  'ELQAVERE',
  'DIGITAL STUDIO',
  'Merancang Pengalaman Digital yang Bermakna.',
  'ELQAVERE adalah studio digital independen yang membantu bisnis membangun kredibilitas serta menyederhanakan interaksi pelanggan melalui website yang strategis, estetis, dan fungsional.',
  '082133921190',
  '6282133921190',
  '@elqavere.studio',
  'https://instagram.com/elqavere.studio',
  'hello@elqavere.studio',
  'Indonesia · Melayani Klien Secara Remote & Nasional',
  'Studio digital independen untuk website dan sistem bisnis yang dirancang khusus.',
  'ELQAVERE Digital Studio — Merancang Pengalaman Digital yang Bermakna',
  'Pengembangan website khusus, desain UI/UX, e-commerce, sistem reservasi, dan aplikasi web bisnis.'
) on conflict (id) do nothing;

insert into public.pricing_packages (
  code, name, audience, description, price_label, price_note,
  pages_included, admin_dashboard, revisions, timeline,
  domain_info, hosting_info, maintenance_info, additional_costs,
  features, is_popular, is_active, display_order
) values
(
  'STARTER', 'Starter',
  'Untuk usaha kecil, personal branding, dan landing page terfokus.',
  'Website satu halaman atau ringkas untuk menampilkan identitas merek secara jelas dan menangkap pertanyaan via WhatsApp atau email.',
  'Penawaran Khusus', 'Investasi akhir dikonfirmasi setelah diskusi ruang lingkup.',
  '1–3 halaman', 'Belum termasuk (tersedia sebagai tambahan)',
  'Hingga 2 putaran revisi terstruktur', 'Estimasi 1–2 minggu',
  'Bantuan pengaturan domain milik klien & DNS',
  'Deployment statis (GitHub Pages / Cloudflare / Vercel)',
  'Opsi paket perawatan bulanan',
  'Pembelian domain, font berbayar, atau copywriting dihitung terpisah bila diperlukan',
  array['Tata letak responsif khusus', 'Sistem tipografi editorial dan palet warna merek', 'Integrasi kontak & WhatsApp tervalidasi', 'Pengaturan SEO dasar dan OpenGraph', 'Optimasi kecepatan dan gambar'],
  false, true, 1
),
(
  'BUSINESS', 'Business',
  'Untuk UMKM berkembang, restoran, klinik, dan perusahaan.',
  'Website multi-halaman atau katalog digital menyeluruh yang disesuaikan dengan perjalanan pelanggan dan opsi pengelolaan konten.',
  'Penawaran Khusus', 'Investasi akhir ditentukan setelah analisis kebutuhan.',
  '5–8 halaman', 'Opsi dashboard CMS ringan',
  'Hingga 3 putaran revisi terstruktur', 'Estimasi 3–5 minggu',
  'Konfigurasi domain khusus & SSL',
  'Pengaturan hosting produksi & serah terima',
  'Dukungan pasca-peluncuran 30 hari termasuk',
  'Paket cloud Supabase, sesi foto khusus, atau halaman tambahan dikutip terpisah',
  array['Semua fitur dalam paket Starter', 'Arsitektur multi-halaman', 'Katalog, menu, atau galeri proyek dengan filter', 'Formulir pemesanan proyek multi-langkah', 'Animasi scroll halus dan interaksi hover terukur', 'Persiapan metadata siap analitik'],
  true, true, 2
),
(
  'CUSTOM', 'Custom',
  'Untuk e-commerce, sistem booking, CRM, dan aplikasi web bisnis.',
  'Sistem digital full-stack sesuai alur operasional perusahaan lengkap dengan basis data, autentikasi, dan dashboard admin.',
  'Penawaran Khusus', 'Disusun khusus setelah tahap penemuan teknis.',
  'Arsitektur sesuai kebutuhan', 'Termasuk dengan hak akses berbasis peran (RBAC)',
  'Tinjauan & persetujuan per milestone', 'Estimasi 6–10+ minggu',
  'Konfigurasi penuh domain, subdomain & DNS email',
  'Arsitektur hosting cloud & basis data terkelola',
  'Retainer SLA & pengembangan berkala sesuai kebutuhan',
  'API pihak ketiga, payment gateway, dan biaya cloud dibayar langsung ke penyedia',
  array['Analisis kebutuhan & skema basis data relasional', 'Autentikasi & kebijakan RLS', 'Dashboard admin prospek, klien, pesanan, atau reservasi', 'Alur kerja khusus, ekspor CSV, dan log aktivitas', 'Tinjauan keamanan, pengujian, dan dokumentasi'],
  false, true, 3
)
on conflict (code) do nothing;

insert into public.faqs (question, answer, category, display_order, is_published) values
('Mengapa harga akhir baru dikonfirmasi setelah konsultasi?', 'Setiap bisnis memiliki kebutuhan halaman, fitur, dan alur kerja berbeda sehingga estimasi disusun jujur setelah analisis ruang lingkup.', 'Harga', 1, true),
('Bagaimana alur pemesanan website di ELQAVERE?', 'Isi formulir Mulai Proyek untuk mendapatkan ID request unik yang otomatis terformat ke WhatsApp admin kami.', 'Proses', 2, true),
('Bagaimana status proyek yang ditampilkan di portofolio?', 'Setiap proyek diberi label transparan antara Proyek Klien, Proyek Konsep, atau Proyek Demo.', 'Portofolio', 3, true);

insert into public.testimonials (client_name, client_role, company_name, quote, outcome, is_published) values
('Nadia Pramudita', 'Pemilik', 'Senja Courtyard Bistro', 'Tampilan website kami berubah menjadi jauh lebih tenang dan sesuai dengan suasana restoran. Tamu sekarang bisa langsung melihat menu lengkap dan mengirim reservasi WhatsApp.', 'Alur reservasi jauh lebih rapi dan cepat ditangani.', true),
('Raka Mahendra', 'Direktur Operasional', 'Nara Apothecary & Skincare', 'Proses diskusi dari awal sangat terstruktur. Setiap detail produk dan cara pemesanan disusun bersih sehingga pelanggan lebih percaya diri memilih perawatan.', 'Pertanyaan berulang mengenai cara pakai berkurang signifikan.', true),
('Arif Wibisono', 'Managing Partner', 'Wibisono & Rekan Konsultan', 'ELQAVERE memahami arah estetika yang kami butuhkan—tipografi yang tegas, navigasi mudah, dan presentasi layanan yang meyakinkan bagi klien korporat.', 'Kredibilitas profil firma saat pertemuan bisnis meningkat.', true),
('Clarissa Gunawan', 'Co-Founder', 'Kora Coffee Atelier', 'Formulir pemesanan yang terhubung langsung ke WhatsApp sangat membantu tim kami mencatat pesanan biji kopi dengan lengkap di perangkat seluler.', 'Pencatatan pesanan lebih konsisten dan minim kesalahan.', true);
