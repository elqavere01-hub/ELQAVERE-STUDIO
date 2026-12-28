import { useSite } from '@/src/context/SiteContext';

export function PrivacyPolicy() {
  const { settings } = useSite();
  return (
    <div className="bg-[#F3EFE5] text-[#38322D] py-16 lg:py-24">
      <div className="max-w-[820px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="space-y-3 border-b border-[#DED5C5] pb-8">
          <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">Legal</p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#29352D]">
            Kebijakan Privasi
          </h1>
          <p className="text-xs text-[#777B62]">
            {settings.brand_name} {settings.brand_descriptor}
          </p>
        </div>
        <div className="space-y-6 text-sm leading-[1.8] text-[#5C544D]">
          <section className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#29352D]">
              Informasi yang Kami Kumpulkan
            </h2>
            <p>
              Ketika Anda mengirim formulir proyek atau pesan singkat, kami hanya menerima data
              yang Anda masukkan secara sadar—seperti nama, nama bisnis, nomor WhatsApp, email,
              lokasi usaha, dan deskripsi kebutuhan proyek.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#29352D]">Penggunaan Informasi</h2>
            <p>
              Informasi digunakan semata-mata untuk meninjau kebutuhan proyek, menindaklanjuti
              konsultasi melalui WhatsApp atau email, menyusun penawaran, serta mengelola proyek
              klien yang disetujui. Kami tidak menjual atau membagikan data pribadi kepada pihak
              ketiga.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#29352D]">Keamanan &amp; Hak Akses</h2>
            <p>
              Saat terhubung ke basis data Supabase, seluruh data prospek dilindungi oleh kebijakan
              Row-Level Security sehingga hanya tim internal berwenang yang dapat membacanya.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#29352D]">Permintaan Data</h2>
            <p>
              Untuk meminta perubahan atau penghapusan data yang pernah dikirimkan, silakan hubungi{' '}
              <a href={`mailto:${settings.email}`} className="underline text-[#29352D]">
                {settings.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  const { settings } = useSite();
  return (
    <div className="bg-[#F3EFE5] text-[#38322D] py-16 lg:py-24">
      <div className="max-w-[820px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="space-y-3 border-b border-[#DED5C5] pb-8">
          <p className="text-xs font-medium tracking-[0.2em] text-[#777B62]">Legal</p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#29352D]">
            Syarat dan Ketentuan
          </h1>
          <p className="text-xs text-[#777B62]">
            {settings.brand_name} {settings.brand_descriptor}
          </p>
        </div>
        <div className="space-y-6 text-sm leading-[1.8] text-[#5C544D]">
          <section className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#29352D]">Penawaran Proyek</h2>
            <p>
              Pengisian formulir proyek belum merupakan kontrak mengikat atau harga final. Setiap
              proyek akan menerima dokumen ruang lingkup, estimasi waktu, dan rincian biaya resmi
              setelah tahap konsultasi.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#29352D]">Karya Portofolio</h2>
            <p>
              Proyek internal di halaman portofolio diberi label transparan sebagai Proyek Konsep
              atau Proyek Demo untuk menggambarkan kemampuan desain dan pengembangan studio.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#29352D]">Layanan Pihak Ketiga</h2>
            <p>
              Domain, hosting cloud, gateway pembayaran, dan API pihak ketiga mengikuti ketentuan
              serta skema biaya dari penyedia layanan masing-masing.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
