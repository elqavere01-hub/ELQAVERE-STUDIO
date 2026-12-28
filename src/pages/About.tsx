import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSite } from '@/src/context/SiteContext';
import { ImageReveal, Reveal } from '@/src/components/animations/Reveal';
import { SafeImage } from '@/src/components/common/SafeImage';
import { MEDIA_ASSETS } from '@/src/utils/media';

export default function About() {
  const { settings } = useSite();

  return (
    <div className="bg-[#F3EFE5] text-[#38322D]">
      <section className="border-b border-[#DED5C5] py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">
              Tentang {settings.brand_name}
            </p>
            <h1 className="font-editorial text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] text-[#29352D]">
              Studio Independen yang Berfokus pada Kualitas Digital yang Tenang &amp; Abadi.
            </h1>
            <p className="text-[16px] leading-[1.75] text-[#5C544D] max-w-[58ch]">
              {settings.brand_description}
            </p>
            <p className="text-sm text-[#777B62]">{settings.location}</p>
          </Reveal>

          <div className="lg:col-span-6">
            <ImageReveal className="aspect-[16/10] w-full border border-[#DED5C5] bg-[#E7E0D3]">
              <SafeImage
                src={MEDIA_ASSETS.webHeroShowcase}
                alt="Tampilan model website dan desain responsif ELQAVERE Digital Studio di berbagai perangkat"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </ImageReveal>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#FAF8F3] border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-2xl mb-14 space-y-3">
            <p className="text-xs font-medium tracking-[0.18em] text-[#777B62]">Standar Kami</p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">
              Prinsip yang Menjaga Setiap Kolaborasi
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
            {[
              {
                index: '01',
                title: 'Estetika Editorial',
                body: 'Desain yang baik menyingkirkan kebisingan hingga tersisa kejelasan. Kami mengutamakan tipografi kuat, warna selaras, dan proporsi yang seimbang.',
              },
              {
                index: '02',
                title: 'Rekayasa Praktis',
                body: 'Setiap keputusan visual tunduk pada performa. Halaman tetap ringan di smartphone kelas menengah, gambar dimuat bertahap, dan animasi berjalan mulus.',
              },
              {
                index: '03',
                title: 'Posisi yang Jujur',
                body: 'Kami tidak menampilkan penghargaan maupun angka fiktif. Proyek konsep dan demo ditandai secara transparan agar kepercayaan terbangun sejak awal.',
              },
              {
                index: '04',
                title: 'Fondasi Mudah Dirawat',
                body: 'Kami membangun struktur React, TypeScript, dan skema SQL rapi agar tim Anda mudah mengembangkan serta memelihara sistem di masa mendatang.',
              },
              {
                index: '05',
                title: 'Keamanan Sejak Awal',
                body: 'Mulai dari kebijakan akses baris di basis data hingga validasi formulir dan pembatasan file unggahan, perlindungan data adalah standar dasar.',
              },
              {
                index: '06',
                title: 'Komunikasi Langsung',
                body: 'Ruang lingkup tertulis, koordinasi WhatsApp langsung, dan titik tinjauan teratur membuat setiap proyek berjalan tenang dari awal hingga rilis.',
              },
            ].map((item, idx) => (
              <Reveal key={item.index} delay={idx * 45} className="pt-6 border-t border-[#DED5C5] space-y-2.5">
                <span className="text-xs tabular-nums text-[#B59A6C] font-medium">
                  {item.index}.
                </span>
                <h3 className="font-editorial text-2xl text-[#29352D]">{item.title}</h3>
                <p className="text-sm text-[#5C544D] leading-relaxed">{item.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24 text-center">
        <div className="max-w-xl mx-auto px-5 space-y-6">
          <h2 className="font-editorial text-4xl text-[#29352D]">
            Mulai Diskusi yang Terarah
          </h2>
          <p className="text-sm text-[#5C544D] leading-relaxed">
            Ceritakan merek Anda dan tujuan yang ingin dicapai melalui website baru.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-7 py-3.5 text-sm font-medium hover:bg-[#1E2821] transition-colors"
            >
              <span>Mulai Proyek Anda</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center border border-[#C8BCA8] text-[#29352D] px-6 py-3.5 text-sm font-medium hover:bg-[#E7E0D3] transition-colors"
            >
              Informasi Kontak
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
