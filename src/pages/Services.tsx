import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { useSite } from '@/src/context/SiteContext';
import { ImageReveal, Reveal } from '@/src/components/animations/Reveal';
import { SafeImage } from '@/src/components/common/SafeImage';
import { buildDirectConsultationUrl } from '@/src/services/whatsapp';
import { resolveMediaUrl } from '@/src/utils/media';
import type { ServiceItem } from '@/src/types';

const COMPLEXITY_LABELS: Record<string, string> = {
  Essential: 'Esensial',
  Standard: 'Standar',
  Advanced: 'Lanjutan',
  Enterprise: 'Korporasi',
};

export default function Services() {
  const { services, settings } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState<ServiceItem | null>(null);

  useEffect(() => {
    const slug = searchParams.get('selected');
    if (slug) {
      const match = services.find((s) => s.slug === slug);
      if (match) setSelected(match);
    }
  }, [searchParams, services]);

  const openDetail = (service: ServiceItem) => {
    setSelected(service);
    setSearchParams({ selected: service.slug }, { replace: true });
  };

  const closeDetail = () => {
    setSelected(null);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="bg-[#F3EFE5] text-[#38322D]">
      <section className="border-b border-[#DED5C5] py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-3xl space-y-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">Layanan</p>
            <h1 className="font-editorial text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] text-[#29352D]">
              Sembilan Kapabilitas Digital yang Dirancang secara Terukur
            </h1>
            <p className="text-[16px] leading-[1.7] text-[#5C544D] max-w-[60ch]">
              Baik untuk membangun profil perusahaan yang tenang maupun merancang sistem reservasi
              dan CRM khusus, setiap pengerjaan selalu dimulai dari pemetaan kebutuhan yang jelas.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 space-y-16">
          {services.map((service, idx) => {
            const imageLeft = idx % 2 === 1;
            const consultUrl = buildDirectConsultationUrl(service.title, settings.whatsapp_number);

            return (
              <Reveal
                key={service.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pb-16 border-b border-[#DED5C5] last:border-b-0 last:pb-0"
              >
                <div className={`lg:col-span-5 ${imageLeft ? 'lg:order-2' : 'lg:order-1'}`}>
                  <ImageReveal className="aspect-[4/3] lg:h-full w-full border border-[#DED5C5] bg-[#E7E0D3]">
                    <SafeImage
                      src={resolveMediaUrl(service.image_url, service.image_key)}
                      alt={service.title}
                      fallbackTitle={service.title}
                      className="w-full h-full object-cover"
                    />
                  </ImageReveal>
                </div>

                <div
                  className={`lg:col-span-7 flex flex-col justify-between space-y-6 ${
                    imageLeft ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#777B62]">
                      <span className="tabular-nums text-[#B59A6C] font-medium">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Kompleksitas: {COMPLEXITY_LABELS[service.complexity] || service.complexity}</span>
                      <span aria-hidden="true">·</span>
                      <span>{service.starting_price_note}</span>
                    </div>

                    <h2 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">
                      {service.title}
                    </h2>

                    <p className="text-[15px] leading-[1.7] text-[#5C544D] max-w-[62ch]">
                      {service.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                      <div>
                        <h3 className="font-sans text-xs font-medium tracking-[0.14em] text-[#777B62] mb-3">
                          Manfaat Utama
                        </h3>
                        <ul className="space-y-2 text-sm text-[#38322D]">
                          {service.benefits.slice(0, 3).map((b) => (
                            <li key={b} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-[#B59A6C] shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-sans text-xs font-medium tracking-[0.14em] text-[#777B62] mb-3">
                          Fitur Termasuk
                        </h3>
                        <ul className="space-y-2 text-sm text-[#5C544D]">
                          {service.features.slice(0, 4).map((f) => (
                            <li key={f}>— {f}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap items-center gap-4">
                    <Link
                      to={`/start-project?type=${encodeURIComponent(service.title)}`}
                      className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-6 py-3 text-sm font-medium hover:bg-[#1E2821] transition-colors"
                    >
                      <span>Pesan Layanan Ini</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openDetail(service)}
                      className="inline-flex items-center gap-1.5 border border-[#C8BCA8] text-[#29352D] px-5 py-3 text-sm font-medium hover:bg-[#E7E0D3] transition-colors cursor-pointer"
                    >
                      Detail Lengkap
                    </button>
                    <a
                      href={consultUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link text-sm text-[#5C544D] hover:text-[#29352D] px-1"
                    >
                      <span>Konsultasi WhatsApp</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#B59A6C]" />
                    </a>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2821]/60 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-detail-title"
          onClick={closeDetail}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF8F3] border border-[#DED5C5] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#DED5C5]">
              <div>
                <p className="text-xs text-[#777B62] mb-1">
                  Kompleksitas: {COMPLEXITY_LABELS[selected.complexity] || selected.complexity} ·{' '}
                  {selected.starting_price_note}
                </p>
                <h2 id="service-detail-title" className="font-editorial text-3xl text-[#29352D]">
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDetail}
                aria-label="Tutup detail layanan"
                className="p-2 text-[#5C544D] hover:text-[#29352D] border border-[#DED5C5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-6 space-y-6">
              <p className="text-[15px] leading-[1.7] text-[#5C544D]">{selected.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-sans text-xs font-medium tracking-[0.14em] text-[#777B62] mb-3">
                    Manfaat Bisnis
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#38322D]">
                    {selected.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#B59A6C] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-sans text-xs font-medium tracking-[0.14em] text-[#777B62] mb-3">
                    Cakupan Fitur Lengkap
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#5C544D]">
                    {selected.features.map((f) => (
                      <li key={f}>— {f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#DED5C5] flex flex-wrap items-center gap-3">
              <Link
                to={`/start-project?type=${encodeURIComponent(selected.title)}`}
                className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-6 py-3 text-sm font-medium hover:bg-[#1E2821] transition-colors"
              >
                <span>Mulai Proyek</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={buildDirectConsultationUrl(selected.title, settings.whatsapp_number)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#C8BCA8] text-[#29352D] px-5 py-3 text-sm font-medium hover:bg-[#E7E0D3] transition-colors"
              >
                <span>Konsultasi Admin</span>
                <ArrowUpRight className="w-4 h-4 text-[#B59A6C]" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
