import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileJson, FileSpreadsheet, FileText, KeyRound, Plus } from 'lucide-react';
import { apiRequest } from '@/src/services/api';
import {
  formatCurrencyIdr,
  formatDateTime,
  formatMonthLabel,
} from '@/src/utils/format';
import {
  downloadMonthlyCsv,
  downloadMonthlyHtmlReport,
  downloadMonthlyJson,
} from '@/src/utils/monthlyReport';
import type { ActivityLog, MonthlySummaryReport } from '@/src/types';

interface OverviewResponse {
  totals: {
    leads: number;
    new_leads: number;
    pending_proposals: number;
    clients: number;
    active_projects: number;
    completed_projects: number;
    total_income_all_time: number;
    total_expense_all_time: number;
  };
  trend: { month: string; leads: number; income: number; expense: number; profit: number }[];
  project_statuses: { status: string; count: number }[];
  recent_activities: ActivityLog[];
  available_months: string[];
  current_month_summary: MonthlySummaryReport;
}

export default function OverviewPage() {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [monthlyReport, setMonthlyReport] = useState<MonthlySummaryReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<OverviewResponse>('/api/admin/overview');
      setOverview(data);
      setSelectedMonth(data.current_month_summary.month);
      setMonthlyReport(data.current_month_summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleMonthChange = async (monthKey: string) => {
    setSelectedMonth(monthKey);
    setLoadingMonth(true);
    setError('');
    try {
      const report = await apiRequest<MonthlySummaryReport>(
        `/api/admin/monthly-summary?month=${encodeURIComponent(monthKey)}`,
      );
      setMonthlyReport(report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat rangkuman bulan.');
    } finally {
      setLoadingMonth(false);
    }
  };

  if (loading || !overview) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 skeleton-block" />
          ))}
        </div>
        <div className="h-64 skeleton-block" />
      </div>
    );
  }

  const m = monthlyReport?.metrics;
  const trendData = overview.trend.map((item) => ({
    ...item,
    label: formatMonthLabel(item.month).split(' ')[0].slice(0, 3) + ' ' + item.month.slice(2, 4),
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">
            Ringkasan &amp; Laporan Bisnis
          </h1>
          <p className="text-xs text-[#777B62] mt-1">
            Seluruh data tersimpan langsung pada database server admin ELQAVERE.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/finance"
            className="inline-flex items-center gap-1.5 text-xs font-medium border border-[#C8BCA8] bg-[#FAF8F3] text-[#29352D] px-3.5 py-2.5 hover:bg-[#EDE6D8] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat Transaksi</span>
          </Link>
          <Link
            to="/admin/security"
            className="inline-flex items-center gap-1.5 text-xs font-medium border border-[#C8BCA8] bg-[#FAF8F3] text-[#29352D] px-3.5 py-2.5 hover:bg-[#EDE6D8] transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#977C4F]" />
            <span>Ubah Sandi</span>
          </Link>
          <Link
            to="/admin/leads"
            className="text-xs font-medium bg-[#29352D] text-[#F3EFE5] px-4 py-2.5 hover:bg-[#1E2821] transition-colors"
          >
            Kelola Prospek
          </Link>
        </div>
      </div>

      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-3 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}

      {/* Overall KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 border border-[#DED5C5] bg-[#FAF8F3] divide-y lg:divide-y-0 lg:divide-x divide-[#DED5C5]">
        {[
          { label: 'Total Prospek', value: overview.totals.leads },
          { label: 'Prospek Baru', value: overview.totals.new_leads },
          { label: 'Total Klien', value: overview.totals.clients },
          { label: 'Proyek Aktif', value: overview.totals.active_projects },
          { label: 'Proyek Selesai', value: overview.totals.completed_projects },
        ].map((metric) => (
          <div key={metric.label} className="p-5 space-y-1.5">
            <p className="text-xs text-[#777B62]">{metric.label}</p>
            <p className="font-editorial text-4xl text-[#29352D] tabular-nums">{metric.value}</p>
          </div>
        ))}
      </div>

      {/* Monthly Business Summary & Downloads */}
      <section className="bg-[#FAF8F3] border border-[#DED5C5] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DED5C5] pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium tracking-[0.16em] text-[#977C4F]">
              Laporan Periodik
            </p>
            <h2 className="font-editorial text-3xl text-[#29352D]">
              Rangkuman Bisnis Bulanan
            </h2>
            <p className="text-xs text-[#5C544D]">
              Pilih bulan untuk meninjau performa penjualan, proyek, arus kas, dan mengunduh laporan.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <select
              value={selectedMonth}
              onChange={(e) => void handleMonthChange(e.target.value)}
              aria-label="Pilih bulan laporan"
              className="bg-[#F3EFE5] border border-[#C8BCA8] px-4 py-2.5 text-sm font-medium text-[#29352D] focus:border-[#29352D] focus:outline-none"
            >
              {overview.available_months.map((mk) => (
                <option key={mk} value={mk}>
                  {formatMonthLabel(mk)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingMonth || !monthlyReport || !m ? (
          <div className="h-36 skeleton-block" />
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="border border-[#DED5C5] bg-[#F3EFE5] p-4 space-y-1">
                <p className="text-[11px] text-[#777B62]">Pemasukan Lunas</p>
                <p className="font-editorial text-2xl text-[#29352D] tabular-nums">
                  {formatCurrencyIdr(m.total_income)}
                </p>
                {m.pending_income > 0 && (
                  <p className="text-[11px] text-[#977C4F] tabular-nums">
                    +{formatCurrencyIdr(m.pending_income)} tertunda
                  </p>
                )}
              </div>
              <div className="border border-[#DED5C5] bg-[#F3EFE5] p-4 space-y-1">
                <p className="text-[11px] text-[#777B62]">Total Pengeluaran</p>
                <p className="font-editorial text-2xl text-[#8B2E2E] tabular-nums">
                  {formatCurrencyIdr(m.total_expense)}
                </p>
              </div>
              <div className="border border-[#29352D]/30 bg-[#29352D] text-[#F3EFE5] p-4 space-y-1">
                <p className="text-[11px] text-[#DED5C5]/80">Laba Bersih</p>
                <p className="font-editorial text-2xl text-[#F3EFE5] tabular-nums">
                  {formatCurrencyIdr(m.net_profit)}
                </p>
              </div>
              <div className="border border-[#DED5C5] bg-[#F3EFE5] p-4 space-y-1">
                <p className="text-[11px] text-[#777B62]">Nilai Kontrak Baru</p>
                <p className="font-editorial text-2xl text-[#29352D] tabular-nums">
                  {formatCurrencyIdr(m.project_contract_value)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs border-t border-[#DED5C5] pt-5">
              <div>
                <span className="text-[#777B62] block">Prospek Bulan Ini</span>
                <span className="text-base font-medium text-[#29352D] tabular-nums">
                  {m.total_leads} permintaan
                </span>
              </div>
              <div>
                <span className="text-[#777B62] block">Tingkat Konversi</span>
                <span className="text-base font-medium text-[#29352D] tabular-nums">
                  {m.conversion_rate}% ({m.approved_leads} disetujui)
                </span>
              </div>
              <div>
                <span className="text-[#777B62] block">Klien Baru</span>
                <span className="text-base font-medium text-[#29352D] tabular-nums">
                  {m.new_clients} klien
                </span>
              </div>
              <div>
                <span className="text-[#777B62] block">Proyek Dimulai / Selesai</span>
                <span className="text-base font-medium text-[#29352D] tabular-nums">
                  {m.projects_started} / {m.projects_completed}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#DED5C5]">
              <button
                type="button"
                onClick={() => downloadMonthlyHtmlReport(monthlyReport)}
                className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-5 py-2.5 text-xs font-medium hover:bg-[#1E2821] transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#B59A6C]" />
                <span>Unduh Laporan Bulanan (Cetak / PDF)</span>
              </button>
              <button
                type="button"
                onClick={() => downloadMonthlyCsv(monthlyReport)}
                className="inline-flex items-center gap-2 border border-[#C8BCA8] bg-[#FAF8F3] text-[#29352D] px-4 py-2.5 text-xs font-medium hover:bg-[#EDE6D8] transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#777B62]" />
                <span>Unduh CSV (Excel)</span>
              </button>
              <button
                type="button"
                onClick={() => downloadMonthlyJson(monthlyReport)}
                className="inline-flex items-center gap-2 border border-[#C8BCA8] bg-[#FAF8F3] text-[#29352D] px-4 py-2.5 text-xs font-medium hover:bg-[#EDE6D8] transition-colors cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5 text-[#777B62]" />
                <span>Unduh JSON</span>
              </button>
              <span className="text-[11px] text-[#777B62] ml-auto inline-flex items-center gap-1">
                <Download className="w-3 h-3" />
                Periode: {formatMonthLabel(monthlyReport.month)}
              </span>
            </div>
          </>
        )}
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-[#29352D]">Arus Kas 6 Bulan Terakhir</h2>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DED5C5" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5C544D' }} />
                <YAxis tick={{ fontSize: 10, fill: '#5C544D' }} />
                <Tooltip
                  formatter={(value: unknown) => formatCurrencyIdr(Number(value || 0))}
                  contentStyle={{
                    backgroundColor: '#FAF8F3',
                    border: '1px solid #DED5C5',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="income" name="Pemasukan" fill="#29352D" />
                <Bar dataKey="expense" name="Pengeluaran" fill="#B59A6C" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-[#29352D]">Tren Prospek 6 Bulan</h2>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DED5C5" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5C544D' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5C544D' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF8F3',
                    border: '1px solid #DED5C5',
                    fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="leads" name="Prospek" stroke="#29352D" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-[#FAF8F3] border border-[#DED5C5] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-[#29352D]">Aktivitas Terbaru</h2>
          <Link to="/admin/activity" className="text-xs text-[#5C544D] hover:text-[#29352D]">
            Lihat Semua Log
          </Link>
        </div>

        {overview.recent_activities.length === 0 ? (
          <p className="text-xs text-[#777B62] py-6 border-t border-[#DED5C5]">
            Belum ada aktivitas tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-y border-[#DED5C5] text-left text-xs text-[#777B62]">
                  <th className="py-2.5 pr-4 font-medium">Aksi</th>
                  <th className="py-2.5 px-4 font-medium">Detail</th>
                  <th className="py-2.5 pl-4 font-medium text-right">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED5C5]/70">
                {overview.recent_activities.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F3EFE5]/60">
                    <td className="py-2.5 pr-4 font-medium text-[#29352D] whitespace-nowrap">
                      {item.action} · {item.entity_type}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-[#5C544D] max-w-xs truncate">
                      {item.details || '—'}
                    </td>
                    <td className="py-2.5 pl-4 text-xs text-[#777B62] text-right whitespace-nowrap tabular-nums">
                      {formatDateTime(item.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
