import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/src/components/common/BrandLogo';
import { useScrollProgress } from '@/src/hooks/useScrollProgress';

const NAV_LINKS = [
  { label: 'Beranda', to: '/' },
  { label: 'Layanan', to: '/services' },
  { label: 'Portofolio', to: '/portfolio' },
  { label: 'Proses', to: '/process' },
  { label: 'Harga', to: '/pricing' },
  { label: 'Tentang', to: '/about' },
  { label: 'Kontak', to: '/contact' },
];

export function Navbar() {
  const location = useLocation();
  const { progress, scrolled } = useScrollProgress();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#F3EFE5]/95 backdrop-blur-md border-b border-[#DED5C5]'
          : 'bg-[#F3EFE5]/90 border-b border-transparent'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 h-[72px] flex items-center justify-between gap-6 lg:gap-8">
        <Link
          to="/"
          className="shrink-0 whitespace-nowrap focus-visible:outline-offset-4"
          aria-label="Beranda ELQAVERE"
        >
          <BrandLogo variant="dark" compact />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-6 xl:gap-8"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`editorial-link text-[13.5px] tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active
                    ? 'text-[#29352D] font-medium is-active'
                    : 'text-[#5C544D] hover:text-[#29352D]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/start-project"
            className="hidden sm:inline-flex items-center justify-center bg-[#29352D] text-[#F3EFE5] px-5 py-2.5 text-[13px] font-medium tracking-[0.03em] hover:bg-[#1E2821] transition-colors duration-200 whitespace-nowrap shrink-0"
          >
            Mulai Proyek
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#29352D] border border-[#DED5C5] hover:bg-[#E7E0D3] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div className="h-[1.5px] w-full bg-transparent overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-[#B59A6C] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[73px] bottom-0 bg-[#F3EFE5] border-t border-[#DED5C5] z-40 overflow-y-auto px-6 py-8 flex flex-col justify-between">
          <nav aria-label="Navigasi mobile" className="flex flex-col divide-y divide-[#DED5C5]">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`py-4 font-editorial text-2xl flex items-center justify-between transition-colors ${
                    active ? 'text-[#29352D] font-semibold' : 'text-[#5C544D]'
                  }`}
                >
                  <span>{link.label}</span>
                  {active && <span className="text-xs font-sans text-[#B59A6C] tracking-[0.14em]">Aktif</span>}
                </Link>
              );
            })}
          </nav>

          <div className="pt-8 space-y-4">
            <Link
              to="/start-project"
              className="flex items-center justify-center w-full bg-[#29352D] text-[#F3EFE5] py-3.5 text-sm font-medium tracking-[0.04em] hover:bg-[#1E2821] transition-colors"
            >
              Mulai Proyek
            </Link>
            <p className="text-xs text-[#777B62] text-center">
              Merancang Pengalaman Digital yang Bermakna.
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
