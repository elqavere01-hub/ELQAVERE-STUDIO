import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { useSite } from '@/src/context/SiteContext';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import type { FaqItem } from '@/src/types';

export default function FaqsAdminPage() {
  const { refresh: refreshPublic } = useSite();
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Partial<FaqItem> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FaqItem | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<FaqItem>('faqs');
      setItems([...data].sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar FAQ.');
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
      question: (editing.question || '').trim(),
      answer: (editing.answer || '').trim(),
      category: (editing.category || 'Umum').trim(),
      display_order: Number(editing.display_order || 1),
      is_published: editing.is_published ?? true,
    };
    try {
      if (editing.id) {
        await updateRecord<FaqItem>('faqs', editing.id, payload);
      } else {
        await createRecord<FaqItem>('faqs', payload);
      }
      setEditing(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan FAQ.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setError('');
    try {
      await deleteRecord('faqs', deleteTarget.id);
      setDeleteTarget(null);
      await load();
      await refreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus FAQ.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Manajemen FAQ</h1>
          <p className="text-xs text-[#777B62] mt-1">{items.length} pertanyaan</p>
        </div>
        <button type="button" onClick={() => setEditing({ category: 'Umum', display_order: items.length + 1, is_published: true })} className="inline-flex items-center gap-1.5 bg-[#29352D] text-[#F3EFE5] px-4 py-2 text-xs font-medium cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah FAQ</span>
        </button>
      </div>
      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}
      <div className="bg-[#FAF8F3] border border-[#DED5C5]">
        {loading ? <div className="p-6 h-24 skeleton-block" /> : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777B62]">Belum ada entri FAQ.</div>
        ) : (
          <div className="divide-y divide-[#DED5C5]">
            {items.map((f) => (
              <div key={f.id} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-medium text-sm text-[#29352D]">{f.question}</p>
                  <p className="text-xs text-[#5C544D]">{f.answer}</p>
                  <p className="text-[11px] text-[#777B62]">{f.category} · Urutan {f.display_order} · {f.is_published ? 'Dipublikasikan' : 'Disembunyikan'}</p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <button type="button" onClick={() => setEditing(f)} className="text-xs underline cursor-pointer">Ubah</button>
                  <button type="button" onClick={() => setDeleteTarget(f)} className="text-[#8B2E2E] cursor-pointer" aria-label={`Hapus FAQ ${f.question}`}><Trash2 className="w-3.5 h-3.5" /></button>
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
              <h2 className="font-editorial text-2xl text-[#29352D]">Entri FAQ</h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer" aria-label="Tutup"><X className="w-4 h-4" /></button>
            </div>
            <label className="block space-y-1"><span>Pertanyaan *</span><input required value={editing.question || ''} onChange={(e) => setEditing({ ...editing, question: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            <label className="block space-y-1"><span>Jawaban *</span><textarea rows={4} required value={editing.answer || ''} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1"><span>Kategori</span><input value={editing.category || ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2" /></label>
              <label className="space-y-1"><span>Urutan</span><input type="number" value={editing.display_order || 1} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 tabular-nums" /></label>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={editing.is_published ?? true} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} /><span>Dipublikasikan</span></label>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#DED5C5]">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#DED5C5] cursor-pointer">Batal</button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-[#29352D] text-[#F3EFE5] cursor-pointer disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </form>
        </div>
      )}
      <ConfirmDialog open={Boolean(deleteTarget)} title="Hapus FAQ" description="Hapus entri FAQ ini?" confirmLabel="Hapus" destructive onConfirm={() => void handleDelete()} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
