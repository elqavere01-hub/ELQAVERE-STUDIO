import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Briefcase,
  Database,
  DollarSign,
  Eye,
  EyeOff,
  FolderKanban,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  Users,
  UserSquare2,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '@/src/context/AuthContext';
import { BrandLogo } from '@/src/components/common/BrandLogo';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
  icon: typeof LayoutDashboard;
}

const ADMIN_NAV: NavItem[] = [
  { label: 'Ringkasan & Laporan', to: '/admin', end: true, icon: LayoutDashboard },
  { label: 'Prospek', to: '/admin/leads', icon: Users },
  { label: 'Klien', to: '/admin/clients', icon: UserSquare2 },
  { label: 'Proyek', to: '/admin/projects', icon: FolderKanban },
  { label: 'Keuangan', to: '/admin/finance', icon: Wallet },
  { label: 'Portofolio', to: '/admin/portfolio', icon: Briefcase },
  { label: 'Layanan', to: '/admin/services', icon: DollarSign },
  { label: 'Paket & Harga', to: '/admin/pricing', icon: DollarSign },
  { label: 'Testimoni', to: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'FAQ', to: '/admin/faqs', icon: HelpCircle },
  { label: 'Database & Ekspor', to: '/admin/database', icon: Database },
  { label: 'Keamanan & Sandi', to: '/admin/security', icon: KeyRound },
  { label: 'Pengaturan', to: '/admin/settings', icon: Settings },
  { label: 'Log Aktivitas', to: '/admin/activity', icon: Activity },
];

function AdminSetupView() {
  const { setupPassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Sandi admin minimal 8 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi sandi tidak cocok.');
      return;
    }
    setBusy(true);
    const result = await setupPassword(password);
    setBusy(false);
    if (result.error) setError(result.error);
  };

  return (
    <div className="min-h-screen bg-[#F3EFE5] text-[#38322D] flex flex-col">
      <header className="border-b border-[#DED5C5] bg-[#FAF8F3] px-6 py-4 flex items-center justify-between">
        <Link to="/">
          <BrandLogo variant="dark" showDescriptor compact />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C544D] hover:text-[#29352D]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Website</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-[#FAF8F3] border border-[#DED5C5] p-8 sm:p-10 space-y-6"
        >
          <div className="space-y-2 border-b border-[#DED5C5] pb-5">
            <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#977C4F]">
              <Lock className="w-3.5 h-3.5" />
              <span>Pengaturan Awal</span>
            </div>
            <h1 className="font-editorial text-3xl text-[#29352D]">
              Buat Sandi Admin Pertama
            </h1>
            <p className="text-xs text-[#5C544D] leading-relaxed">
              Hanya pemilik sandi ini yang dapat masuk ke dashboard dan database ELQAVERE. Sandi
              disimpan terenkripsi di server dan dapat Anda ubah kapan saja di menu{' '}
              <strong>Keamanan &amp; Sandi</strong>.
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#5C544D]">Sandi Admin Baru</span>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] pl-4 pr-10 py-2.5 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777B62] hover:text-[#29352D] p-1 cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#5C544D]">Ulangi Sandi Admin</span>
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Ketik ulang sandi"
              className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-2.5 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
            />
          </label>

          {error && (
            <p className="text-xs text-[#8B2E2E] bg-[#8B2E2E]/8 border border-[#8B2E2E]/25 px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-[#29352D] text-[#F3EFE5] py-3 text-sm font-medium hover:bg-[#1E2821] transition-colors cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Menyimpan Sandi...' : 'Aktifkan Sandi & Masuk'}
          </button>
        </form>
      </main>
    </div>
  );
}

function AdminLoginView() {
  const { signIn } = useAuth();
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!password) {
      setError('Masukkan sandi admin.');
      return;
    }
    setBusy(true);
    const result = await signIn(password);
    setBusy(false);
    if (result.error) setError(result.error);
  };

  return (
    <div className="min-h-screen bg-[#F3EFE5] text-[#38322D] flex flex-col">
      <header className="border-b border-[#DED5C5] bg-[#FAF8F3] px-6 py-4 flex items-center justify-between">
        <Link to="/">
          <BrandLogo variant="dark" showDescriptor compact />
        </Link>
        <Link to="/" className="text-xs text-[#5C544D] hover:text-[#29352D]">
          Kembali ke Website
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-[#FAF8F3] border border-[#DED5C5] p-8 sm:p-10 space-y-6"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#777B62]">
              <Lock className="w-3.5 h-3.5 text-[#977C4F]" />
              <span>Akses Terbatas</span>
            </div>
            <h1 className="font-editorial text-3xl text-[#29352D]">Masuk Dashboard Admin</h1>
            <p className="text-xs text-[#5C544D] leading-relaxed">
              Masukkan sandi admin ELQAVERE untuk mengelola database, proyek, keuangan, dan laporan
              bisnis bulanan.
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#5C544D]">Sandi Admin</span>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan sandi rahasia admin"
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] pl-4 pr-10 py-2.5 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777B62] hover:text-[#29352D] p-1 cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {error && (
            <p className="text-xs text-[#8B2E2E] bg-[#8B2E2E]/8 border border-[#8B2E2E]/25 px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-[#29352D] text-[#F3EFE5] py-3 text-sm font-medium hover:bg-[#1E2821] transition-colors cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
          </button>
        </form>
      </main>
    </div>
  );
}

