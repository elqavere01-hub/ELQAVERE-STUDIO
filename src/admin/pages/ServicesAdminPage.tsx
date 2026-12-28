import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { useSite } from '@/src/context/SiteContext';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { slugify } from '@/src/utils/format';
import type { ServiceItem } from '@/src/types';

export default function ServicesAdminPage() {
  const { refresh: refreshPublic } = useSite();
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);
  const [benefitsText, setBenefitsText] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<ServiceItem>('services');
      data.sort((a, b) => Number(a.display_order || 1) - Number(b.display_order || 1));
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat layanan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openEditor = (srv: Partial<ServiceItem>) => {
    setEditing(srv);
    setBenefitsText((srv.benefits || []).join('\n'));
    setFeaturesText((srv.features || []).join('\n'));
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
      short_description: (editing.short_description || '').trim(),
      description: (editing.description || '').trim(),
      complexity: editing.complexity || 'Standard',
      starting_price_note: (editing.starting_price_note || 'Estimasi berdasarkan cakupan').trim(),
      benefits: benefitsText.split('\n').map((s) => s.trim()).filter(Boolean),
      features: featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      is_active: editing.is_active ?? true,
      display_order: Number(editing.display_order || 1),
    };

    try {
      if (editing.id) {
        await updateRecord('services', editing.id, payload);
      } else {
        await createRecord('services', payload);
      }
      setEditing(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan layanan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('services', deleteTarget.id);
      setDeleteTarget(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus layanan.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Manajemen Layanan</h1>
          <p className="text-xs text-[#777B62] mt-1">{items.length} layanan dikonfigurasi</p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEditor({
              title: '',
              complexity: 'Standard',
              starting_price_note: 'Estimasi berdasarkan cakupan',
              is_active: true,
              display_order: items.length + 1,
            })
          }
          className="inline-flex items-center gap-1.5 bg-[#29352D] text-[#F3EFE5] px-4 py-2 text-xs font-medium cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Layanan</span>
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
          <div className="p-10 text-center text-sm text-[#777B62]">Belum ada layanan di database.</div>
        ) : (
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-[#DED5C5] text-left text-xs text-[#777B62]">
                <th className="py-3 px-4 font-medium">Layanan</th>
                <th className="py-3 px-4 font-medium">Kompleksitas</th>
                <th className="py-3 px-4 font-medium">Catatan Harga</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED5C5]/70">
              {items.map((srv) => (
                <tr key={srv.id} className="hover:bg-[#F3EFE5]/60">
                  <td className="py-3 px-4 font-medium text-[#29352D]">{srv.title}</td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">{srv.complexity}</td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">{srv.starting_price_note}</td>
                  <td className="py-3 px-4 text-xs">{srv.is_active ? 'Aktif' : 'Nonaktif'}</td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <button type="button" onClick={() => openEditor(srv)} className="text-xs underline cursor-pointer">
                      Ubah
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(srv)} className="text-[#8B2E2E] cursor-pointer">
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
          <form onSubmit={handleSave} className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#DED5C5] pb-3">
              <h2 className="font-editorial text-2xl text-[#29352D]">
                {editing.id ? 'Ubah Layanan' : 'Layanan Baru'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="block space-y-1">
              <span>Judul Layanan *</span>
              <input required value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span>Kompleksitas</span>
                <select value={editing.complexity || 'Standard'} onChange={(e) => setEditing({ ...editing, complexity: e.target.value as ServiceItem['complexity'] })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2">
                  <option value="Essential">Esensial</option>
                  <option value="Standard">Standar</option>
                  <option value="Advanced">Lanjutan</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </label>
              <label className="space-y-1">
                <span>Catatan Harga</span>
                <input value={editing.starting_price_note || ''} onChange={(e) => setEditing({ ...editing, starting_price_note: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" />
              </label>
            </div>
            <label className="block space-y-1">
              <span>Deskripsi Singkat *</span>
              <textarea rows={2} required value={editing.short_description || ''} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" />
            </label>
            <label className="block space-y-1">
              <span>Deskripsi Lengkap *</span>
              <textarea rows={3} required value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" />
            </label>
            <label className="block space-y-1">
              <span>Manfaat (satu per baris)</span>
              <textarea rows={3} value={benefitsText} onChange={(e) => setBenefitsText(e.target.value)} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" />
            </label>
            <label className="block space-y-1">
              <span>Fitur (satu per baris)</span>
              <textarea rows={3} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" />
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={editing.is_active ?? true} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
              <span>Aktif di situs publik</span>
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#DED5C5]">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#DED5C5] cursor-pointer">Batal</button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-[#29352D] text-[#F3EFE5] cursor-pointer">
                {saving ? 'Menyimpan...' : 'Simpan Layanan'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Layanan"
        description={`Hapus "${deleteTarget?.title || ''}"?`}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
