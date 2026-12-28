import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useSite } from '@/src/context/SiteContext';
import { PORTFOLIO_CATEGORY_LABELS, PROJECT_LABEL_DISPLAY } from '@/src/data/defaults';
import { SafeImage } from '@/src/components/common/SafeImage';
import { Reveal } from '@/src/components/animations/Reveal';
import { isSafeUrl, resolveMediaUrl } from '@/src/utils/media';

export default function PortfolioDetail() {
  const { slug } = useParams();
  const { portfolio } = useSite();
  const project = portfolio.find((p) => p.slug === slug);

  if (!project) {
    return (
      <div className="bg-[#F3EFE5] min-h-[60vh] flex items-center justify-center px-6 py-20">
        <div className="max-w-md w-full border border-[#DED5C5] bg-[#FAF8F3] p-8 text-center space-y-4">
          <h1 className="font-editorial text-3xl text-[#29352D]">Proyek Tidak Ditemukan</h1>
          <p className="text-sm text-[#5C544D]">
            Entri portofolio yang diminta tidak ditemukan atau belum dipublikasikan.
          </p>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-5 py-2.5 text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Portofolio
          </Link>
        </div>
      </div>
    );
  }

  const coverUrl = resolveMediaUrl(project.cover_image_url, project.cover_image_key);
  const demoHref = project.live_demo_url?.trim();
  const isInternalDemo = Boolean(demoHref && demoHref.startsWith('#/'));
  const hasExternalDemo = Boolean(demoHref && !isInternalDemo && isSafeUrl(demoHref));

  const related = portfolio.filter((p) => p.id !== project.id).slice(0, 2);

  return (
    <div className="bg-[#F3EFE5] text-[#38322D]">
      <section className="border-b border-[#DED5C5] py-14 lg:py-20">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 space-y-8">
          <Link
            to="/portfolio"
            className="editorial-link text-xs font-medium tracking-[0.1em] text-[#5C544D] hover:text-[#29352D]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Portofolio</span>
          </Link>

          <Reveal className="max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#777B62]">
              <span>{PORTFOLIO_CATEGORY_LABELS[project.category] || project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#977C4F] font-medium">
                {PROJECT_LABEL_DISPLAY[project.project_label] || project.project_label}
              </span>
            </div>
            <h1 className="font-editorial text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] text-[#29352D]">
              {project.title}
            </h1>
            <p className="text-[16px] sm:text-[18px] leading-[1.7] text-[#5C544D] max-w-[64ch]">
              {project.summary}
            </p>
          </Reveal>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to={`/start-project?type=${encodeURIComponent(project.category)}`}
              className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-6 py-3 text-sm font-medium hover:bg-[#1E2821] transition-colors"
            >
              <span>Pesan Website Serupa</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {isInternalDemo && demoHref && (
              <Link
                to={demoHref.replace(/^#/, '')}
                className="inline-flex items-center gap-1.5 border border-[#C8BCA8] text-[#29352D] px-5 py-3 text-sm font-medium hover:bg-[#E7E0D3] transition-colors"
              >
                <span>Buka Demo Langsung</span>
                <ArrowUpRight className="w-4 h-4 text-[#B59A6C]" />
              </Link>
            )}
            {hasExternalDemo && demoHref && (
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#C8BCA8] text-[#29352D] px-5 py-3 text-sm font-medium hover:bg-[#E7E0D3] transition-colors"
              >
                <span>Buka Demo Langsung</span>
                <ArrowUpRight className="w-4 h-4 text-[#B59A6C]" />
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 border-b border-[#DED5C5] bg-[#FAF8F3]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-9 border border-[#DED5C5] bg-[#F3EFE5] overflow-hidden">
              <div className="h-8 px-4 border-b border-[#DED5C5] flex items-center justify-between text-[11px] text-[#777B62]">
                <span>Pratinjau Desktop</span>
                <span>{project.slug}</span>
              </div>
              <div className="aspect-[16/10] w-full">
                <SafeImage
                  src={coverUrl}
                  alt={`Tampilan desktop ${project.title}`}
                  fallbackTitle={project.title}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-3 border border-[#DED5C5] bg-[#F3EFE5] overflow-hidden">
              <div className="h-8 px-4 border-b border-[#DED5C5] flex items-center justify-between text-[11px] text-[#777B62]">
                <span>Pratinjau Mobile</span>
                <span>390px</span>
              </div>
              <div className="aspect-[9/14] w-full overflow-hidden">
                <SafeImage
                  src={coverUrl}
                  alt={`Tampilan mobile ${project.title}`}
                  fallbackTitle={project.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 border-b border-[#DED5C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <Reveal className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h2 className="font-editorial text-3xl text-[#29352D]">Ringkasan Proyek</h2>
              <p className="text-[15px] leading-[1.75] text-[#5C544D]">{project.description}</p>
            </div>

            {project.challenge && (
              <div className="space-y-3 pt-6 border-t border-[#DED5C5]">
                <h3 className="font-editorial text-2xl text-[#29352D]">Tantangan Desain</h3>
                <p className="text-[15px] leading-[1.75] text-[#5C544D]">{project.challenge}</p>
              </div>
            )}

            {project.solution && (
              <div className="space-y-3 pt-6 border-t border-[#DED5C5]">
                <h3 className="font-editorial text-2xl text-[#29352D]">Arah Solusi</h3>
                <p className="text-[15px] leading-[1.75] text-[#5C544D]">{project.solution}</p>
              </div>
            )}
          </Reveal>

          <Reveal delay={80} className="lg:col-span-5 space-y-8">
            <div className="border-t border-[#DED5C5] pt-6">
              <h3 className="font-sans text-xs font-medium tracking-[0.16em] text-[#777B62] mb-4">
                Fitur Utama
              </h3>
              <ul className="space-y-3 text-sm text-[#38322D]">
                {project.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#B59A6C] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {project.tech_notes && project.tech_notes.length > 0 && (
              <div className="border-t border-[#DED5C5] pt-6">
                <h3 className="font-sans text-xs font-medium tracking-[0.16em] text-[#777B62] mb-4">
                  Catatan Arsitektur
                </h3>
                <p className="text-sm text-[#5C544D] leading-relaxed">
                  {project.tech_notes.join(' · ')}
                </p>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {project.gallery_urls && project.gallery_urls.length > 0 && (
        <section className="py-16 border-b border-[#DED5C5] bg-[#FAF8F3]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
            <h2 className="font-editorial text-3xl text-[#29352D] mb-8">Galeri</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {project.gallery_urls
                .filter((u) => isSafeUrl(u))
                .map((url, i) => (
                  <div key={`${url}-${i}`} className="aspect-[4/3] border border-[#DED5C5] overflow-hidden">
                    <SafeImage
                      src={url}
                      alt={`${project.title} galeri ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
            <h2 className="font-editorial text-3xl text-[#29352D] mb-10">Proyek Lainnya</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {related.map((item) => (
                <Link key={item.id} to={`/portfolio/${item.slug}`} className="group block space-y-4">
                  <div className="aspect-[4/3] border border-[#DED5C5] overflow-hidden bg-[#E7E0D3]">
                    <SafeImage
                      src={resolveMediaUrl(item.cover_image_url, item.cover_image_key)}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="text-xs text-[#777B62]">
                    {PORTFOLIO_CATEGORY_LABELS[item.category] || item.category} ·{' '}
                    <span className="text-[#977C4F]">
                      {PROJECT_LABEL_DISPLAY[item.project_label] || item.project_label}
                    </span>
                  </div>
                  <h3 className="font-editorial text-2xl text-[#29352D]">{item.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
