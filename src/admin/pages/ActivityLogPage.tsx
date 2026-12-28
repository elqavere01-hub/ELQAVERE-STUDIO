import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { fetchCollection } from '@/src/services/api';
import { exportToCsv, formatDateTime } from '@/src/utils/format';
import type { ActivityLog } from '@/src/types';

export default function ActivityLogPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchCollection<ActivityLog>('activity_logs');
        setLogs([...data].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')).slice(0, 200));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat log aktivitas.');
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const filtered = logs.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.action.toLowerCase().includes(q) ||
      l.actor_email.toLowerCase().includes(q) ||
      l.entity_type.toLowerCase().includes(q) ||
      (l.details || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Log Aktivitas</h1>
          <p className="text-xs text-[#777B62] mt-1">Riwayat audit login, perubahan data, penghapusan, dan pembaruan sandi.</p>
        </div>
        <button
          type="button"
          disabled={filtered.length === 0}
          onClick={() =>
            exportToCsv(
              `elqavere-activity-${new Date().toISOString().slice(0, 10)}.csv`,
              ['Waktu', 'Pengguna', 'Peran', 'Aksi', 'Entitas', 'Detail'],
              filtered.map((l) => [l.created_at, l.actor_email, l.actor_role || '', l.action, l.entity_type, l.details || '']),
            )
          }
          className="inline-flex items-center gap-2 border border-[#C8BCA8] bg-[#FAF8F3] px-4 py-2 text-xs font-medium cursor-pointer disabled:opacity-40 self-start"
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

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter berdasarkan aksi, pengguna, entitas, atau detail..."
        className="w-full max-w-md bg-[#FAF8F3] border border-[#DED5C5] px-4 py-2 text-xs"
      />

      <div className="bg-[#FAF8F3] border border-[#DED5C5] overflow-x-auto">
        {loading ? (
          <div className="p-6 h-32 skeleton-block" />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777B62]">Tidak ada log aktivitas yang cocok.</div>
        ) : (
          <table className="w-full min-w-[720px] text-xs">
            <thead>
              <tr className="border-b border-[#DED5C5] text-left text-[#777B62]">
                <th className="py-3 px-4 font-medium">Waktu</th>
                <th className="py-3 px-4 font-medium">Pengguna</th>
                <th className="py-3 px-4 font-medium">Aksi</th>
                <th className="py-3 px-4 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED5C5]/70">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-[#F3EFE5]/60">
                  <td className="py-2.5 px-4 tabular-nums whitespace-nowrap text-[#777B62]">{formatDateTime(l.created_at)}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap">{l.actor_email} <span className="text-[#777B62]">({l.actor_role || 'admin'})</span></td>
                  <td className="py-2.5 px-4 font-medium text-[#29352D]">{l.action} · {l.entity_type}</td>
                  <td className="py-2.5 px-4 text-[#5C544D]">{l.details || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
