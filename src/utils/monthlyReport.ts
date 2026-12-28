import {
  downloadJson,
  downloadTextFile,
  escapeHtml,
  exportToCsv,
  formatCurrencyIdr,
  formatDateShort,
  formatDateTime,
  formatMonthLabel,
} from '@/src/utils/format';
import type { MonthlySummaryReport } from '@/src/types';

export function downloadMonthlyCsv(report: MonthlySummaryReport): void {
  const m = report.metrics;
  const rows: (string | number | null | undefined)[][] = [
    ['RINGKASAN EKSEKUTIF', formatMonthLabel(report.month), ''],
    ['Total Prospek Masuk', m.total_leads, ''],
    ['Prospek Disetujui', m.approved_leads, ''],
    ['Tingkat Konversi (%)', `${m.conversion_rate}%`, ''],
    ['Klien Baru', m.new_clients, ''],
    ['Proyek Dimulai', m.projects_started, ''],
    ['Proyek Selesai', m.projects_completed, ''],
    ['Nilai Kontrak Proyek Baru', m.project_contract_value, formatCurrencyIdr(m.project_contract_value)],
    ['Total Pemasukan (Lunas)', m.total_income, formatCurrencyIdr(m.total_income)],
    ['Pemasukan Tertunda', m.pending_income, formatCurrencyIdr(m.pending_income)],
    ['Total Pengeluaran', m.total_expense, formatCurrencyIdr(m.total_expense)],
    ['Laba Bersih', m.net_profit, formatCurrencyIdr(m.net_profit)],
    ['', '', ''],
    ['DAFTAR TRANSAKSI KEUANGAN', '', ''],
    ['Tanggal', 'Tipe', 'Kategori', 'Deskripsi', 'Klien', 'Status', 'Nominal (IDR)'],
    ...report.records.transactions.map((t) => [
      t.transaction_date,
      t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      t.category,
      t.description,
      t.client_name || '',
      t.payment_status === 'paid' ? 'Lunas' : 'Tertunda',
      t.amount,
    ]),
    ['', '', ''],
    ['DAFTAR PROSPEK BULAN INI', '', ''],
    ['ID Request', 'Nama', 'Bisnis', 'Jenis Website', 'Anggaran', 'Status', 'Tanggal'],
    ...report.records.leads.map((l) => [
      l.request_code,
      l.full_name,
      l.business_name,
      l.website_type,
      l.budget_range,
      l.status,
      formatDateShort(l.created_at),
    ]),
    ['', '', ''],
    ['DAFTAR PROYEK DIMULAI', '', ''],
    ['Kode', 'Judul Proyek', 'Klien', 'Layanan', 'Status', 'Progres', 'Nilai Kontrak (IDR)'],
    ...report.records.projects_started.map((p) => [
      p.project_code,
      p.title,
      p.client_name || '',
      p.service_type,
      p.status,
      `${p.progress}%`,
      p.contract_value || 0,
    ]),
  ];

  exportToCsv(`elqavere-rangkuman-bisnis-${report.month}.csv`, ['Kolom 1', 'Kolom 2', 'Kolom 3', 'Kolom 4', 'Kolom 5', 'Kolom 6', 'Kolom 7'], rows);
}

export function downloadMonthlyJson(report: MonthlySummaryReport): void {
  downloadJson(`elqavere-rangkuman-bisnis-${report.month}.json`, report);
}

