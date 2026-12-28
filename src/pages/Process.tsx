import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PROCESS_STEPS } from '@/src/data/defaults';
import { Reveal } from '@/src/components/animations/Reveal';

export default function Process() {
  return (
    <div className="bg-[#F3EFE5] text-[#38322D]">
      <section className="border-b border-[#DED5C5] py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-3xl space-y-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">Proses Kerja</p>
            <h1 className="font-editorial text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] text-[#29352D]">
              Enam Tahapan Kerja yang Tenang &amp; Transparan
            </h1>
            <p className="text-[16px] leading-[1.7] text-[#5C544D] max-w-[60ch]">
              Tahapan kerja yang terstruktur menjaga kualitas dan ketepatan waktu—sehingga Anda
              selalu mengetahui progres yang sedang dikerjakan serta langkah berikutnya.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-16 lg:py-24 border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 divide-y divide-[#DED5C5]">
          {PROCESS_STEPS.map((step, idx) => (
            <Reveal
              key={step.number}
              delay={idx * 45}
              className="py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
            >
              <div className="lg:col-span-2">
                <span className="font-editorial text-5xl text-[#B59A6C] tabular-nums leading-none">
                  {step.number}
                </span>
              </div>
              <div className="lg:col-span-4 space-y-1.5">
                <h2 className="font-editorial text-3xl text-[#29352D]">{step.title}</h2>
                <p className="text-xs text-[#777B62]">{step.subtitle}</p>
              </div>
              <div className="lg:col-span-4">
                <p className="text-[15px] leading-[1.7] text-[#5C544D]">{step.description}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-xs font-medium tracking-[0.14em] text-[#777B62] mb-2.5">
                  Hasil Tahap
                </p>
                <ul className="space-y-1.5 text-xs text-[#38322D]">
                  {step.deliverables.map((d) => (
                    <li key={d}>— {d}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-20 lg:py-24 text-center">
        <div className="max-w-xl mx-auto px-5 space-y-6">
          <h2 className="font-editorial text-4xl text-[#29352D]">Siap Memulai Tahap 01?</h2>
          <p className="text-sm text-[#5C544D] leading-relaxed">
            Bagikan kebutuhan proyek Anda melalui formulir pemesanan kami untuk mempersiapkan sesi
            konsultasi yang efisien.
          </p>
          <Link
            to="/start-project"
            className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-7 py-3.5 text-sm font-medium hover:bg-[#1E2821] transition-colors"
          >
            <span>Mulai Proyek Anda</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
