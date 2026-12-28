import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { useSite } from '@/src/context/SiteContext';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import type { Testimonial } from '@/src/types';

export default function TestimonialsAdminPage() {
  const { refresh: refreshPublic } = useSite();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Partial<Testimonial> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<Testimonial>('testimonials');
      setItems([...data].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat testimoni.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');
    const payload = {
      client_name: (editing.client_name || '').trim(),
      client_role: (editing.client_role || '').trim(),
      company_name: (editing.company_name || '').trim(),
      quote: (editing.quote || '').trim(),
      outcome: editing.outcome?.trim() || null,
      is_published: editing.is_published ?? false,
    };
    try {
      if (editing.id) {
        await updateRecord<Testimonial>('testimonials', editing.id, payload);
      } else {
        await createRecord<Testimonial>('testimonials', payload);
      }
      setEditing(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan testimoni.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setError('');
    try {
      await deleteRecord('testimonials', deleteTarget.id);
      setDeleteTarget(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus testimoni.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Testimoni Klien</h1>
          <p className="text-xs text-[#777B62] mt-1">Kelola ulasan klien yang ditampilkan pada halaman beranda.</p>
        </div>
        <button type="button" onClick={() => setEditing({ is_published: true })} className="inline-flex items-center gap-1.5 bg-[#29352D] text-[#F3EFE5] px-4 py-2 text-xs font-medium cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Testimoni</span>
        </button>
      </div>
      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}
      <div className="bg-[#FAF8F3] border border-[#DED5C5]">
        {loading ? <div className="p-6 h-24 skeleton-block" /> : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777B62]">Belum ada testimoni ditambahkan.</div>
        ) : (
          <div className="divide-y divide-[#DED5C5]">
            {items.map((t) => (
              <div key={t.id} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-[#29352D]">&ldquo;{t.quote}&rdquo;</p>
                  <p className="text-xs text-[#777B62]">{t.client_name} · {t.client_role}, {t.company_name} · {t.is_published ? 'Dipublikasikan' : 'Disembunyikan'}</p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <button type="button" onClick={() => setEditing(t)} className="text-xs underline cursor-pointer">Ubah</button>
                  <button type="button" onClick={() => setDeleteTarget(t)} className="text-[#8B2E2E] cursor-pointer" aria-label={`Hapus testimoni ${t.client_name}`}><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2821]/55 p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#DED5C5] pb-3">
              <h2 className="font-editorial text-2xl text-[#29352D]">Testimoni</h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer" aria-label="Tutup"><X className="w-4 h-4" /></button>
            </div>
            <label className="block space-y-1"><span>Nama Klien *</span><input required value={editing.client_name || ''} onChange={(e) => setEditing({ ...editing, client_name: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1"><span>Jabatan *</span><input required value={editing.client_role || ''} onChange={(e) => setEditing({ ...editing, client_role: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Perusahaan *</span><input required value={editing.company_name || ''} onChange={(e) => setEditing({ ...editing, company_name: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            </div>
            <label className="block space-y-1"><span>Kutipan Ulasan *</span><textarea rows={4} required value={editing.quote || ''} onChange={(e) => setEditing({ ...editing, quote: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            <label className="block space-y-1"><span>Hasil / Dampak (opsional)</span><input value={editing.outcome || ''} onChange={(e) => setEditing({ ...editing, outcome: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={Boolean(editing.is_published)} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} /><span>Tampilkan di beranda</span></label>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#DED5C5]">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#DED5C5] cursor-pointer">Batal</button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-[#29352D] text-[#F3EFE5] cursor-pointer disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog open={Boolean(deleteTarget)} title="Hapus Testimoni" description="Hapus testimoni ini?" confirmLabel="Hapus" destructive onConfirm={() => void handleDelete()} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
