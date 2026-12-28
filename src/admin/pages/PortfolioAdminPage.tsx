import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { uploadPublicImage } from '@/src/services/admin';
import { useSite } from '@/src/context/SiteContext';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { slugify } from '@/src/utils/format';
import { PORTFOLIO_CATEGORY_LABELS, PROJECT_LABEL_DISPLAY } from '@/src/data/defaults';
import type { PortfolioCategory, PortfolioProject } from '@/src/types';

const CATEGORIES: PortfolioCategory[] = [
  'Restaurant',
  'Coffee Shop',
  'Beauty & Treatment',
  'Company Profile',
  'E-Commerce',
  'Custom Application',
];

export default function PortfolioAdminPage() {
  const { refresh: refreshPublic } = useSite();
  const [items, setItems] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Partial<PortfolioProject> | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PortfolioProject | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<PortfolioProject>('portfolio_projects');
      data.sort((a, b) => Number(a.display_order || 1) - Number(b.display_order || 1));
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat portofolio.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openEditor = (item: Partial<PortfolioProject>) => {
    setEditing(item);
    setFeaturesText((item.features || []).join('\n'));
  };

  const handleUploadCover = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    setError('');
    const { url, error: upErr } = await uploadPublicImage(file);
    setUploading(false);
    if (upErr) {
      setError(upErr);
      return;
    }
    if (url) setEditing({ ...editing, cover_image_url: url });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');

    const title = (editing.title || '').trim();
    const payload = {
      title,
      slug: editing.slug?.trim() || slugify(title),
      category: editing.category || 'Company Profile',
      project_label: editing.project_label || 'Concept Project',
      summary: (editing.summary || '').trim(),
      description: (editing.description || '').trim(),
      challenge: editing.challenge?.trim() || null,
      solution: editing.solution?.trim() || null,
      features: featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      cover_image_url: editing.cover_image_url?.trim() || null,
      live_demo_url: editing.live_demo_url?.trim() || null,
      is_featured: Boolean(editing.is_featured),
      is_published: editing.is_published ?? true,
      display_order: Number(editing.display_order || 1),
    };

    try {
      if (editing.id) {
        await updateRecord('portfolio_projects', editing.id, payload);
      } else {
        await createRecord('portfolio_projects', payload);
      }
      setEditing(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan portofolio.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('portfolio_projects', deleteTarget.id);
      setDeleteTarget(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus portofolio.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Manajemen Portofolio</h1>
          <p className="text-xs text-[#777B62] mt-1">{items.length} karya tersimpan</p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEditor({
              title: '',
              category: 'Company Profile',
              project_label: 'Concept Project',
              is_published: true,
              is_featured: false,
              display_order: items.length + 1,
            })
          }
          className="inline-flex items-center gap-1.5 bg-[#29352D] text-[#F3EFE5] px-4 py-2 text-xs font-medium cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Proyek</span>
        </button>
      </div>

      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}

      <div className="bg-[#FAF8F3] border border-[#DED5C5] overflow-x-auto">
        {loading ? (
          <div className="p-6 h-32 skeleton-block" />
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777B62]">
            Belum ada proyek portofolio di database.
          </div>
        ) : (
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-[#DED5C5] text-left text-xs text-[#777B62]">
                <th className="py-3 px-4 font-medium">Judul</th>
                <th className="py-3 px-4 font-medium">Kategori</th>
                <th className="py-3 px-4 font-medium">Label</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED5C5]/70">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[#F3EFE5]/60">
                  <td className="py-3 px-4 font-medium text-[#29352D]">{item.title}</td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">{PORTFOLIO_CATEGORY_LABELS[item.category] || item.category}</td>
                  <td className="py-3 px-4 text-xs text-[#977C4F]">{PROJECT_LABEL_DISPLAY[item.project_label] || item.project_label}</td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">
                    {item.is_published ? 'Dipublikasikan' : 'Draf'}
                    {item.is_featured ? ' · Unggulan' : ''}
                  </td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => openEditor(item)}
                      className="text-xs font-medium text-[#29352D] underline cursor-pointer"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="text-[#8B2E2E] cursor-pointer"
                      aria-label={`Hapus ${item.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2821]/55 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#DED5C5] pb-3">
              <h2 className="font-editorial text-2xl text-[#29352D]">
                {editing.id ? 'Ubah Entri Portofolio' : 'Entri Portofolio Baru'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span>Judul *</span>
                <input
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span>Kategori</span>
                <select
                  value={editing.category || 'Company Profile'}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value as PortfolioCategory })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {PORTFOLIO_CATEGORY_LABELS[c] || c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span>Label Proyek</span>
                <select
                  value={editing.project_label || 'Concept Project'}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      project_label: e.target.value as PortfolioProject['project_label'],
                    })
                  }
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                >
                  <option value="Concept Project">Proyek Konsep</option>
                  <option value="Demo Project">Proyek Demo</option>
                  <option value="Client Project">Proyek Klien</option>
                </select>
              </label>
              <label className="space-y-1">
                <span>Urutan Tampil</span>
                <input
                  type="number"
                  min={1}
                  value={editing.display_order || 1}
                  onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 tabular-nums"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span>URL Gambar Sampul (atau unggah di bawah)</span>
              <input
                value={editing.cover_image_url || ''}
                onChange={(e) => setEditing({ ...editing, cover_image_url: e.target.value })}
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
              />
            </label>
            <label className="inline-flex items-center gap-2 border border-[#DED5C5] px-3 py-2 cursor-pointer hover:bg-[#EDE6D8]">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Mengunggah...' : 'Unggah Gambar Sampul (JPG/PNG/WebP)'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadCover} className="sr-only" />
            </label>

            <label className="block space-y-1">
              <span>Ringkasan *</span>
              <textarea
                rows={2}
                required
                value={editing.summary || ''}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
              />
            </label>
            <label className="block space-y-1">
              <span>Deskripsi Lengkap *</span>
              <textarea
                rows={3}
                required
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
              />
            </label>
            <label className="block space-y-1">
              <span>Fitur (satu per baris)</span>
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
              />
            </label>
            <label className="block space-y-1">
              <span>URL Demo Langsung (opsional)</span>
              <input
                value={editing.live_demo_url || ''}
                onChange={(e) => setEditing({ ...editing, live_demo_url: e.target.value })}
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
              />
            </label>

            <div className="flex items-center gap-6">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_featured)}
                  onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                />
                <span>Tampilkan di Beranda</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.is_published ?? true}
                  onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                />
                <span>Dipublikasikan</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#DED5C5]">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#DED5C5] cursor-pointer">
                Batal
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-[#29352D] text-[#F3EFE5] cursor-pointer">
                {saving ? 'Menyimpan...' : 'Simpan Proyek'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Entri Portofolio"
        description={`Hapus "${deleteTarget?.title || ''}" dari portofolio?`}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
