import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Download, Search, Trash2, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { useDebounce } from '@/src/hooks/useDebounce';
import { LEAD_STATUSES } from '@/src/data/defaults';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { exportToCsv, formatDateShort } from '@/src/utils/format';
import { buildWhatsAppUrl } from '@/src/services/whatsapp';
import type { Lead, LeadStatus } from '@/src/types';

const PAGE_SIZE = 10;

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<Lead | null>(null);
  const [editStatus, setEditStatus] = useState<LeadStatus>('New Lead');
  const [editPic, setEditPic] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<Lead>('leads');
      setLeads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data prospek.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = leads.filter((l) => {
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.request_code.toLowerCase().includes(q) ||
        l.full_name.toLowerCase().includes(q) ||
        l.business_name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.website_type.toLowerCase().includes(q)
      );
    });
    return sortOrder === 'newest' ? list : [...list].reverse();
  }, [leads, debouncedSearch, statusFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openLead = (lead: Lead) => {
    setSelected(lead);
    setEditStatus(lead.status);
    setEditPic(lead.assigned_pic || '');
    setEditNotes(lead.internal_notes || '');
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setError('');
    try {
      await updateRecord('leads', selected.id, {
        status: editStatus,
        assigned_pic: editPic.trim() || null,
        internal_notes: editNotes.trim() || null,
      });
      setSelected(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui prospek.');
    } finally {
      setSaving(false);
    }
  };

  const handleConvertClient = async (lead: Lead) => {
    setSaving(true);
    setError('');
    try {
      await createRecord('clients', {
        full_name: lead.full_name,
        business_name: lead.business_name,
        email: lead.email,
        whatsapp_number: lead.whatsapp_number,
        location: lead.location,
        instagram_url: lead.instagram_url,
        consultation_history: `Dikonversi dari prospek ${lead.request_code} (${lead.website_type})`,
        source_lead_id: lead.id,
      });
      await updateRecord('leads', lead.id, { status: 'Approved' });
      setSelected(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengonversi prospek menjadi klien.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await deleteRecord('leads', deleteTarget.id);
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus prospek.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = () => {
    exportToCsv(
      `elqavere-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Request ID', 'Name', 'Business', 'WhatsApp', 'Email', 'Location', 'Type', 'Budget', 'Status', 'PIC', 'Created'],
      filtered.map((l) => [
        l.request_code,
        l.full_name,
        l.business_name,
        l.whatsapp_number,
        l.email,
        l.location,
        l.website_type,
        l.budget_range,
        l.status,
        l.assigned_pic || '',
        l.created_at,
      ]),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Manajemen Prospek</h1>
          <p className="text-xs text-[#777B62] mt-1 tabular-nums">
            {filtered.length} data ditemukan
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 border border-[#C8BCA8] bg-[#FAF8F3] px-4 py-2 text-xs font-medium text-[#29352D] hover:bg-[#EDE6D8] disabled:opacity-50 cursor-pointer self-start"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Ekspor CSV</span>
        </button>
      </div>

      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#FAF8F3] border border-[#DED5C5] p-4">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-[#777B62] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari ID, nama, bisnis, email, atau jenis..."
            className="w-full bg-[#F3EFE5] border border-[#DED5C5] pl-9 pr-3 py-2 text-xs focus:border-[#29352D] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-xs focus:border-[#29352D] focus:outline-none"
          >
            <option value="All">Semua Status</option>
            {LEAD_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-xs focus:border-[#29352D] focus:outline-none"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#FAF8F3] border border-[#DED5C5] overflow-x-auto">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 skeleton-block" />
            ))}
          </div>
        ) : paged.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777B62]">
            Tidak ada prospek yang sesuai dengan filter saat ini.
          </div>
        ) : (
          <table className="w-full min-w-[820px] text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DED5C5] text-left text-xs text-[#777B62]">
                <th className="py-3 px-4 font-medium">ID Permintaan</th>
                <th className="py-3 px-4 font-medium">Klien / Bisnis</th>
                <th className="py-3 px-4 font-medium">Jenis Layanan</th>
                <th className="py-3 px-4 font-medium">Anggaran</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Tanggal</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED5C5]/70">
              {paged.map((lead) => (
                <tr key={lead.id} className="hover:bg-[#F3EFE5]/60">
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#29352D]">
                    {lead.request_code}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#29352D]">{lead.full_name}</p>
                    <p className="text-xs text-[#777B62]">{lead.business_name}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">{lead.website_type}</td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">{lead.budget_range}</td>
                  <td className="py-3 px-4 text-xs font-medium text-[#29352D]">{lead.status}</td>
                  <td className="py-3 px-4 text-xs text-[#777B62] tabular-nums whitespace-nowrap">
                    {formatDateShort(lead.created_at)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openLead(lead)}
                      className="text-xs font-medium text-[#29352D] underline cursor-pointer"
                    >
                      Tinjau
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(lead)}
                      aria-label={`Hapus ${lead.request_code}`}
                      className="text-[#8B2E2E] hover:opacity-75 p-1 inline-flex align-middle cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#5C544D]">
          <span>
            Halaman {page} dari {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 border border-[#DED5C5] bg-[#FAF8F3] disabled:opacity-40 cursor-pointer"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 border border-[#DED5C5] bg-[#FAF8F3] disabled:opacity-40 cursor-pointer"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}

      {/* Detail / Edit Drawer Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-[#1E2821]/50"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl h-full bg-[#FAF8F3] border-l border-[#DED5C5] overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#DED5C5] pb-4">
              <div>
                <p className="font-mono text-xs text-[#777B62] tabular-nums">
                  {selected.request_code}
                </p>
                <h2 className="font-editorial text-3xl text-[#29352D]">{selected.business_name}</h2>
                <p className="text-xs text-[#5C544D]">{selected.full_name} · {selected.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup detail prospek"
                className="p-2 border border-[#DED5C5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-[#38322D]">
              <p><strong>Email:</strong> {selected.email}</p>
              <p><strong>WhatsApp:</strong> {selected.whatsapp_number}</p>
              <p><strong>Jenis:</strong> {selected.website_type}</p>
              <p><strong>Anggaran:</strong> {selected.budget_range}</p>
              <p><strong>Target Selesai:</strong> {selected.target_completion || 'Fleksibel'}</p>
              <p><strong>Tujuan:</strong> {(selected.objectives || []).join(', ') || '—'}</p>
              <p><strong>Fitur:</strong> {(selected.required_features || []).join(', ') || '—'}</p>
              <p><strong>Referensi:</strong> {selected.reference_url || '—'}</p>
              <p className="pt-2 leading-relaxed text-[#5C544D] whitespace-pre-line">
                {selected.description}
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-[#DED5C5]">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#5C544D]">Status Pipeline</span>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm"
                >
                  {LEAD_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#5C544D]">PIC Penanggung Jawab</span>
                <input
                  type="text"
                  value={editPic}
                  onChange={(e) => setEditPic(e.target.value)}
                  placeholder="Nama anggota tim"
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#5C544D]">Catatan Internal</span>
                <textarea
                  rows={4}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-[#DED5C5] flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="bg-[#29352D] text-[#F3EFE5] px-5 py-2.5 text-xs font-medium hover:bg-[#1E2821] cursor-pointer"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Halo ${selected.full_name}, terima kasih telah menghubungi ELQAVERE Digital Studio terkait request ${selected.request_code}.`,
                  selected.whatsapp_number,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#C8BCA8] px-4 py-2.5 text-xs font-medium text-[#29352D]"
              >
                <span>Buka WhatsApp</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#B59A6C]" />
              </a>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleConvertClient(selected)}
                className="border border-[#C8BCA8] px-4 py-2.5 text-xs font-medium text-[#29352D] hover:bg-[#EDE6D8] cursor-pointer"
              >
                Jadikan Klien
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Prospek"
        description={`Apakah Anda yakin ingin menghapus permanen prospek ${deleteTarget?.request_code || ''}?`}
        confirmLabel="Hapus"
        destructive
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
