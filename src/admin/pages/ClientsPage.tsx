import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { formatDateShort } from '@/src/utils/format';
import type { Client } from '@/src/types';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Partial<Client> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<Client>('clients');
      setClients(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data klien.');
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
      full_name: (editing.full_name || '').trim(),
      business_name: (editing.business_name || '').trim(),
      email: (editing.email || '').trim(),
      whatsapp_number: (editing.whatsapp_number || '').trim(),
      location: editing.location?.trim() || null,
      instagram_url: editing.instagram_url?.trim() || null,
      consultation_history: editing.consultation_history?.trim() || null,
      internal_notes: editing.internal_notes?.trim() || null,
    };

    try {
      if (editing.id) {
        await updateRecord('clients', editing.id, payload);
      } else {
        await createRecord('clients', payload);
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data klien.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('clients', deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus klien.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Manajemen Klien</h1>
          <p className="text-xs text-[#777B62] mt-1">{clients.length} data klien</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ full_name: '', business_name: '', email: '', whatsapp_number: '' })}
          className="inline-flex items-center gap-1.5 bg-[#29352D] text-[#F3EFE5] px-4 py-2 text-xs font-medium cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Klien</span>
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
        ) : clients.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777B62]">
            Belum ada data klien. Tambahkan klien secara langsung atau konversi prospek yang disetujui.
          </div>
        ) : (
          <table className="w-full min-w-[700px] text-sm">
            <thead>
              <tr className="border-b border-[#DED5C5] text-left text-xs text-[#777B62]">
                <th className="py-3 px-4 font-medium">Bisnis</th>
                <th className="py-3 px-4 font-medium">Kontak</th>
                <th className="py-3 px-4 font-medium">Lokasi</th>
                <th className="py-3 px-4 font-medium">Ditambahkan</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED5C5]/70">
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-[#F3EFE5]/60">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#29352D]">{c.business_name}</p>
                    <p className="text-xs text-[#777B62]">{c.full_name}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">
                    <p>{c.email}</p>
                    <p className="tabular-nums">{c.whatsapp_number}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">{c.location || '—'}</td>
                  <td className="py-3 px-4 text-xs text-[#777B62] tabular-nums">
                    {formatDateShort(c.created_at)}
                  </td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="text-xs font-medium text-[#29352D] underline cursor-pointer"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      aria-label={`Hapus ${c.business_name}`}
                      className="text-[#8B2E2E] cursor-pointer"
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
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DED5C5] pb-3">
              <h2 className="font-editorial text-2xl text-[#29352D]">
                {editing.id ? 'Ubah Data Klien' : 'Klien Baru'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span>Nama Lengkap *</span>
                <input
                  required
                  value={editing.full_name || ''}
                  onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span>Nama Bisnis *</span>
                <input
                  required
                  value={editing.business_name || ''}
                  onChange={(e) => setEditing({ ...editing, business_name: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span>Email *</span>
                <input
                  type="email"
                  required
                  value={editing.email || ''}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span>WhatsApp *</span>
                <input
                  required
                  value={editing.whatsapp_number || ''}
                  onChange={(e) => setEditing({ ...editing, whatsapp_number: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              <span>Lokasi</span>
              <input
                value={editing.location || ''}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span>Riwayat Konsultasi</span>
              <textarea
                rows={3}
                value={editing.consultation_history || ''}
                onChange={(e) => setEditing({ ...editing, consultation_history: e.target.value })}
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span>Catatan Internal</span>
              <textarea
                rows={3}
                value={editing.internal_notes || ''}
                onChange={(e) => setEditing({ ...editing, internal_notes: e.target.value })}
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
              />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#DED5C5]">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs border border-[#DED5C5] cursor-pointer">
                Batal
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 text-xs bg-[#29352D] text-[#F3EFE5] cursor-pointer">
                {saving ? 'Menyimpan...' : 'Simpan Klien'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Klien"
        description={`Hapus permanen data ${deleteTarget?.business_name || 'klien ini'}?`}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
