import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Database, Download, RefreshCw, Upload } from 'lucide-react';
import { apiRequest, fetchCollection } from '@/src/services/api';
import { downloadJson, exportToCsv, formatDateTime } from '@/src/utils/format';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import type { DatabaseStats } from '@/src/types';

const TABLE_LABELS: Record<string, string> = {
  leads: 'Prospek',
  clients: 'Klien',
  projects: 'Proyek',
  project_updates: 'Pembaruan Proyek',
  transactions: 'Transaksi Keuangan',
  portfolio_projects: 'Portofolio',
  services: 'Layanan',
  pricing_packages: 'Paket & Harga',
  testimonials: 'Testimoni',
  faqs: 'FAQ',
  activity_logs: 'Log Aktivitas',
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DatabasePage() {
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [selectedTable, setSelectedTable] = useState<string>('leads');
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [pendingRestore, setPendingRestore] = useState<Record<string, unknown> | null>(null);

  const loadStatsAndTable = useCallback(async (tableName: string) => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, records] = await Promise.all([
        apiRequest<DatabaseStats>('/api/admin/database/stats'),
        fetchCollection<Record<string, unknown>>(tableName),
      ]);
      setStats(statsRes);
      setRows(records);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat informasi database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatsAndTable(selectedTable);
  }, [loadStatsAndTable, selectedTable]);

  const handleDownloadBackup = async () => {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const backup = await apiRequest<Record<string, unknown>>('/api/admin/database/backup');
      downloadJson(`elqavere-backup-database-${new Date().toISOString().slice(0, 10)}.json`, backup);
      setMessage('Cadangan penuh database (JSON) berhasil diunduh.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunduh cadangan database.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setMessage('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      if (typeof parsed !== 'object' || parsed === null) {
        setError('Format file cadangan JSON tidak valid.');
        return;
      }
      setPendingRestore(parsed);
    } catch {
      setError('File tidak dapat dibaca sebagai JSON yang valid.');
    }
  };

  const confirmRestore = async () => {
    if (!pendingRestore) return;
    setBusy(true);
    setError('');
    try {
      await apiRequest('/api/admin/database/restore', {
        method: 'POST',
        body: pendingRestore,
      });
      setPendingRestore(null);
      setMessage('Database berhasil dipulihkan. Sandi admin tetap aman dan tidak berubah.');
      await loadStatsAndTable(selectedTable);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memulihkan database.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportTableCsv = () => {
    if (rows.length === 0) return;
    const keys = Array.from(
      rows.reduce<Set<string>>((acc, row) => {
        Object.keys(row).forEach((k) => acc.add(k));
        return acc;
      }, new Set()),
    );
    exportToCsv(
      `elqavere-tabel-${selectedTable}-${new Date().toISOString().slice(0, 10)}.csv`,
      keys,
      rows.map((r) =>
        keys.map((k) => {
          const val = r[k];
          if (val === null || val === undefined) return '';
          if (typeof val === 'object') return JSON.stringify(val);
          return String(val);
        }),
      ),
    );
  };

  const previewColumns =
    rows.length > 0 ? Object.keys(rows[0]).filter((k) => k !== 'id').slice(0, 6) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">
            Database &amp; Ekspor Data
          </h1>
          <p className="text-xs text-[#777B62] mt-1">
            Pantau isi seluruh tabel, unduh cadangan penuh, dan ekspor CSV per tabel.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleDownloadBackup()}
            className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-4 py-2.5 text-xs font-medium hover:bg-[#1E2821] cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#B59A6C]" />
            <span>Unduh Backup Penuh (JSON)</span>
          </button>
          <label className="inline-flex items-center gap-2 border border-[#C8BCA8] bg-[#FAF8F3] text-[#29352D] px-4 py-2.5 text-xs font-medium hover:bg-[#EDE6D8] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Pulihkan Backup (JSON)</span>
            <input type="file" accept="application/json,.json" onChange={handleRestoreFile} className="sr-only" />
          </label>
        </div>
      </div>

      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}
      {message && (
        <div className="border border-[#29352D]/30 bg-[#29352D]/8 px-4 py-2.5 text-xs text-[#29352D]">
          {message}
        </div>
      )}

      {/* Database Health Overview */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#DED5C5] bg-[#FAF8F3] divide-y sm:divide-y-0 sm:divide-x divide-[#DED5C5]">
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#777B62]">Lokasi Penyimpanan</p>
            <p className="text-sm font-mono text-[#29352D] inline-flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#977C4F]" />
              {stats.storage_file}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#777B62]">Ukuran Database</p>
            <p className="font-editorial text-2xl text-[#29352D] tabular-nums">
              {formatBytes(stats.file_size_bytes)}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#777B62]">Pembaruan Terakhir</p>
            <p className="text-sm text-[#29352D] tabular-nums">
              {formatDateTime(stats.last_updated)}
            </p>
          </div>
        </div>
      )}

      {/* Table Selector Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {stats.tables.map((t) => {
            const active = selectedTable === t.name;
            return (
              <button
                key={t.name}
                type="button"
                onClick={() => setSelectedTable(t.name)}
                className={`text-left p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#29352D] text-[#F3EFE5] border-[#29352D]'
                    : 'bg-[#FAF8F3] text-[#38322D] border-[#DED5C5] hover:border-[#29352D]'
                }`}
              >
                <p className={`text-xs ${active ? 'text-[#DED5C5]/80' : 'text-[#777B62]'}`}>
                  {TABLE_LABELS[t.name] || t.name}
                </p>
                <p className="font-editorial text-2xl tabular-nums mt-0.5">{t.count}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Table Inspector */}
      <div className="bg-[#FAF8F3] border border-[#DED5C5] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DED5C5] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl text-[#29352D]">
              Tabel: {TABLE_LABELS[selectedTable] || selectedTable}
            </h2>
            <p className="text-xs text-[#777B62] tabular-nums">{rows.length} baris tersimpan</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void loadStatsAndTable(selectedTable)}
              className="inline-flex items-center gap-1.5 border border-[#DED5C5] px-3 py-1.5 text-xs hover:bg-[#EDE6D8] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Muat Ulang</span>
            </button>
            <button
              type="button"
              disabled={rows.length === 0}
              onClick={handleExportTableCsv}
              className="inline-flex items-center gap-1.5 border border-[#C8BCA8] px-3 py-1.5 text-xs font-medium hover:bg-[#EDE6D8] disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 h-32 skeleton-block" />
          ) : rows.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#777B62]">
              Tabel ini belum memiliki data tersimpan.
            </div>
          ) : (
            <table className="w-full min-w-[700px] text-xs">
              <thead>
                <tr className="border-b border-[#DED5C5] text-left text-[#777B62]">
                  {previewColumns.map((col) => (
                    <th key={col} className="py-3 px-4 font-medium whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED5C5]/70">
                {rows.slice(0, 50).map((row, idx) => (
                  <tr key={String(row.id || idx)} className="hover:bg-[#F3EFE5]/60">
                    {previewColumns.map((col) => {
                      const val = row[col];
                      const display =
                        val === null || val === undefined
                          ? '—'
                          : typeof val === 'object'
                          ? JSON.stringify(val)
                          : String(val);
                      return (
                        <td key={col} className="py-2.5 px-4 max-w-[220px] truncate text-[#38322D]">
                          {display}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingRestore)}
        title="Pulihkan Database dari Backup?"
        description="Data tabel yang terdapat di file backup akan menggantikan data saat ini. Sandi admin Anda akan tetap terjaga."
        confirmLabel="Pulihkan Sekarang"
        destructive
        busy={busy}
        onConfirm={() => void confirmRestore()}
        onCancel={() => setPendingRestore(null)}
      />
    </div>
  );
}
