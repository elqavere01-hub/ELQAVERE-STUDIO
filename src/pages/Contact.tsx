import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useSite } from '@/src/context/SiteContext';
import { Reveal } from '@/src/components/animations/Reveal';
import { buildDirectConsultationUrl, buildWhatsAppUrl } from '@/src/services/whatsapp';
import { isSafeUrl } from '@/src/utils/media';
import { isValidEmail } from '@/src/utils/validation';

export default function Contact() {
  const { settings } = useSite();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [readyUrl, setReadyUrl] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !isValidEmail(email) || !message.trim()) {
      setError('Mohon isi nama lengkap, alamat email yang valid, dan pesan Anda.');
      return;
    }
    setError('');
    const formatted = [
      'Halo Admin ELQAVERE Digital Studio,',
      '',
      'Saya ingin menghubungi studio terkait pertanyaan berikut:',
      '',
      `Nama: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Topik: ${subject.trim() || 'Konsultasi Umum'}`,
      '',
      'Pesan:',
      message.trim(),
      '',
      'Terima kasih.',
    ].join('\n');
    const url = buildWhatsAppUrl(formatted, settings.whatsapp_number);
    setReadyUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const instagramHref = isSafeUrl(settings.instagram_url)
    ? settings.instagram_url
    : 'https://instagram.com/elqavere.studio';

  return (
    <div className="bg-[#F3EFE5] text-[#38322D]">
      <section className="border-b border-[#DED5C5] py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="max-w-3xl space-y-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">Kontak</p>
            <h1 className="font-editorial text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] text-[#29352D]">
              Hubungi Studio Kami Secara Langsung
            </h1>
            <p className="text-[16px] leading-[1.7] text-[#5C544D] max-w-[60ch]">
              Silakan kirim pertanyaan mengenai layanan, jadwal pengerjaan, maupun kerja sama. Untuk
              pemesanan website lengkap, gunakan formulir Mulai Proyek agar seluruh kebutuhan Anda
              tercatat rapi.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <Reveal className="lg:col-span-5 space-y-8">
            <div className="divide-y divide-[#DED5C5] border-y border-[#DED5C5]">
              <div className="py-6 space-y-1.5">
                <p className="text-xs font-medium tracking-[0.14em] text-[#777B62] flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#B59A6C]" />
                  <span>WhatsApp Admin</span>
                </p>
                <a
                  href={buildDirectConsultationUrl('Konsultasi Umum', settings.whatsapp_number)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-editorial text-2xl text-[#29352D] inline-flex items-center gap-2 hover:text-[#1E2821]"
                >
                  <span className="tabular-nums">{settings.whatsapp_display}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#B59A6C]" />
                </a>
                <p className="text-xs text-[#777B62]">ADMIN ELQAVERE DIGITAL STUDIO</p>
              </div>

              <div className="py-6 space-y-1.5">
                <p className="text-xs font-medium tracking-[0.14em] text-[#777B62] flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#B59A6C]" />
                  <span>Email</span>
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="font-editorial text-2xl text-[#29352D] hover:text-[#1E2821]"
                >
                  {settings.email}
                </a>
              </div>

              <div className="py-6 space-y-1.5">
                <p className="text-xs font-medium tracking-[0.14em] text-[#777B62]">Instagram</p>
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-editorial text-2xl text-[#29352D] inline-flex items-center gap-2 hover:text-[#1E2821]"
                >
                  <span>{settings.instagram_handle}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#B59A6C]" />
                </a>
              </div>

              <div className="py-6 space-y-1.5">
                <p className="text-xs font-medium tracking-[0.14em] text-[#777B62] flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#B59A6C]" />
                  <span>Lokasi</span>
                </p>
                <p className="text-sm text-[#38322D]">{settings.location}</p>
              </div>
            </div>

            <div className="bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-3">
              <h2 className="font-editorial text-2xl text-[#29352D]">
                Berencana Membuat Website Baru?
              </h2>
              <p className="text-sm text-[#5C544D] leading-relaxed">
                Gunakan formulir pemesanan terstruktur untuk mendapatkan ID request unik dan
                mengirim kebutuhan lengkap Anda langsung ke admin kami.
              </p>
              <Link
                to="/start-project"
                className="editorial-link text-sm font-medium text-[#29352D] pt-1"
              >
                <span>Buka Formulir Mulai Proyek</span>
                <ArrowRight className="w-4 h-4 text-[#B59A6C]" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={80} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-[#FAF8F3] border border-[#DED5C5] p-6 sm:p-10 space-y-6"
              noValidate
            >
              <div>
                <h2 className="font-editorial text-3xl text-[#29352D]">Pesan Singkat</h2>
                <p className="text-sm text-[#5C544D] mt-1">
                  Pengiriman pesan akan membuka WhatsApp dengan teks terformat rapi. Anda cukup
                  menekan tombol kirim langsung di aplikasi WhatsApp.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block space-y-2">
                  <span className="text-xs font-medium tracking-[0.06em] text-[#5C544D]">
                    Nama Lengkap *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs font-medium tracking-[0.06em] text-[#5C544D]">
                    Alamat Email *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@bisnisanda.com"
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-2">
                <span className="text-xs font-medium tracking-[0.06em] text-[#5C544D]">
                  Topik
                </span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Konsultasi website, kolaborasi, atau pertanyaan lainnya"
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-medium tracking-[0.06em] text-[#5C544D]">
                  Pesan *
                </span>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan singkat hal yang ingin Anda diskusikan..."
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-4 py-3 text-sm text-[#29352D] focus:border-[#29352D] focus:outline-none resize-y"
                />
              </label>

              {error && (
                <p className="text-xs text-[#8B2E2E] bg-[#8B2E2E]/8 border border-[#8B2E2E]/25 px-4 py-2.5">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-7 py-3.5 text-sm font-medium hover:bg-[#1E2821] transition-colors cursor-pointer"
                >
                  <span>Lanjutkan ke WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 text-[#B59A6C]" />
                </button>

                {readyUrl && (
                  <a
                    href={readyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link text-xs font-medium text-[#29352D]"
                  >
                    <span>Buka WhatsApp secara manual jika terblokir</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </form>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
