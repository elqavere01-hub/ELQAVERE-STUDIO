import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { useSite } from '@/src/context/SiteContext';
import { Reveal } from '@/src/components/animations/Reveal';

export default function Pricing() {
  const { pricing, faqs } = useSite();
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="bg-[#F3EFE5] text-[#38322D]">
      <section className="border-b border-[#DED5C5] py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-3xl space-y-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">Paket &amp; Harga</p>
            <h1 className="font-editorial text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] text-[#29352D]">
              Struktur Paket Transparan, Penawaran Akhir Sesuai Kebutuhan
            </h1>
            <p className="text-[16px] leading-[1.7] text-[#5C544D] max-w-[62ch]">
              Harga akhir tidak pernah dikunci sebelum kebutuhan proyek dianalisis secara menyeluruh.
              Gunakan tiga kategori berikut sebagai acuan ruang lingkup sebelum meminta penawaran
              khusus.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-16 lg:py-24 border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 border border-[#DED5C5] divide-y lg:divide-y-0 lg:divide-x divide-[#DED5C5] bg-[#FAF8F3]">
            {pricing.map((pkg, idx) => (
              <Reveal
                key={pkg.id}
                delay={idx * 60}
                className={`p-8 lg:p-10 flex flex-col justify-between ${
                  pkg.is_popular ? 'bg-[#29352D] text-[#F3EFE5]' : 'bg-[#FAF8F3] text-[#38322D]'
                }`}
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-medium tracking-[0.18em] ${
                        pkg.is_popular ? 'text-[#B59A6C]' : 'text-[#777B62]'
                      }`}
                    >
                      {pkg.name}
                    </span>
                    {pkg.is_popular && (
                      <span className="text-[#DED5C5] tracking-[0.08em]">Direkomendasikan</span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p
                      className={`font-editorial text-4xl ${
                        pkg.is_popular ? 'text-[#F3EFE5]' : 'text-[#29352D]'
                      }`}
                    >
                      {pkg.price_label}
                    </p>
                    <p
                      className={`text-xs ${
                        pkg.is_popular ? 'text-[#DED5C5]/75' : 'text-[#777B62]'
                      }`}
                    >
                      {pkg.price_note}
                    </p>
                  </div>

                  <p
                    className={`text-sm leading-relaxed ${
                      pkg.is_popular ? 'text-[#DED5C5]/90' : 'text-[#5C544D]'
                    }`}
                  >
                    {pkg.audience} {pkg.description}
                  </p>

                  <div
                    className={`pt-5 border-t ${
                      pkg.is_popular ? 'border-[#36453B]' : 'border-[#DED5C5]'
                    } space-y-3 text-sm`}
                  >
                    {pkg.features.map((feat) => (
                      <div key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            pkg.is_popular ? 'text-[#B59A6C]' : 'text-[#777B62]'
                          }`}
                        />
                        <span
                          className={pkg.is_popular ? 'text-[#F3EFE5]/90' : 'text-[#38322D]'}
                        >
                          {feat}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-10 pt-6 border-t border-current/15 space-y-4">
                  <dl
                    className={`space-y-2 text-xs ${
                      pkg.is_popular ? 'text-[#DED5C5]/80' : 'text-[#5C544D]'
                    }`}
                  >
                    <div className="flex justify-between gap-4">
                      <dt>Halaman</dt>
                      <dd className="text-right font-medium">{pkg.pages_included}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Estimasi</dt>
                      <dd className="text-right font-medium">{pkg.timeline}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Revisi</dt>
                      <dd className="text-right font-medium">{pkg.revisions}</dd>
                    </div>
                  </dl>

                  <Link
                    to={`/start-project?package=${encodeURIComponent(pkg.name)}`}
                    className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-medium transition-colors ${
                      pkg.is_popular
                        ? 'bg-[#F3EFE5] text-[#29352D] hover:bg-[#FFFFFF]'
                        : 'bg-[#29352D] text-[#F3EFE5] hover:bg-[#1E2821]'
                    }`}
                  >
                    <span>Minta Penawaran Khusus</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#FAF8F3] border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="mb-10">
            <p className="text-xs font-medium tracking-[0.18em] text-[#777B62] mb-2">
              Matriks Spesifikasi
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">
              Perbandingan Cakupan &amp; Operasional
            </h2>
          </Reveal>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-sm">
              <thead>
                <tr className="border-y border-[#DED5C5] text-left">
                  <th className="py-4 pr-6 font-sans text-xs font-medium tracking-[0.12em] text-[#777B62] w-1/4">
                    Komponen
                  </th>
                  {pricing.map((pkg) => (
                    <th
                      key={pkg.id}
                      className="py-4 px-4 font-editorial text-2xl font-medium text-[#29352D]"
                    >
                      {pkg.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED5C5]">
                {[
                  { label: 'Jumlah Halaman', field: 'pages_included' as const },
                  { label: 'Dashboard Admin', field: 'admin_dashboard' as const },
                  { label: 'Revisi', field: 'revisions' as const },
                  { label: 'Estimasi Pengerjaan', field: 'timeline' as const },
                  { label: 'Domain', field: 'domain_info' as const },
                  { label: 'Hosting', field: 'hosting_info' as const },
                  { label: 'Perawatan (Maintenance)', field: 'maintenance_info' as const },
                  { label: 'Biaya Tambahan', field: 'additional_costs' as const },
                ].map((row) => (
                  <tr key={row.label} className="align-top hover:bg-[#F3EFE5]/60 transition-colors">
                    <td className="py-4 pr-6 font-medium text-[#29352D]">{row.label}</td>
                    {pricing.map((pkg) => (
                      <td key={pkg.id} className="py-4 px-4 text-[#5C544D] leading-relaxed">
                        {pkg[row.field]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="max-w-[920px] mx-auto px-5 sm:px-8">
            <Reveal className="mb-12 text-center">
              <p className="text-xs font-medium tracking-[0.18em] text-[#777B62] mb-2">FAQ</p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">
                Pertanyaan yang Sering Diajukan
              </h2>
            </Reveal>

            <div className="divide-y divide-[#DED5C5] border-y border-[#DED5C5]">
              {faqs.map((item) => {
                const isOpen = openFaq === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer"
                    >
                      <span className="font-editorial text-2xl text-[#29352D]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#B59A6C] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-6 pr-10 text-sm leading-[1.75] text-[#5C544D]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
