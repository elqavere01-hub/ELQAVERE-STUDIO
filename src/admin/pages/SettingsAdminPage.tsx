import { useEffect, useState, type FormEvent } from 'react';
import { apiRequest } from '@/src/services/api';
import { useSite } from '@/src/context/SiteContext';
import { DEFAULT_SITE_SETTINGS } from '@/src/data/defaults';
import type { SiteSettings } from '@/src/types';

export default function SettingsAdminPage() {
  const { refresh: refreshPublic } = useSite();
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await apiRequest<{ settings: SiteSettings | null }>('/api/admin/settings');
        if (res.settings) setForm({ ...DEFAULT_SITE_SETTINGS, ...res.settings });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat pengaturan website.');
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus('');
    setError('');
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: {
          id: form.id || 'default',
          brand_name: form.brand_name,
          brand_descriptor: form.brand_descriptor,
          tagline: form.tagline,
          brand_description: form.brand_description,
          whatsapp_display: form.whatsapp_display,
          whatsapp_number: form.whatsapp_number,
          instagram_handle: form.instagram_handle,
          instagram_url: form.instagram_url,
          email: form.email,
          location: form.location,
          footer_note: form.footer_note,
          seo_title: form.seo_title,
          seo_description: form.seo_description,
        },
      });
      setStatus('Pengaturan berhasil disimpan dan dipublikasikan.');
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Pengaturan Website</h1>
        <p className="text-xs text-[#777B62] mt-1">Kelola saluran kontak, deskripsi brand, footer, dan metadata SEO.</p>
      </div>
      {error && <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">{error}</div>}
      {status && <div className="border border-[#29352D]/30 bg-[#29352D]/8 px-4 py-2.5 text-xs text-[#29352D]">{status}</div>}

      {loading ? (
        <div className="h-64 skeleton-block" />
      ) : (
        <form onSubmit={handleSave} className="bg-[#FAF8F3] border border-[#DED5C5] p-6 sm:p-8 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1"><span>Nama Brand</span><input value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
            <label className="space-y-1"><span>Deskriptor</span><input value={form.brand_descriptor} onChange={(e) => setForm({ ...form, brand_descriptor: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
            <label className="space-y-1"><span>Tampilan WhatsApp</span><input value={form.whatsapp_display} onChange={(e) => setForm({ ...form, whatsapp_display: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm tabular-nums" /></label>
            <label className="space-y-1"><span>WhatsApp Internasional (wa.me)</span><input value={form.whatsapp_number} onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm tabular-nums" /></label>
            <label className="space-y-1"><span>Akun Instagram</span><input value={form.instagram_handle} onChange={(e) => setForm({ ...form, instagram_handle: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
            <label className="space-y-1"><span>URL Instagram</span><input value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
            <label className="space-y-1"><span>Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
            <label className="space-y-1"><span>Lokasi</span><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
          </div>
          <label className="block space-y-1"><span>Tagline</span><input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
          <label className="block space-y-1"><span>Deskripsi Brand</span><textarea rows={3} value={form.brand_description} onChange={(e) => setForm({ ...form, brand_description: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
          <label className="block space-y-1"><span>Catatan Footer</span><input value={form.footer_note} onChange={(e) => setForm({ ...form, footer_note: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
          <label className="block space-y-1"><span>Judul SEO</span><input value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
          <label className="block space-y-1"><span>Deskripsi SEO</span><textarea rows={2} value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm" /></label>
          <button type="submit" disabled={saving} className="bg-[#29352D] text-[#F3EFE5] px-6 py-2.5 text-xs font-medium cursor-pointer hover:bg-[#1E2821] disabled:opacity-60">
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </form>
      )}
    </div>
  );
}
