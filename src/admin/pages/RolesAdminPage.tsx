import { Link } from 'react-router-dom';
import { ShieldCheck, KeyRound } from 'lucide-react';

export default function RolesAdminPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Akses & Peran Admin</h1>
        <p className="text-xs text-[#777B62] mt-1">
          Dashboard ELQAVERE saat ini menggunakan mode sandi admin bersama yang tersimpan aman di server.
        </p>
      </div>

      <div className="bg-[#FAF8F3] border border-[#DED5C5] p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 bg-[#29352D] text-[#F3EFE5] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="space-y-1.5 text-sm text-[#38322D]">
            <h2 className="font-editorial text-2xl text-[#29352D]">Mode Sandi Admin Tunggal</h2>
            <p className="text-xs leading-relaxed text-[#5C544D]">
              Siapa pun yang memegang sandi admin dapat masuk dan mengelola seluruh database, keuangan bulanan,
              portofolio, dan pengaturan studio. Sandi dapat diubah kapan saja melalui halaman Keamanan &amp; Sandi
              dan semua sesi di perangkat lain akan otomatis keluar setelah perubahan.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <Link
            to="/admin/security"
            className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-5 py-2.5 text-xs font-medium hover:bg-[#1E2821] transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Buka Keamanan &amp; Sandi</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
