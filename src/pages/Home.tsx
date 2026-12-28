import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useSite } from '@/src/context/SiteContext';
import { ImageReveal, Reveal } from '@/src/components/animations/Reveal';
import { SafeImage } from '@/src/components/common/SafeImage';
import {
  PORTFOLIO_CATEGORY_LABELS,
  PROCESS_STEPS,
  PROJECT_LABEL_DISPLAY,
} from '@/src/data/defaults';
import { MEDIA_ASSETS, resolveMediaUrl } from '@/src/utils/media';

export default function Home() {
  const { services, portfolio, testimonials, settings } = useSite();
  const featuredWork = portfolio.filter((item) => item.is_featured).slice(0, 4);
  const moreWork = portfolio.filter((item) => !item.is_featured).slice(0, 3);

  return (
    <div className="bg-[#F3EFE5] text-[#38322D]">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div className="space-y-7">
                <p className="text-xs font-medium tracking-[0.22em] text-[#777B62]">
                  {settings.brand_name} {settings.brand_descriptor}
                </p>
                <h1 className="font-editorial text-[clamp(2.65rem,5vw,4.35rem)] leading-[1.03] font-medium text-[#29352D] tracking-[-0.015em]">
                  Pengalaman Digital, Dirancang dengan Matang.
                </h1>
                <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#5C544D] max-w-[54ch]">
                  Kami merancang dan membangun website yang berkelas serta fungsional untuk membantu
                  bisnis membangun kredibilitas, terhubung dengan pelanggan, dan bertumbuh dengan
                  percaya diri.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    to="/start-project"
                    className="inline-flex items-center gap-2.5 bg-[#29352D] text-[#F3EFE5] px-7 py-3.5 text-sm font-medium tracking-[0.03em] hover:bg-[#1E2821] transition-colors duration-200 whitespace-nowrap"
                  >
                    <span>Mulai Proyek Anda</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/portfolio"
                    className="editorial-link text-sm font-medium text-[#29352D] px-2 py-2 whitespace-nowrap"
                  >
                    <span>Jelajahi Karya Kami</span>
                    <ArrowUpRight className="w-4 h-4 text-[#B59A6C]" />
                  </Link>
                </div>
              </div>

              <div className="mt-12 pt-6 border-t border-[#DED5C5] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#777B62]">
                <span>Pengembangan Website</span>
                <span aria-hidden="true">·</span>
                <span>Desain UI/UX</span>
                <span aria-hidden="true">·</span>
                <span>E-Commerce &amp; Reservasi</span>
                <span aria-hidden="true">·</span>
                <span>Dashboard Khusus</span>
              </div>
            </div>

            <div className="lg:col-span-6 relative flex items-center">
              <div className="w-full relative">
                <div className="bg-[#FAF8F3] border border-[#DED5C5] shadow-[0_24px_60px_-30px_rgba(41,53,45,0.28)] overflow-hidden">
                  <div className="h-8 px-4 border-b border-[#DED5C5] flex items-center justify-between bg-[#F3EFE5]/80">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="w-2 h-2 rounded-full bg-[#C8BCA8]" />
                      <span className="w-2 h-2 rounded-full bg-[#C8BCA8]" />
                      <span className="w-2 h-2 rounded-full bg-[#C8BCA8]" />
                    </div>
                    <span className="text-[11px] text-[#777B62] tracking-[0.06em]">
                      elqavere.studio
                    </span>
                    <span className="w-8" aria-hidden="true" />
                  </div>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#29352D]">
                    <SafeImage
                      src={MEDIA_ASSETS.webHeroShowcase}
                      alt="Mockup website portofolio digital ELQAVERE pada layar desktop, laptop, dan smartphone"
                      loading="eager"
                      width={1200}
                      height={750}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="hidden sm:block animate-float-gentle absolute -bottom-7 -left-6 w-[170px] lg:w-[190px] bg-[#FAF8F3] border border-[#DED5C5] shadow-[0_18px_40px_-16px_rgba(41,53,45,0.32)] overflow-hidden">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#29352D]">
                    <SafeImage
                      src={MEDIA_ASSETS.webHospitality}
                      alt="Pratinjau mockup website restoran Maison Verre pada laptop dan smartphone"
                      loading="eager"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 bg-[#FAF8F3] border-t border-[#DED5C5]">
                    <p className="text-[10px] tracking-[0.12em] text-[#777B62]">Pratinjau Mobile</p>
                    <p className="font-editorial text-sm text-[#29352D] mt-0.5 leading-tight">
                      Maison Verre Concept
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="py-20 lg:py-28 border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <Reveal className="lg:col-span-5">
              <p className="text-xs font-medium tracking-[0.18em] text-[#777B62] mb-4">
                Filosofi Kami
              </p>
              <h2 className="font-editorial text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] text-[#29352D]">
                Lebih dari Sekadar Website.
              </h2>
            </Reveal>
            <Reveal delay={90} className="lg:col-span-7 space-y-10">
              <p className="text-[16px] sm:text-[18px] leading-[1.7] text-[#5C544D] max-w-[60ch]">
                Sebuah website seharusnya tidak hanya enak dipandang. Ia harus mampu menyampaikan
                nilai bisnis Anda, menyederhanakan interaksi pelanggan, dan mendukung pertumbuhan
                usaha secara nyata.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-6 border-t border-[#DED5C5]">
                {[
                  {
                    index: '01',
                    title: 'Desain Terarah',
                    text: 'Tipografi terukur, ruang kosong yang tenang, dan komposisi yang dirancang sesuai karakter merek Anda.',
                  },
                  {
                    index: '02',
                    title: 'Pengembangan Fungsional',
                    text: 'Kode yang cepat dan responsif, lengkap dengan formulir, katalog, reservasi, hingga dashboard admin.',
                  },
                  {
                    index: '03',
                    title: 'Solusi Berorientasi Bisnis',
                    text: 'Setiap halaman, filter, dan tombol aksi disusun untuk mempermudah pelanggan memahami serta menghubungi Anda.',
                  },
                ].map((pillar) => (
                  <div key={pillar.index} className="space-y-2.5">
                    <span className="text-xs tabular-nums text-[#B59A6C] font-medium">
                      {pillar.index}.
                    </span>
                    <h3 className="font-editorial text-2xl text-[#29352D]">{pillar.title}</h3>
                    <p className="text-sm text-[#5C544D] leading-relaxed">{pillar.text}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SERVICES PREVIEW */}
      <section className="py-20 lg:py-28 bg-[#FAF8F3] border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <Reveal>
              <p className="text-xs font-medium tracking-[0.18em] text-[#777B62] mb-3">
                Layanan Utama
              </p>
              <h2 className="font-editorial text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] text-[#29352D]">
                Sistem Digital dengan Estetika Terjaga
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <Link
                to="/services"
                className="editorial-link text-sm font-medium text-[#29352D] whitespace-nowrap"
              >
                <span>Lihat Semua Layanan</span>
                <ArrowRight className="w-4 h-4 text-[#B59A6C]" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#DED5C5]">
            {services.slice(0, 6).map((service, idx) => (
              <Reveal
                key={service.id}
                delay={idx * 55}
                className="group border-r border-b border-[#DED5C5] p-8 flex flex-col justify-between bg-[#FAF8F3] hover:bg-[#F3EFE5] transition-colors duration-300"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#777B62]">
                    <span className="tabular-nums">{String(idx + 1).padStart(2, '0')}.</span>
                    <span>{service.complexity}</span>
                  </div>
                  <h3 className="font-editorial text-[26px] leading-[1.2] text-[#29352D]">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#5C544D] leading-relaxed">
                    {service.short_description}
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-[#DED5C5]/70 flex items-center justify-between">
                  <Link
                    to={`/services?selected=${encodeURIComponent(service.slug)}`}
                    className="editorial-link text-xs font-medium tracking-[0.06em] text-[#29352D]"
                  >
                    <span>Lihat Detail</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#B59A6C]" />
                  </Link>
                  <Link
                    to={`/start-project?type=${encodeURIComponent(service.title)}`}
                    className="text-xs text-[#777B62] hover:text-[#29352D] transition-colors"
                  >
                    Pesan
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED WORK */}
      <section className="py-20 lg:py-28 border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <Reveal>
              <p className="text-xs font-medium tracking-[0.18em] text-[#777B62] mb-3">
                Arsip Pilihan
              </p>
              <h2 className="font-editorial text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] text-[#29352D]">
                Proyek &amp; Konsep Pilihan
              </h2>
              <p className="text-sm text-[#5C544D] mt-3 max-w-xl">
                Setiap entri diberi label transparan antara Proyek Klien, Proyek Konsep, maupun
                Proyek Demo agar Anda dapat menilai standar desain dan rekayasa kami secara jelas.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <Link
                to="/portfolio"
                className="editorial-link text-sm font-medium text-[#29352D] whitespace-nowrap"
              >
                <span>Lihat Seluruh Portofolio</span>
                <ArrowRight className="w-4 h-4 text-[#B59A6C]" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-14">
            {featuredWork.map((project, idx) => (
              <Reveal key={project.id} delay={idx * 70} className="group">
                <Link to={`/portfolio/${project.slug}`} className="block space-y-5">
                  <ImageReveal className="aspect-[4/3] w-full bg-[#E7E0D3] border border-[#DED5C5]">
                    <SafeImage
                      src={resolveMediaUrl(project.cover_image_url, project.cover_image_key)}
                      alt={`${project.title} — ${project.category}`}
                      fallbackTitle={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </ImageReveal>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#777B62]">
                      <span>{PORTFOLIO_CATEGORY_LABELS[project.category] || project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#977C4F] font-medium">
                        {PROJECT_LABEL_DISPLAY[project.project_label] || project.project_label}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-editorial text-3xl text-[#29352D] group-hover:text-[#1E2821] transition-colors">
                        {project.title}
                      </h3>
                      <ArrowUpRight className="w-5 h-5 text-[#B59A6C] shrink-0 mt-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <p className="text-sm text-[#5C544D] leading-relaxed max-w-[58ch]">
                      {project.summary}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          {moreWork.length > 0 && (
            <div className="mt-16 pt-12 border-t border-[#DED5C5]">
              <p className="text-xs font-medium tracking-[0.16em] text-[#777B62] mb-6">
                Eksplorasi &amp; Proyek Lainnya
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {moreWork.map((project, idx) => (
                  <Reveal key={project.id} delay={idx * 50} className="group">
                    <Link to={`/portfolio/${project.slug}`} className="block space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#777B62]">
                        <span>{PORTFOLIO_CATEGORY_LABELS[project.category] || project.category}</span>
                        <span className="text-[#977C4F]">
                          {PROJECT_LABEL_DISPLAY[project.project_label] || project.project_label}
                        </span>
                      </div>
                      <h3 className="font-editorial text-2xl text-[#29352D] flex items-center justify-between gap-2">
                        <span>{project.title}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#B59A6C] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </h3>
                      <p className="text-xs text-[#5C544D] leading-relaxed">{project.summary}</p>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* WHY ELQAVERE */}
      <section className="py-20 lg:py-28 bg-[#29352D] text-[#F3EFE5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <Reveal className="lg:col-span-5 space-y-5">
              <p className="text-xs font-medium tracking-[0.2em] text-[#B59A6C]">
                Mengapa ELQAVERE
              </p>
              <h2 className="font-editorial text-[clamp(2.1rem,3.8vw,3.3rem)] leading-[1.1] text-[#F3EFE5]">
                Ketelitian di Setiap Lapisan Pengerjaan.
              </h2>
              <p className="text-sm sm:text-[15px] leading-[1.75] text-[#DED5C5]/85 max-w-[46ch]">
                Kami mengutamakan kejelasan komunikasi, kerja sama yang jujur, dan kode yang tahan
                lama dibanding janji yang berlebihan.
              </p>
            </Reveal>

            <div className="lg:col-span-7 divide-y divide-[#36453B] border-y border-[#36453B]">
              {[
                {
                  title: 'Solusi yang Disesuaikan',
                  description:
                    'Bukan template daur ulang yang dipaksakan. Tata letak, hierarki teks, dan struktur data dibangun mengikuti kebutuhan asli bisnis Anda.',
                },
                {
                  title: 'Desain Responsif',
                  description:
                    'Dirancang dengan pendekatan mobile-first dan diperiksa di berbagai ukuran layar agar tetap nyaman dibaca dan digunakan.',
                },
                {
                  title: 'Fitur yang Benar-Benar Berfungsi',
                  description:
                    'Mulai dari formulir pemesanan WhatsApp, filter kategori, hingga dashboard admin berbasis peran, setiap komponen memiliki fungsi nyata.',
                },
                {
                  title: 'Pengalaman Pengguna yang Matang',
                  description:
                    'Animasi scroll lembut, kontras warna jelas, dan navigasi intuitif membuat pengunjung mengambil keputusan dengan tenang.',
                },
                {
                  title: 'Alur Kerja Transparan',
                  description:
                    'Tahapan pengerjaan terukur, estimasi ruang lingkup jujur, serta komunikasi langsung sepanjang proyek berlangsung.',
                },
              ].map((reason, idx) => (
                <Reveal
                  key={reason.title}
                  delay={idx * 45}
                  className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                >
                  <span className="sm:col-span-1 text-xs tabular-nums text-[#B59A6C]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="sm:col-span-4 font-editorial text-2xl text-[#F3EFE5]">
                    {reason.title}
                  </h3>
                  <p className="sm:col-span-7 text-sm text-[#DED5C5]/80 leading-relaxed">
                    {reason.description}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="py-20 lg:py-28 border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <Reveal>
              <p className="text-xs font-medium tracking-[0.18em] text-[#777B62] mb-3">
                Metode Kerja
              </p>
              <h2 className="font-editorial text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] text-[#29352D]">
                Enam Tahap dari Konsep hingga Rilis
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <Link
                to="/process"
                className="editorial-link text-sm font-medium text-[#29352D] whitespace-nowrap"
              >
                <span>Detail Proses</span>
                <ArrowRight className="w-4 h-4 text-[#B59A6C]" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
            {PROCESS_STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 50} className="pt-6 border-t border-[#DED5C5]">
                <span className="text-xs tabular-nums font-medium text-[#B59A6C]">
                  {step.number}.
                </span>
                <h3 className="font-editorial text-2xl text-[#29352D] mt-2 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[#5C544D] leading-relaxed">{step.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="py-20 lg:py-28 bg-[#FAF8F3] border-b border-[#DED5C5]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
            <Reveal className="mb-14 max-w-2xl space-y-3">
              <p className="text-xs font-medium tracking-[0.18em] text-[#777B62]">
                Testimoni Klien
              </p>
              <h2 className="font-editorial text-[clamp(2rem,3.6vw,3rem)] leading-[1.1] text-[#29352D]">
                Ulasan &amp; Pengalaman Kolaborasi
              </h2>
              <p className="text-sm text-[#5C544D]">
                Kesan pemilik bisnis dan mitra kerja yang pernah berkolaborasi membangun identitas
                digital bersama kami.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12">
              {testimonials.map((t, idx) => (
                <Reveal
                  key={t.id}
                  delay={idx * 60}
                  className="border-t border-[#DED5C5] pt-7 flex flex-col justify-between space-y-6"
                >
                  <blockquote className="font-editorial text-2xl leading-[1.45] text-[#29352D]">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <div className="space-y-1.5">
                    {t.outcome && (
                      <p className="text-xs text-[#777B62]">{t.outcome}</p>
                    )}
                    <p className="text-xs text-[#5C544D]">
                      <span className="font-medium text-[#29352D]">{t.client_name}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {t.client_role}, {t.company_name}
                      </span>
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FINAL CTA */}
      <section className="py-24 lg:py-32 bg-[#F3EFE5]">
        <div className="max-w-[920px] mx-auto px-5 sm:px-8 text-center">
          <Reveal className="space-y-7">
            <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">
              Konsultasi Proyek Baru
            </p>
            <h2 className="font-editorial text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.08] text-[#29352D]">
              Mari Bangun Sesuatu yang Bermakna.
            </h2>
            <p className="text-[16px] leading-[1.7] text-[#5C544D] max-w-[54ch] mx-auto">
              Ceritakan tujuan bisnis, perkiraan jadwal, serta referensi visual yang Anda sukai.
              Kami akan membalas dengan pertanyaan terarah dan estimasi langkah selanjutnya.
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/start-project"
                className="inline-flex items-center gap-2.5 bg-[#29352D] text-[#F3EFE5] px-8 py-4 text-sm font-medium tracking-[0.04em] hover:bg-[#1E2821] transition-colors"
              >
                <span>Diskusikan Proyek Anda</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 border border-[#C8BCA8] text-[#29352D] px-7 py-4 text-sm font-medium hover:bg-[#E7E0D3] transition-colors"
              >
                Lihat Paket &amp; Harga
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