export function downloadMonthlyHtmlReport(report: MonthlySummaryReport): void {
  const m = report.metrics;
  const label = escapeHtml(formatMonthLabel(report.month));
  const generatedAt = escapeHtml(formatDateTime(report.generated_at));

  const txRows =
    report.records.transactions.length === 0
      ? `<tr><td colspan="6" style="text-align:center;color:#777B62;padding:18px;">Belum ada transaksi pada bulan ini.</td></tr>`
      : report.records.transactions
          .map(
            (t) => `
        <tr>
          <td>${escapeHtml(formatDateShort(t.transaction_date))}</td>
          <td>${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td>
          <td>${escapeHtml(t.category)}</td>
          <td>${escapeHtml(t.description)}</td>
          <td>${t.payment_status === 'paid' ? 'Lunas' : 'Tertunda'}</td>
          <td style="text-align:right;font-variant-numeric:tabular-nums;color:${t.type === 'income' ? '#29352D' : '#8B2E2E'};">
            ${t.type === 'income' ? '+' : '-'}${escapeHtml(formatCurrencyIdr(t.amount))}
          </td>
        </tr>`,
          )
          .join('');

  const leadRows =
    report.records.leads.length === 0
      ? `<tr><td colspan="5" style="text-align:center;color:#777B62;padding:18px;">Belum ada prospek baru pada bulan ini.</td></tr>`
      : report.records.leads
          .map(
            (l) => `
        <tr>
          <td style="font-family:monospace;">${escapeHtml(l.request_code)}</td>
          <td>${escapeHtml(l.business_name)} (${escapeHtml(l.full_name)})</td>
          <td>${escapeHtml(l.website_type)}</td>
          <td>${escapeHtml(l.budget_range)}</td>
          <td>${escapeHtml(l.status)}</td>
        </tr>`,
          )
          .join('');

  const projectRows =
    report.records.projects_started.length === 0
      ? `<tr><td colspan="5" style="text-align:center;color:#777B62;padding:18px;">Belum ada proyek baru pada bulan ini.</td></tr>`
      : report.records.projects_started
          .map(
            (p) => `
        <tr>
          <td style="font-family:monospace;">${escapeHtml(p.project_code)}</td>
          <td>${escapeHtml(p.title)}</td>
          <td>${escapeHtml(p.client_name || 'Internal')}</td>
          <td>${escapeHtml(p.status)} (${escapeHtml(p.progress)}%)</td>
          <td style="text-align:right;font-variant-numeric:tabular-nums;">${escapeHtml(formatCurrencyIdr(p.contract_value || 0))}</td>
        </tr>`,
          )
          .join('');

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Rangkuman Bisnis Bulanan ELQAVERE — ${label}</title>
  <style>
    body { font-family: 'Georgia', serif; background: #F3EFE5; color: #38322D; margin: 0; padding: 36px 24px; }
    .sheet { max-width: 960px; margin: 0 auto; background: #FAF8F3; border: 1px solid #DED5C5; padding: 48px; }
    .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #29352D; padding-bottom: 20px; margin-bottom: 32px; gap: 16px; }
    .brand { font-size: 28px; letter-spacing: 0.14em; color: #29352D; margin: 0; }
    .sub { font-family: system-ui, sans-serif; font-size: 11px; letter-spacing: 0.2em; color: #777B62; margin-top: 4px; text-transform: uppercase; }
    .meta { font-family: system-ui, sans-serif; font-size: 12px; color: #5C544D; text-align: right; }
    h2 { font-size: 20px; color: #29352D; margin: 32px 0 14px; font-weight: normal; border-bottom: 1px solid #DED5C5; padding-bottom: 8px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 28px; }
    .kpi { border: 1px solid #DED5C5; background: #F3EFE5; padding: 14px 16px; }
    .kpi-label { font-family: system-ui, sans-serif; font-size: 11px; color: #777B62; text-transform: uppercase; letter-spacing: 0.08em; }
    .kpi-val { font-size: 22px; color: #29352D; margin-top: 6px; font-variant-numeric: tabular-nums; }
    table { width: 100%; border-collapse: collapse; font-family: system-ui, sans-serif; font-size: 12px; }
    th { text-align: left; padding: 10px 8px; border-bottom: 1px solid #29352D; color: #29352D; font-weight: 600; }
    td { padding: 9px 8px; border-bottom: 1px solid #DED5C5; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #DED5C5; font-family: system-ui, sans-serif; font-size: 11px; color: #777B62; display: flex; justify-content: space-between; }
    .print-btn { font-family: system-ui, sans-serif; font-size: 12px; background: #29352D; color: #F3EFE5; border: none; padding: 10px 18px; cursor: pointer; margin-bottom: 16px; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; padding: 24px; } .print-btn { display: none; } }
  </style>
</head>
<body>
  <div style="max-width:960px;margin:0 auto;">
    <button class="print-btn" onclick="window.print()">Cetak / Simpan sebagai PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div>
        <h1 class="brand">ELQAVERE</h1>
        <div class="sub">Digital Studio · Rangkuman Bisnis Bulanan</div>
      </div>
      <div class="meta">
        <div><strong>Periode:</strong> ${label}</div>
        <div>Dicetak: ${generatedAt}</div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-label">Total Prospek</div><div class="kpi-val">${m.total_leads}</div></div>
      <div class="kpi"><div class="kpi-label">Konversi Klien</div><div class="kpi-val">${m.conversion_rate}% (${m.new_clients} baru)</div></div>
      <div class="kpi"><div class="kpi-label">Proyek Baru / Selesai</div><div class="kpi-val">${m.projects_started} / ${m.projects_completed}</div></div>
      <div class="kpi"><div class="kpi-label">Nilai Kontrak</div><div class="kpi-val" style="font-size:16px;">${escapeHtml(formatCurrencyIdr(m.project_contract_value))}</div></div>
      <div class="kpi"><div class="kpi-label">Pemasukan Lunas</div><div class="kpi-val" style="font-size:16px;">${escapeHtml(formatCurrencyIdr(m.total_income))}</div></div>
      <div class="kpi"><div class="kpi-label">Pemasukan Tertunda</div><div class="kpi-val" style="font-size:16px;">${escapeHtml(formatCurrencyIdr(m.pending_income))}</div></div>
      <div class="kpi"><div class="kpi-label">Total Pengeluaran</div><div class="kpi-val" style="font-size:16px;color:#8B2E2E;">${escapeHtml(formatCurrencyIdr(m.total_expense))}</div></div>
      <div class="kpi"><div class="kpi-label">Laba Bersih</div><div class="kpi-val" style="font-size:16px;font-weight:bold;">${escapeHtml(formatCurrencyIdr(m.net_profit))}</div></div>
    </div>

    <h2>Rincian Transaksi Keuangan</h2>
    <table>
      <thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Deskripsi</th><th>Status</th><th style="text-align:right;">Nominal</th></tr></thead>
      <tbody>${txRows}</tbody>
    </table>

    <h2>Prospek Masuk (${report.records.leads.length})</h2>
    <table>
      <thead><tr><th>ID</th><th>Bisnis / Klien</th><th>Layanan</th><th>Anggaran</th><th>Status</th></tr></thead>
      <tbody>${leadRows}</tbody>
    </table>

    <h2>Proyek Dimulai (${report.records.projects_started.length})</h2>
    <table>
      <thead><tr><th>Kode</th><th>Judul Proyek</th><th>Klien</th><th>Status</th><th style="text-align:right;">Nilai Kontrak</th></tr></thead>
      <tbody>${projectRows}</tbody>
    </table>

    <div class="footer">
      <span>ELQAVERE DIGITAL STUDIO — Dokumen Rahasia Internal</span>
      <span>Periode Laporan: ${label}</span>
    </div>
  </div>
</body>
</html>`;

  downloadTextFile(`elqavere-laporan-bisnis-${report.month}.html`, html, 'text/html;charset=utf-8;');
}
