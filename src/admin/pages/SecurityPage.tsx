import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/src/context/AuthContext';
import { formatDateTime } from '@/src/utils/format';

export default function SecurityPage() {
  const {
    passwordSource,
    passwordUpdatedAt,
    activeSessions,
    changePassword,
    logoutAllOtherSessions,
  } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sessionMessage, setSessionMessage] = useState('');

  const strengthScore = (() => {
    let score = 0;
    if (newPassword.length >= 8) score += 1;
    if (newPassword.length >= 12) score += 1;
    if (/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword)) score += 1;
    if (/\d/.test(newPassword) || /[^A-Za-z0-9]/.test(newPassword)) score += 1;
    return score;
  })();

  const strengthLabel =
    strengthScore <= 1 ? 'Lemah' : strengthScore === 2 ? 'Cukup' : strengthScore === 3 ? 'Kuat' : 'Sangat Kuat';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 8) {
      setError('Sandi baru minimal terdiri dari 8 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi sandi baru tidak cocok.');
      return;
    }

    setSaving(true);
    const result = await changePassword(currentPassword, newPassword);
    setSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSuccess('Sandi admin berhasil diperbarui. Seluruh sesi perangkat lain telah dikeluarkan secara otomatis.');
  };

  const handleLogoutOthers = async () => {
    setSessionMessage('');
    setError('');
    const result = await logoutAllOtherSessions();
    if (result.error) {
      setError(result.error);
    } else {
      setSessionMessage('Seluruh sesi perangkat lain telah ditutup.');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">
          Keamanan &amp; Sandi Admin
        </h1>
        <p className="text-xs text-[#777B62] mt-1">
          Kelola sandi masuk dashboard admin. Sandi disimpan terenkripsi menggunakan salt acak dan scrypt di server.
        </p>
      </div>

      {/* Security Status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#DED5C5] bg-[#FAF8F3] divide-y sm:divide-y-0 sm:divide-x divide-[#DED5C5]">
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#777B62]">Sumber Sandi</p>
          <p className="text-sm font-medium text-[#29352D] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#977C4F]" />
            {passwordSource === 'env' ? 'Secret Server (ENV)' : 'Database Terenkripsi'}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#777B62]">Terakhir Diubah</p>
          <p className="text-sm text-[#29352D] tabular-nums">
            {passwordUpdatedAt ? formatDateTime(passwordUpdatedAt) : 'Dikelola via ENV'}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#777B62]">Sesi Aktif Saat Ini</p>
          <p className="font-editorial text-2xl text-[#29352D] tabular-nums">
            {activeSessions} sesi
          </p>
        </div>
      </div>

      {passwordSource === 'env' && (
        <div className="border border-[#B59A6C]/50 bg-[#FAF8F3] p-5 text-xs text-[#5C544D] leading-relaxed">
          <strong className="text-[#29352D]">Sandi Awal Aktif:</strong> Saat ini akses masuk memakai
          variabel <code className="bg-[#EDE6D8] px-1.5 py-0.5">ADMIN_PASSWORD</code> dari server.
          Anda tetap dapat langsung menggantinya di bawah ini — sandi baru akan disimpan terenkripsi
          di database dan menggantikan sandi awal tersebut.
        </div>
      )}

      {/* Change Password Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#FAF8F3] border border-[#DED5C5] p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-[#DED5C5] pb-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#977C4F]" />
            <h2 className="font-editorial text-2xl text-[#29352D]">Ubah Sandi Admin</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-[#5C544D] hover:text-[#29352D] cursor-pointer"
          >
            {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPass ? 'Sembunyikan' : 'Tampilkan'}</span>
          </button>
        </div>

        {error && (
          <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
            {error}
          </div>
        )}
        {success && (
          <div className="border border-[#29352D]/30 bg-[#29352D]/8 px-4 py-2.5 text-xs text-[#29352D]">
            {success}
          </div>
        )}

        <label className="block space-y-1.5 text-xs">
          <span className="font-medium text-[#5C544D]">Sandi Saat Ini *</span>
          <input
            type={showPass ? 'text' : 'password'}
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-2.5 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs">
            <span className="font-medium text-[#5C544D]">Sandi Baru *</span>
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-2.5 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5 text-xs">
            <span className="font-medium text-[#5C544D]">Konfirmasi Sandi Baru *</span>
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang sandi baru"
              className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-2.5 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
            />
          </label>
        </div>

        {newPassword.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#777B62]">
              <span>Kekuatan Sandi</span>
              <span className="font-medium text-[#29352D]">{strengthLabel}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((lvl) => (
                <div
                  key={lvl}
                  className={`h-1.5 ${
                    strengthScore >= lvl
                      ? strengthScore <= 1
                        ? 'bg-[#8B2E2E]'
                        : strengthScore === 2
                        ? 'bg-[#B59A6C]'
                        : 'bg-[#29352D]'
                      : 'bg-[#DED5C5]'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#29352D] text-[#F3EFE5] px-6 py-2.5 text-xs font-medium hover:bg-[#1E2821] transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Sandi Baru'}
          </button>
        </div>
      </form>

      {/* Session Control */}
      <div className="bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4">
        <h2 className="font-editorial text-2xl text-[#29352D]">Kontrol Sesi</h2>
        <p className="text-xs text-[#5C544D] leading-relaxed">
          Jika Anda pernah masuk di perangkat bersama, tutup seluruh sesi perangkat lain agar hanya
          perangkat ini yang tetap terhubung.
        </p>
        {sessionMessage && (
          <p className="text-xs text-[#29352D] bg-[#29352D]/8 border border-[#29352D]/25 px-3 py-2">
            {sessionMessage}
          </p>
        )}
        <button
          type="button"
          onClick={() => void handleLogoutOthers()}
          className="border border-[#C8BCA8] bg-[#F3EFE5] text-[#29352D] px-4 py-2 text-xs font-medium hover:bg-[#EDE6D8] transition-colors cursor-pointer"
        >
          Keluar dari Perangkat Lain
        </button>
      </div>
    </div>
  );
}
