import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Info,
  Upload,
} from 'lucide-react';
import { useSite } from '@/src/context/SiteContext';
import {
  BUDGET_RANGES,
  COMMON_FEATURES,
  PROJECT_OBJECTIVES,
  WEBSITE_TYPES,
} from '@/src/data/defaults';
import { submitProjectLead } from '@/src/services/leads';
import {
  buildProjectWhatsAppMessage,
  buildWhatsAppUrl,
  DEFAULT_ADMIN_WHATSAPP_DISPLAY,
} from '@/src/services/whatsapp';
import { generateRequestCode } from '@/src/utils/format';
import {
  isValidEmail,
  isValidOptionalHttpUrl,
  isValidWhatsApp,
  validateUploadFile,
} from '@/src/utils/validation';
import type { OrderFormData } from '@/src/types';

const STEPS = [
  { number: 1, title: 'Informasi Klien' },
  { number: 2, title: 'Kebutuhan Proyek' },
  { number: 3, title: 'Detail Proyek' },
  { number: 4, title: 'Ringkasan Pesanan' },
];

export default function StartProject() {
  const { settings } = useSite();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [requestCode] = useState(() => generateRequestCode());
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadError, setUploadError] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  const [submitOutcome, setSubmitOutcome] = useState<{
    attempted: boolean;
    savedToDatabase: boolean;
    message: string;
    whatsappUrl: string;
  } | null>(null);

  const [form, setForm] = useState<OrderFormData>({
    fullName: '',
    businessName: '',
    whatsappNumber: '',
    email: '',
    location: '',
    instagramUrl: '',
    websiteType: 'Company Profile',
    objectives: ['Membangun Kredibilitas Bisnis'],
    budgetRange: BUDGET_RANGES[5],
    targetCompletion: '',
    requiredFeatures: ['Desain Responsif Mobile', 'Integrasi Pemesanan WhatsApp'],
    referenceUrl: '',
    description: '',
    attachmentFile: null,
  });

  useEffect(() => {
    const typeParam = searchParams.get('type');
    const pkgParam = searchParams.get('package');
    if (typeParam) {
      const matched = WEBSITE_TYPES.find((t) =>
        typeParam.toLowerCase().includes(t.toLowerCase().split(' ')[0]),
      );
      setForm((prev) => ({
        ...prev,
        websiteType: matched || typeParam,
      }));
    }
    if (pkgParam) {
      setForm((prev) => ({
        ...prev,
        description: prev.description
          ? prev.description
          : `Tertarik dengan kerangka paket ${pkgParam}.`,
      }));
    }
  }, [searchParams]);

  const messagePreview = useMemo(
    () => buildProjectWhatsAppMessage(requestCode, form),
    [requestCode, form],
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(messagePreview, settings.whatsapp_number),
    [messagePreview, settings.whatsapp_number],
  );

  const toggleMulti = (field: 'objectives' | 'requiredFeatures', value: string) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setUploadError('');
      setForm((prev) => ({ ...prev, attachmentFile: null }));
      return;
    }
    const err = validateUploadFile(file, false);
    if (err) {
      setUploadError(err);
      e.target.value = '';
      setForm((prev) => ({ ...prev, attachmentFile: null }));
      return;
    }
    setUploadError('');
    setForm((prev) => ({ ...prev, attachmentFile: file }));
  };

  const validateStep = (targetStep: number): boolean => {
    const next: Record<string, string> = {};
    if (targetStep === 1) {
      if (!form.fullName.trim()) next.fullName = 'Nama lengkap wajib diisi.';
      if (!form.businessName.trim()) next.businessName = 'Nama bisnis wajib diisi.';
      if (!isValidWhatsApp(form.whatsappNumber)) {
        next.whatsappNumber = 'Masukkan nomor WhatsApp yang valid (9–16 digit).';
      }
      if (!isValidEmail(form.email)) next.email = 'Masukkan alamat email yang valid.';
      if (!form.location.trim()) next.location = 'Lokasi bisnis wajib diisi.';
      if (!isValidOptionalHttpUrl(form.instagramUrl)) {
        next.instagramUrl = 'Masukkan URL Instagram yang valid atau kosongkan.';
      }
    }

    if (targetStep === 2) {
      if (!form.websiteType.trim()) next.websiteType = 'Pilih jenis website.';
      if (form.objectives.length === 0) next.objectives = 'Pilih minimal satu tujuan website.';
    }

    if (targetStep === 3) {
      if (!form.budgetRange.trim()) next.budgetRange = 'Pilih kisaran anggaran.';
      if (!isValidOptionalHttpUrl(form.referenceUrl)) {
        next.referenceUrl = 'Masukkan URL yang valid (http/https) atau kosongkan.';
      }
      if (form.description.trim().length < 15) {
        next.description = 'Mohon jelaskan kebutuhan proyek minimal 15 karakter.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goNext = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(4, prev + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmOrder = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      return;
    }

    setSubmitting(true);
    const result = await submitProjectLead(requestCode, form);
    setSubmitting(false);

    setSubmitOutcome({
      attempted: true,
      savedToDatabase: result.savedToDatabase,
      message: result.message,
      whatsappUrl,
    });

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyRequestCode = async () => {
    try {
      await navigator.clipboard.writeText(requestCode);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="bg-[#F3EFE5] text-[#38322D] min-h-screen">
      <section className="border-b border-[#DED5C5] py-14 lg:py-20">
        <div className="max-w-[1040px] mx-auto px-5 sm:px-8">
          <p className="text-xs font-medium tracking-[0.2em] text-[#777B62] mb-3">
            Mulai Proyek
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h1 className="font-editorial text-[clamp(2.2rem,4.2vw,3.5rem)] leading-[1.08] text-[#29352D]">
              Formulir Konsultasi &amp; Pemesanan Proyek
            </h1>
            <div className="text-xs text-[#777B62] flex items-center gap-2 shrink-0">
              <span>ID Request:</span>
              <span className="font-mono font-medium text-[#29352D] tabular-nums">
                {requestCode}
              </span>
              <button
                type="button"
                onClick={handleCopyRequestCode}
                aria-label="Salin ID request"
                className="p-1 hover:text-[#29352D] cursor-pointer"
              >
                {copiedId ? (
                  <Check className="w-3.5 h-3.5 text-[#29352D]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <ol className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4" aria-label="Tahapan pemesanan">
            {STEPS.map((s) => {
              const active = step === s.number;
              const complete = step > s.number;
              return (
                <li
                  key={s.number}
                  className={`pt-3 border-t-2 transition-colors ${
                    active
                      ? 'border-[#29352D] text-[#29352D]'
                      : complete
                      ? 'border-[#B59A6C] text-[#38322D]'
                      : 'border-[#DED5C5] text-[#777B62]'
                  }`}
                >
                  <button
                    type="button"
                    disabled={s.number > step}
                    onClick={() => s.number < step && setStep(s.number)}
                    className={`text-left w-full ${s.number < step ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <span className="text-[11px] tabular-nums block">0{s.number}.</span>
                    <span className="text-sm font-medium block mt-0.5">{s.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1040px] mx-auto px-5 sm:px-8 space-y-6">
          <div className="flex items-start gap-3 border border-[#DED5C5] bg-[#FAF8F3] px-5 py-4 text-xs text-[#5C544D] leading-relaxed">
            <Info className="w-4 h-4 text-[#977C4F] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#29352D] font-medium">Pencatatan Otomatis:</strong>{' '}
              Setiap pengajuan akan langsung tersimpan di database admin dengan ID request unik,
              sekaligus membuka pesan ringkas untuk dikirim ke ADMIN ELQAVERE DIGITAL STUDIO (
              {settings.whatsapp_display || DEFAULT_ADMIN_WHATSAPP_DISPLAY}).
            </p>
          </div>

          <div className="bg-[#FAF8F3] border border-[#DED5C5] p-6 sm:p-10">
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-editorial text-3xl text-[#29352D]">Informasi Klien</h2>
                  <p className="text-sm text-[#5C544D] mt-1">
                    Isi data kontak utama agar tim admin kami dapat menindaklanjuti dengan tepat.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-[#5C544D]">Nama Lengkap *</span>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Contoh: Nadia Pratama"
                      className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                    />
                    {errors.fullName && <p className="text-xs text-[#8B2E2E]">{errors.fullName}</p>}
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-[#5C544D]">Nama Bisnis *</span>
                    <input
                      type="text"
                      value={form.businessName}
                      onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                      placeholder="Contoh: Senja Bistro"
                      className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                    />
                    {errors.businessName && (
                      <p className="text-xs text-[#8B2E2E]">{errors.businessName}</p>
                    )}
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-[#5C544D]">Nomor WhatsApp *</span>
                    <input
                      type="tel"
                      value={form.whatsappNumber}
                      onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                      placeholder="Contoh: 081234567890"
                      className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none tabular-nums"
                    />
                    {errors.whatsappNumber && (
                      <p className="text-xs text-[#8B2E2E]">{errors.whatsappNumber}</p>
                    )}
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-[#5C544D]">Alamat Email *</span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="nama@bisnisanda.com"
                      className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                    />
                    {errors.email && <p className="text-xs text-[#8B2E2E]">{errors.email}</p>}
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-[#5C544D]">Lokasi Usaha *</span>
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="Kota, Provinsi"
                      className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                    />
                    {errors.location && <p className="text-xs text-[#8B2E2E]">{errors.location}</p>}
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-[#5C544D]">
                      URL Instagram (Opsional)
                    </span>
                    <input
                      type="url"
                      value={form.instagramUrl}
                      onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                      placeholder="https://instagram.com/bisnisanda"
                      className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                    />
                    {errors.instagramUrl && (
                      <p className="text-xs text-[#8B2E2E]">{errors.instagramUrl}</p>
                    )}
                  </label>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-editorial text-3xl text-[#29352D]">Kebutuhan Proyek</h2>
                  <p className="text-sm text-[#5C544D] mt-1">
                    Tentukan jenis website dan tujuan utama yang ingin Anda capai.
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium tracking-[0.08em] text-[#5C544D]">
                    Jenis Website *
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {WEBSITE_TYPES.map((type) => {
                      const active = form.websiteType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setForm({ ...form, websiteType: type })}
                          className={`px-4 py-3 text-left text-sm border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#29352D] text-[#F3EFE5] border-[#29352D]'
                              : 'bg-[#F3EFE5] text-[#38322D] border-[#DED5C5] hover:border-[#29352D]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                  {errors.websiteType && (
                    <p className="text-xs text-[#8B2E2E]">{errors.websiteType}</p>
                  )}
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium tracking-[0.08em] text-[#5C544D]">
                    Tujuan Website * (Dapat memilih lebih dari satu)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PROJECT_OBJECTIVES.map((obj) => {
                      const active = form.objectives.includes(obj);
                      return (
                        <button
                          key={obj}
                          type="button"
                          onClick={() => toggleMulti('objectives', obj)}
                          className={`px-4 py-3 text-left text-sm border flex items-center justify-between transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#29352D] text-[#F3EFE5] border-[#29352D]'
                              : 'bg-[#F3EFE5] text-[#38322D] border-[#DED5C5] hover:border-[#29352D]'
                          }`}
                        >
                          <span>{obj}</span>
                          {active && <Check className="w-4 h-4 text-[#B59A6C] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {errors.objectives && (
                    <p className="text-xs text-[#8B2E2E]">{errors.objectives}</p>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-7">
                <div>
                  <h2 className="font-editorial text-3xl text-[#29352D]">Detail Proyek</h2>
                  <p className="text-sm text-[#5C544D] mt-1">
                    Lengkapi perkiraan anggaran, target selesai, fitur yang dibutuhkan, dan deskripsi
                    singkat.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-[#5C544D]">Kisaran Anggaran *</span>
                    <select
                      value={form.budgetRange}
                      onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                      className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                    >
                      {BUDGET_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                    {errors.budgetRange && (
                      <p className="text-xs text-[#8B2E2E]">{errors.budgetRange}</p>
                    )}
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-[#5C544D]">
                      Target Selesai (Opsional)
                    </span>
                    <input
                      type="date"
                      value={form.targetCompletion}
                      onChange={(e) => setForm({ ...form, targetCompletion: e.target.value })}
                      className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none tabular-nums"
                    />
                  </label>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium tracking-[0.08em] text-[#5C544D]">
                    Fitur yang Dibutuhkan
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {COMMON_FEATURES.map((feat) => {
                      const active = form.requiredFeatures.includes(feat);
                      return (
                        <button
                          key={feat}
                          type="button"
                          onClick={() => toggleMulti('requiredFeatures', feat)}
                          className={`px-3.5 py-2.5 text-left text-xs border flex items-center justify-between transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#29352D] text-[#F3EFE5] border-[#29352D]'
                              : 'bg-[#F3EFE5] text-[#38322D] border-[#DED5C5] hover:border-[#29352D]'
                          }`}
                        >
                          <span>{feat}</span>
                          {active && <Check className="w-3.5 h-3.5 text-[#B59A6C]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block space-y-2">
                  <span className="text-xs font-medium text-[#5C544D]">
                    Tautan Referensi Website (Opsional)
                  </span>
                  <input
                    type="url"
                    value={form.referenceUrl}
                    onChange={(e) => setForm({ ...form, referenceUrl: e.target.value })}
                    placeholder="https://contohreferensi.com"
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                  />
                  {errors.referenceUrl && (
                    <p className="text-xs text-[#8B2E2E]">{errors.referenceUrl}</p>
                  )}
                </label>

                <label className="block space-y-2">
                  <span className="text-xs font-medium text-[#5C544D]">
                    Deskripsi Proyek *
                  </span>
                  <textarea
                    rows={5}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Jelaskan profil bisnis, target pengunjung, halaman utama, atau kebutuhan khusus Anda..."
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none resize-y"
                  />
                  {errors.description && (
                    <p className="text-xs text-[#8B2E2E]">{errors.description}</p>
                  )}
                </label>

                <div className="space-y-2">
                  <span className="text-xs font-medium text-[#5C544D] block">
                    Lampiran Brief Opsional (JPG, PNG, WebP, atau PDF · maks. 5 MB)
                  </span>
                  <label className="flex items-center justify-between gap-4 bg-[#F3EFE5] border border-dashed border-[#C8BCA8] px-4 py-4 cursor-pointer hover:border-[#29352D] transition-colors">
                    <div className="flex items-center gap-3 text-sm text-[#5C544D] min-w-0">
                      {form.attachmentFile ? (
                        <>
                          <FileText className="w-4 h-4 text-[#29352D] shrink-0" />
                          <span className="truncate text-[#29352D]">
                            {form.attachmentFile.name}
                          </span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-[#777B62] shrink-0" />
                          <span>Pilih file pendukung</span>
                        </>
                      )}
                    </div>
                    <span className="text-xs font-medium text-[#29352D] shrink-0">Telusuri</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  {uploadError && <p className="text-xs text-[#8B2E2E]">{uploadError}</p>}
                  {form.attachmentFile && (
                    <p className="text-xs text-[#777B62]">
                      Catatan: Nama file lampiran dicatat di sistem. Mohon kirimkan file aslinya
                      langsung melalui chat WhatsApp agar tim dapat meninjaunya.
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-editorial text-3xl text-[#29352D]">Ringkasan Pesanan</h2>
                  <p className="text-sm text-[#5C544D] mt-1">
                    Periksa kembali seluruh data sebelum melanjutkan ke WhatsApp. Anda perlu menekan
                    tombol kirim sendiri di dalam aplikasi WhatsApp.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-y border-[#DED5C5] py-6 text-sm">
                  <div className="space-y-3">
                    <h3 className="font-sans text-xs font-medium tracking-[0.14em] text-[#777B62]">
                      Informasi Klien
                    </h3>
                    <dl className="space-y-1.5 text-[#38322D]">
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">ID Request</dt>
                        <dd className="font-mono font-medium tabular-nums">{requestCode}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">Nama Lengkap</dt>
                        <dd className="text-right">{form.fullName}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">Bisnis</dt>
                        <dd className="text-right">{form.businessName}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">WhatsApp</dt>
                        <dd className="text-right tabular-nums">{form.whatsappNumber}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">Email</dt>
                        <dd className="text-right break-all">{form.email}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">Lokasi</dt>
                        <dd className="text-right">{form.location}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-sans text-xs font-medium tracking-[0.14em] text-[#777B62]">
                      Kebutuhan Proyek
                    </h3>
                    <dl className="space-y-1.5 text-[#38322D]">
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">Jenis Website</dt>
                        <dd className="text-right">{form.websiteType}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">Anggaran</dt>
                        <dd className="text-right">{form.budgetRange}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">Target Selesai</dt>
                        <dd className="text-right tabular-nums">
                          {form.targetCompletion || 'Fleksibel'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#777B62]">Referensi</dt>
                        <dd className="text-right break-all">{form.referenceUrl || '—'}</dd>
                      </div>
                    </dl>
                    <p className="text-xs text-[#5C544D] pt-2">
                      <strong>Tujuan:</strong> {form.objectives.join(', ')}
                    </p>
                    <p className="text-xs text-[#5C544D]">
                      <strong>Fitur:</strong>{' '}
                      {form.requiredFeatures.length > 0 ? form.requiredFeatures.join(', ') : '—'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-sans text-xs font-medium tracking-[0.14em] text-[#777B62]">
                    Deskripsi Proyek
                  </h3>
                  <p className="text-sm text-[#38322D] leading-relaxed whitespace-pre-line">
                    {form.description}
                  </p>
                </div>

                {submitOutcome && (
                  <div
                    className={`border p-5 space-y-3 ${
                      submitOutcome.savedToDatabase
                        ? 'border-[#29352D]/30 bg-[#29352D]/6'
                        : 'border-[#B59A6C] bg-[#F3EFE5]'
                    }`}
                  >
                    <p className="text-sm font-medium text-[#29352D]">
                      {submitOutcome.savedToDatabase
                        ? 'Permintaan Berhasil Disimpan'
                        : 'Catatan: Belum Tersimpan di Basis Data'}
                    </p>
                    <p className="text-xs text-[#5C544D] leading-relaxed">
                      {submitOutcome.message}
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-4">
                      <a
                        href={submitOutcome.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-5 py-2.5 text-xs font-medium hover:bg-[#1E2821]"
                      >
                        <span>Buka WhatsApp Manual (Jika Popup Terblokir)</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#B59A6C]" />
                      </a>
                    </div>
                  </div>
                )}

                <div className="pt-2 space-y-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmOrder}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#29352D] text-[#F3EFE5] px-8 py-4 text-sm font-medium tracking-[0.08em] hover:bg-[#1E2821] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {submitting ? 'MENYIAPKAN PERMINTAAN...' : 'LANJUTKAN KE WHATSAPP'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#B59A6C]" />
                  </button>
                  <p className="text-xs text-[#777B62]">
                    Penerima: ADMIN ELQAVERE DIGITAL STUDIO ·{' '}
                    <span className="tabular-nums">
                      {settings.whatsapp_display || DEFAULT_ADMIN_WHATSAPP_DISPLAY}
                    </span>
                  </p>
                </div>
              </div>
            )}

            <div className="mt-10 pt-6 border-t border-[#DED5C5] flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-2 border border-[#C8BCA8] text-[#29352D] px-5 py-2.5 text-sm font-medium hover:bg-[#E7E0D3] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </button>
              ) : (
                <span />
              )}

              {step < 4 && (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-6 py-2.5 text-sm font-medium hover:bg-[#1E2821] transition-colors cursor-pointer"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
