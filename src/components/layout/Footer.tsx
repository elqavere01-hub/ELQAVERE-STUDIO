import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BrandLogo } from '@/src/components/common/BrandLogo';
import { useSite } from '@/src/context/SiteContext';
import { buildDirectConsultationUrl } from '@/src/services/whatsapp';
import { isSafeUrl } from '@/src/utils/media';

export function Footer() {
  const { settings, services } = useSite();
  const whatsappUrl = buildDirectConsultationUrl('Konsultasi Umum', settings.whatsapp_number);
  const instagramHref = isSafeUrl(settings.instagram_url)
    ? settings.instagram_url
    : 'https://instagram.com/elqavere.studio';
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#29352D] text-[#F3EFE5] border-t border-[#36453B]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" aria-label="ELQAVERE Digital Studio">
              <BrandLogo variant="light" showDescriptor />
            </Link>
            <p className="text-sm text-[#DED5C5]/85 leading-relaxed max-w-sm">
              {settings.brand_description}
            </p>
            <p className="text-xs text-[#B59A6C] tracking-[0.06em]">
              {settings.tagline}
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-medium tracking-[0.16em] text-[#B59A6C] mb-5">
              Navigasi
            </h3>
            <ul className="space-y-3 text-sm text-[#DED5C5]/85">
              {[
                { label: 'Beranda', to: '/' },
                { label: 'Layanan', to: '/services' },
                { label: 'Portofolio', to: '/portfolio' },
                { label: 'Proses', to: '/process' },
                { label: 'Harga', to: '/pricing' },
                { label: 'Tentang', to: '/about' },
                { label: 'Kontak', to: '/contact' },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-[#FFFFFF] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-medium tracking-[0.16em] text-[#B59A6C] mb-5">
              Layanan
            </h3>
            <ul className="space-y-3 text-sm text-[#DED5C5]/85">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services?selected=${encodeURIComponent(service.slug)}`}
                    className="hover:text-[#FFFFFF] transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-5">
            <h3 className="font-sans text-xs font-medium tracking-[0.16em] text-[#B59A6C]">
              Kontak Langsung
            </h3>
            <ul className="space-y-3 text-sm text-[#DED5C5]/90">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#FFFFFF] transition-colors"
                >
                  <span>WhatsApp · {settings.whatsapp_display}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#B59A6C]" />
                </a>
              </li>
              <li>
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#FFFFFF] transition-colors"
                >
                  <span>Instagram · {settings.instagram_handle}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#B59A6C]" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  {settings.email}
                </a>
              </li>
              <li className="text-[#DED5C5]/65 text-xs pt-1">{settings.location}</li>
            </ul>
            <Link
              to="/start-project"
              className="inline-flex items-center justify-center border border-[#B59A6C]/70 text-[#F3EFE5] px-5 py-2.5 text-xs font-medium tracking-[0.06em] hover:bg-[#B59A6C] hover:text-[#1E2821] transition-colors"
            >
              Mulai Proyek
            </Link>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#36453B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#DED5C5]/70">
          <p>
            &copy; {year} {settings.brand_name} {settings.brand_descriptor}. Seluruh hak cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-[#F3EFE5] transition-colors">
              Kebijakan Privasi
            </Link>
            <Link to="/terms" className="hover:text-[#F3EFE5] transition-colors">
              Syarat dan Ketentuan
            </Link>
            <Link to="/admin" className="hover:text-[#F3EFE5] transition-colors">
              Admin Studio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
