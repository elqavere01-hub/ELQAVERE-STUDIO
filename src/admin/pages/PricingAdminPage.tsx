import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { useSite } from '@/src/context/SiteContext';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import type { PricingPackage } from '@/src/types';

export default function PricingAdminPage() {
  const { refresh: refreshPublic } = useSite();
  const [items, setItems] = useState<PricingPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Partial<PricingPackage> | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PricingPackage | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<PricingPackage>('pricing_packages');
      setItems([...data].sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat paket harga.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openEditor = (pkg: Partial<PricingPackage>) => {
    setEditing(pkg);
    setFeaturesText((pkg.features || []).join('\n'));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');
    const payload = {
      code: (editing.code || editing.name || 'PACKAGE').toUpperCase().trim(),
      name: (editing.name || '').trim(),
      audience: (editing.audience || '').trim(),
      description: (editing.description || '').trim(),
      price_label: (editing.price_label || 'Penawaran Khusus').trim(),
      price_note: (editing.price_note || '').trim(),
      pages_included: (editing.pages_included || '').trim(),
      admin_dashboard: (editing.admin_dashboard || '').trim(),
      revisions: (editing.revisions || '').trim(),
      timeline: (editing.timeline || '').trim(),
      domain_info: (editing.domain_info || '').trim(),
      hosting_info: (editing.hosting_info || '').trim(),
      maintenance_info: (editing.maintenance_info || '').trim(),
      additional_costs: (editing.additional_costs || '').trim(),
      features: featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      is_popular: Boolean(editing.is_popular),
      is_active: editing.is_active ?? true,
      display_order: Number(editing.display_order || 1),
    };

    try {
      if (editing.id) {
        await updateRecord<PricingPackage>('pricing_packages', editing.id, payload);
      } else {
        await createRecord<PricingPackage>('pricing_packages', payload);
      }
      setEditing(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan paket harga.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setError('');
    try {
      await deleteRecord('pricing_packages', deleteTarget.id);
      setDeleteTarget(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus paket harga.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Manajemen Harga</h1>
          <p className="text-xs text-[#777B62] mt-1">{items.length} paket</p>
        </div>
        <button
          type="button"
          onClick={() => openEditor({ name: '', price_label: 'Penawaran Khusus', is_active: true, display_order: items.length + 1 })}
          className="inline-flex items-center gap-1.5 bg-[#29352D] text-[#F3EFE5] px-4 py-2 text-xs font-medium cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Paket</span>
        </button>
      </div>

      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 h-40 skeleton-block" />
        ) : items.length === 0 ? (
          <div className="col-span-3 bg-[#FAF8F3] border border-[#DED5C5] p-10 text-center text-sm text-[#777B62]">
            Belum ada paket harga di database.
          </div>
        ) : (
          items.map((pkg) => (
            <div key={pkg.id} className="bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-[#977C4F]">{pkg.is_popular ? 'Direkomendasikan' : 'Paket'}</p>
                  <h2 className="font-editorial text-2xl text-[#29352D]">{pkg.name}</h2>
                  <p className="text-sm font-medium text-[#38322D] mt-1">{pkg.price_label}</p>
                </div>
                <div className="space-x-2">
                  <button type="button" onClick={() => openEditor(pkg)} className="text-xs underline cursor-pointer">Ubah</button>
                  <button type="button" onClick={() => setDeleteTarget(pkg)} className="text-[#8B2E2E] cursor-pointer" aria-label={`Hapus ${pkg.name}`}>
                    <Trash2 className="w-3.5 h-3.5 inline" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#5C544D]">{pkg.audience}</p>
              <p className="text-xs text-[#777B62]">{pkg.pages_included} · {pkg.timeline}</p>
            </div>
          ))
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2821]/55 p-4">
          <form onSubmit={handleSave} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#DED5C5] pb-3">
              <h2 className="font-editorial text-2xl text-[#29352D]">{editing.id ? 'Ubah Paket' : 'Paket Baru'}</h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer" aria-label="Tutup"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1"><span>Nama Paket *</span><input required value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Label Harga *</span><input required value={editing.price_label || ''} onChange={(e) => setEditing({ ...editing, price_label: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Halaman Termasuk</span><input value={editing.pages_included || ''} onChange={(e) => setEditing({ ...editing, pages_included: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Dashboard Admin</span><input value={editing.admin_dashboard || ''} onChange={(e) => setEditing({ ...editing, admin_dashboard: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Revisi</span><input value={editing.revisions || ''} onChange={(e) => setEditing({ ...editing, revisions: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Estimasi Waktu</span><input value={editing.timeline || ''} onChange={(e) => setEditing({ ...editing, timeline: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Info Domain</span><input value={editing.domain_info || ''} onChange={(e) => setEditing({ ...editing, domain_info: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Info Hosting</span><input value={editing.hosting_info || ''} onChange={(e) => setEditing({ ...editing, hosting_info: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Pemeliharaan</span><input value={editing.maintenance_info || ''} onChange={(e) => setEditing({ ...editing, maintenance_info: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Biaya Tambahan</span><input value={editing.additional_costs || ''} onChange={(e) => setEditing({ ...editing, additional_costs: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            </div>
            <label className="block space-y-1"><span>Target Audiens</span><input value={editing.audience || ''} onChange={(e) => setEditing({ ...editing, audience: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            <label className="block space-y-1"><span>Deskripsi</span><textarea rows={2} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            <label className="block space-y-1"><span>Fitur (satu per baris)</span><textarea rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            <div className="flex flex-wrap gap-6 items-center">
              <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={Boolean(editing.is_popular)} onChange={(e) => setEditing({ ...editing, is_popular: e.target.checked })} /><span>Tandai sebagai Rekomendasi</span></label>
              <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={editing.is_active ?? true} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /><span>Aktif</span></label>
              <label className="inline-flex items-center gap-2"><span>Urutan</span><input type="number" value={editing.display_order || 1} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} className="w-20 bg-[#F3EFE5] border border-[#DED5C5] px-2 py-1 tabular-nums" /></label>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#DED5C5]">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#DED5C5] cursor-pointer">Batal</button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-[#29352D] text-[#F3EFE5] cursor-pointer disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan Paket'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Paket"
        description={`Hapus "${deleteTarget?.name || ''}"?`}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
