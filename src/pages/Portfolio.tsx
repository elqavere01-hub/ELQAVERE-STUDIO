import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSite } from '@/src/context/SiteContext';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_CATEGORY_LABELS,
  PROJECT_LABEL_DISPLAY,
} from '@/src/data/defaults';
import { ImageReveal, Reveal } from '@/src/components/animations/Reveal';
import { SafeImage } from '@/src/components/common/SafeImage';
import { resolveMediaUrl } from '@/src/utils/media';

export default function Portfolio() {
  const { portfolio, loading } = useSite();
  const [activeCategory, setActiveCategory] = useState<string>('All Projects');

  const filtered = useMemo(() => {
    if (activeCategory === 'All Projects') return portfolio;
    return portfolio.filter((item) => item.category === activeCategory);
  }, [portfolio, activeCategory]);

  return (
    <div className="bg-[#F3EFE5] text-[#38322D]">
      <section className="border-b border-[#DED5C5] py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-3xl space-y-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">Portofolio</p>
            <h1 className="font-editorial text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] text-[#29352D]">
              Kumpulan Proyek, Konsep &amp; Eksplorasi Digital
            </h1>
            <p className="text-[16px] leading-[1.7] text-[#5C544D] max-w-[60ch]">
              Menampilkan {portfolio.length} proyek lintas industri. Setiap karya diberi label
              secara jujur antara Proyek Klien, Proyek Konsep, maupun Proyek Demo.
            </p>
          </Reveal>

          <div
            className="mt-10 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Kategori portofolio"
          >
            {PORTFOLIO_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 text-xs font-medium tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                    active
                      ? 'bg-[#29352D] text-[#F3EFE5] border-[#29352D]'
                      : 'bg-transparent text-[#5C544D] border-[#DED5C5] hover:border-[#29352D] hover:text-[#29352D]'
                  }`}
                >
                  {PORTFOLIO_CATEGORY_LABELS[category] || category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-14">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-4">
                  <div className="aspect-[4/3] w-full skeleton-block" />
                  <div className="h-4 w-1/3 skeleton-block" />
                  <div className="h-7 w-2/3 skeleton-block" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-[#DED5C5] bg-[#FAF8F3] p-12 text-center space-y-4">
              <p className="font-editorial text-2xl text-[#29352D]">
                Belum ada proyek di kategori {PORTFOLIO_CATEGORY_LABELS[activeCategory] || activeCategory}
              </p>
              <p className="text-sm text-[#5C544D]">
                Pilih kategori lain atau hubungi kami untuk mendiskusikan kebutuhan di bidang ini.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('All Projects')}
                className="px-5 py-2.5 text-sm bg-[#29352D] text-[#F3EFE5] hover:bg-[#1E2821] transition-colors cursor-pointer"
              >
                Tampilkan Semua Proyek
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16">
              {filtered.map((project, idx) => (
                <Reveal key={project.id} delay={(idx % 2) * 70} className="group">
                  <Link to={`/portfolio/${project.slug}`} className="block space-y-5">
                    <ImageReveal className="aspect-[4/3] w-full border border-[#DED5C5] bg-[#E7E0D3]">
                      <SafeImage
                        src={resolveMediaUrl(project.cover_image_url, project.cover_image_key)}
                        alt={`${project.title} — ${project.category}`}
                        fallbackTitle={project.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </ImageReveal>

                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#777B62]">
                        <span>{PORTFOLIO_CATEGORY_LABELS[project.category] || project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#977C4F] font-medium">
                          {PROJECT_LABEL_DISPLAY[project.project_label] || project.project_label}
                        </span>
                        {project.is_featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Pilihan</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-4">
                        <h2 className="font-editorial text-3xl text-[#29352D]">
                          {project.title}
                        </h2>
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
          )}
        </div>
      </section>
    </div>
  );
}