export function AdminLayout() {
  const { setupRequired, authenticated, profile, loading, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3EFE5] flex items-center justify-center text-sm text-[#5C544D]">
        Memeriksa akses admin...
      </div>
    );
  }

  if (setupRequired) {
    return <AdminSetupView />;
  }

  if (!authenticated || !profile) {
    return <AdminLoginView />;
  }

  const currentItem =
    ADMIN_NAV.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to))) ||
    ADMIN_NAV[0];

  return (
    <div className="min-h-screen bg-[#F3EFE5] text-[#38322D] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[256px] shrink-0 bg-[#29352D] text-[#F3EFE5] flex-col border-r border-[#36453B]">
        <div className="h-[68px] px-5 flex items-center border-b border-[#36453B]">
          <Link to="/" title="Lihat website publik">
            <BrandLogo variant="light" compact />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5" aria-label="Navigasi admin">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-[13px] transition-colors ${
                    isActive
                      ? 'bg-[#36453B] text-[#FFFFFF] font-medium'
                      : 'text-[#DED5C5]/80 hover:text-[#FFFFFF] hover:bg-[#36453B]/55'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0 text-[#B59A6C]" strokeWidth={1.6} />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#36453B] space-y-3">
          <div className="text-xs">
            <p className="font-medium text-[#F3EFE5] truncate">{profile.full_name}</p>
            <p className="text-[#DED5C5]/65 truncate">Pemegang Sandi Admin</p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full flex items-center justify-center gap-2 border border-[#DED5C5]/25 text-[#DED5C5] py-2 text-xs hover:bg-[#36453B] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Kunci &amp; Keluar</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-[260px] bg-[#29352D] text-[#F3EFE5] flex flex-col">
            <div className="h-[64px] px-5 flex items-center justify-between border-b border-[#36453B]">
              <BrandLogo variant="light" compact />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup sidebar"
                className="p-1.5 text-[#DED5C5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 text-sm ${
                        isActive ? 'bg-[#36453B] text-white font-medium' : 'text-[#DED5C5]/85'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 text-[#B59A6C]" strokeWidth={1.6} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#36453B]">
              <button
                type="button"
                onClick={() => void signOut()}
                className="w-full flex items-center justify-center gap-2 border border-[#DED5C5]/25 py-2.5 text-xs text-[#DED5C5]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Kunci &amp; Keluar</span>
              </button>
            </div>
          </div>
          <div className="flex-1 bg-[#1E2821]/60" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-[68px] shrink-0 bg-[#FAF8F3] border-b border-[#DED5C5] px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden p-2 border border-[#DED5C5] text-[#29352D]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#777B62] truncate">
              <span>Admin Studio</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-[#29352D]">{currentItem?.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/admin/security"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#5C544D] hover:text-[#29352D] px-3 py-2 border border-[#DED5C5] hover:bg-[#EDE6D8] transition-colors whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#977C4F]" />
              <span>Ubah Sandi</span>
            </Link>
            <Link
              to="/"
              className="text-xs font-medium text-[#29352D] border border-[#DED5C5] px-3.5 py-2 hover:bg-[#EDE6D8] transition-colors whitespace-nowrap"
            >
              Lihat Website
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
