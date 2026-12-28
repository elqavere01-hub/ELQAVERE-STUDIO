import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Download, Plus, Trash2, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { exportToCsv, formatCurrencyIdr, formatDateShort, formatMonthLabel } from '@/src/utils/format';
import type { BusinessTransaction } from '@/src/types';

const INCOME_CATEGORIES = [
  'DP Proyek',
  'Pelunasan Proyek',
  'Maintenance Bulanan',
  'Konsultasi & Desain',
  'Layanan Tambahan',
];

const EXPENSE_CATEGORIES = [
  'Domain & Hosting',
  'Lisensi & Tools',
  'Pemasaran & Iklan',
  'Honor Freelancer',
  'Operasional Studio',
];

export default function FinancePage() {
  const [items, setItems] = useState<BusinessTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'income' | 'expense'>('ALL');
  const [editing, setEditing] = useState<Partial<BusinessTransaction> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BusinessTransaction | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<BusinessTransaction>('transactions');
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data keuangan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const months = useMemo(() => {
    const set = new Set<string>();
    items.forEach((t) => {
      if (t.month_key) set.add(t.month_key);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((t) => {
      if (monthFilter !== 'ALL' && t.month_key !== monthFilter) return false;
      if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
      return true;
    });
  }, [items, monthFilter, typeFilter]);

  const summary = useMemo(() => {
    const incomePaid = filtered
      .filter((t) => t.type === 'income' && t.payment_status !== 'pending')
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const incomePending = filtered
      .filter((t) => t.type === 'income' && t.payment_status === 'pending')
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const expense = filtered
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    return { incomePaid, incomePending, expense, profit: incomePaid - expense };
  }, [filtered]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      const payload = {
        transaction_date: editing.transaction_date || new Date().toISOString().slice(0, 10),
        type: editing.type || 'income',
        category: editing.category || (editing.type === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]),
        description: (editing.description || '').trim(),
        amount: Number(editing.amount || 0),
        client_name: editing.client_name?.trim() || null,
        payment_status: editing.payment_status || 'paid',
      };
      if (editing.id) {
        await updateRecord('transactions', editing.id, payload);
      } else {
        await createRecord('transactions', payload);
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan transaksi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('transactions', deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus transaksi.');
    }
  };

  const handleExport = () => {
    exportToCsv(
      `elqavere-keuangan-${monthFilter === 'ALL' ? 'semua' : monthFilter}.csv`,
      ['Tanggal', 'Tipe', 'Kategori', 'Deskripsi', 'Klien', 'Status', 'Nominal (IDR)'],
      filtered.map((t) => [
        t.transaction_date,
        t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        t.category,
        t.description,
        t.client_name || '',
        t.payment_status === 'paid' ? 'Lunas' : 'Tertunda',
        t.amount,
      ]),
    );
  };

  const categoryOptions = editing?.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">
            Keuangan &amp; Arus Kas
          </h1>
          <p className="text-xs text-[#777B62] mt-1">
            Catat pemasukan dan pengeluaran studio untuk rangkuman bisnis bulanan otomatis.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExport}
            className="inline-flex items-center gap-2 border border-[#C8BCA8] bg-[#FAF8F3] px-4 py-2 text-xs font-medium text-[#29352D] hover:bg-[#EDE6D8] disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setEditing({
                transaction_date: new Date().toISOString().slice(0, 10),
                type: 'income',
                category: INCOME_CATEGORIES[0],
                description: '',
                amount: 0,
                payment_status: 'paid',
              })
            }
            className="inline-flex items-center gap-1.5 bg-[#29352D] text-[#F3EFE5] px-4 py-2 text-xs font-medium cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat Transaksi</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#DED5C5] bg-[#FAF8F3] divide-y lg:divide-y-0 lg:divide-x divide-[#DED5C5]">
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#777B62]">Pemasukan Lunas</p>
          <p className="font-editorial text-2xl text-[#29352D] tabular-nums">
            {formatCurrencyIdr(summary.incomePaid)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#777B62]">Pemasukan Tertunda</p>
          <p className="font-editorial text-2xl text-[#977C4F] tabular-nums">
            {formatCurrencyIdr(summary.incomePending)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#777B62]">Pengeluaran</p>
          <p className="font-editorial text-2xl text-[#8B2E2E] tabular-nums">
            {formatCurrencyIdr(summary.expense)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#777B62]">Saldo / Laba Bersih</p>
          <p className="font-editorial text-2xl text-[#29352D] tabular-nums font-medium">
            {formatCurrencyIdr(summary.profit)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 bg-[#FAF8F3] border border-[#DED5C5] p-4">
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-xs"
        >
          <option value="ALL">Semua Bulan</option>
          {months.map((mk) => (
            <option key={mk} value={mk}>
              {formatMonthLabel(mk)}
            </option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'ALL' | 'income' | 'expense')}
          className="bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-xs"
        >
          <option value="ALL">Semua Jenis</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#FAF8F3] border border-[#DED5C5] overflow-x-auto">
        {loading ? (
          <div className="p-6 h-32 skeleton-block" />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777B62]">
            Belum ada catatan transaksi. Klik &ldquo;Catat Transaksi&rdquo; untuk menambahkan pemasukan atau pengeluaran.
          </div>
        ) : (
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-[#DED5C5] text-left text-xs text-[#777B62]">
                <th className="py-3 px-4 font-medium">Tanggal</th>
                <th className="py-3 px-4 font-medium">Deskripsi</th>
                <th className="py-3 px-4 font-medium">Kategori</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Nominal</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED5C5]/70">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-[#F3EFE5]/60">
                  <td className="py-3 px-4 text-xs text-[#777B62] tabular-nums whitespace-nowrap">
                    {formatDateShort(t.transaction_date)}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#29352D]">{t.description}</p>
                    {t.client_name && (
                      <p className="text-xs text-[#777B62]">{t.client_name}</p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">
                    {t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} · {t.category}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">
                    {t.payment_status === 'paid' ? 'Lunas' : 'Tertunda'}
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-medium tabular-nums whitespace-nowrap ${
                      t.type === 'income' ? 'text-[#29352D]' : 'text-[#8B2E2E]'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {formatCurrencyIdr(t.amount)}
                  </td>
                  <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditing(t)}
                      className="text-xs underline cursor-pointer"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(t)}
                      aria-label={`Hapus ${t.description}`}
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
            className="w-full max-w-lg bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#DED5C5] pb-3">
              <h2 className="font-editorial text-2xl text-[#29352D]">
                {editing.id ? 'Ubah Transaksi' : 'Catat Transaksi Baru'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span>Jenis Transaksi</span>
                <select
                  value={editing.type || 'income'}
                  onChange={(e) => {
                    const nextType = e.target.value as 'income' | 'expense';
                    setEditing({
                      ...editing,
                      type: nextType,
                      category: nextType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0],
                    });
                  }}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                >
                  <option value="income">Pemasukan</option>
                  <option value="expense">Pengeluaran</option>
                </select>
              </label>

              <label className="space-y-1">
                <span>Tanggal</span>
                <input
                  type="date"
                  required
                  value={editing.transaction_date || ''}
                  onChange={(e) => setEditing({ ...editing, transaction_date: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 tabular-nums"
                />
              </label>

              <label className="space-y-1">
                <span>Kategori</span>
                <select
                  value={editing.category || categoryOptions[0]}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                >
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span>Status Pembayaran</span>
                <select
                  value={editing.payment_status || 'paid'}
                  onChange={(e) =>
                    setEditing({ ...editing, payment_status: e.target.value as 'paid' | 'pending' })
                  }
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                >
                  <option value="paid">Lunas</option>
                  <option value="pending">Tertunda</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span>Deskripsi *</span>
              <input
                required
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Contoh: DP Website Senja Bistro"
                className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span>Nominal (IDR) *</span>
                <input
                  type="number"
                  min={0}
                  required
                  value={editing.amount ?? 0}
                  onChange={(e) => setEditing({ ...editing, amount: Number(e.target.value) })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span>Nama Klien / Vendor (opsional)</span>
                <input
                  value={editing.client_name || ''}
                  onChange={(e) => setEditing({ ...editing, client_name: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#DED5C5]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 border border-[#DED5C5] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#29352D] text-[#F3EFE5] cursor-pointer"
              >
                {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Transaksi"
        description={`Hapus transaksi "${deleteTarget?.description || ''}"?`}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
