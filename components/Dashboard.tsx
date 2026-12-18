import React, { useMemo, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { Budget, TransactionType, SchoolProfile } from '../types';
import {
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Target,
  PieChart as PieChartIcon,
  Activity,
  AlertTriangle,
  XCircle,
  FileText,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { generatePDFHeader, generateSignatures, formatCurrency, defaultTableStyles } from '../lib/pdfUtils';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PageHeader, StatCard } from './ui/AdminPrimitives';

interface DashboardProps {
  data: Budget[];
  profile: SchoolProfile | null;
}

const COLORS = ['#0d9488', '#0284c7', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#64748b', '#14b8a6'];

const BOS_LARANGAN = [
  'Disimpan dengan maksud dibungakan.',
  'Dipinjamkan kepada pihak lain.',
  'Membeli software/perangkat lunak untuk pelaporan keuangan BOS atau software sejenis.',
  'Membiayai kegiatan yang tidak menjadi prioritas sekolah (studi banding, tur studi/karya wisata, dan sejenisnya).',
  'Membayar iuran kegiatan yang diselenggarakan oleh UPTD kecamatan/kabupaten/kota/provinsi/pusat, atau pihak lainnya.',
  'Membayar bonus dan transportasi rutin untuk guru.',
  'Membiayai akomodasi untuk kegiatan yang diselenggarakan oleh pihak lain.',
  'Membeli pakaian/seragam/sepatu bagi guru/peserta didik untuk kepentingan pribadi (bukan inventaris sekolah).',
  'Digunakan untuk rehabilitasi sedang dan berat.',
  'Membangun gedung/ruangan baru (kecuali SD/SMP yang belum punya jamban/WC/kantin sehat).',
  'Membeli Lembar Kerja Siswa (LKS) dan bahan/peralatan yang tidak mendukung proses pembelajaran.',
  'Menanamkan saham.',
  'Membiayai kegiatan yang telah dibiayai dari sumber dana pemerintah pusat/daerah atau sumber lainnya.',
  'Membiayai iuran dalam rangka upacara peringatan hari besar nasional atau upacara/acara keagamaan.',
  'Membiayai kegiatan pelatihan/sosialisasi terkait program BOS yang diselenggarakan lembaga di luar dinas pendidikan resmi.',
];

const formatRupiah = (num: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

const Dashboard: React.FC<DashboardProps> = ({ data, profile }) => {
  const [showAllLarangan, setShowAllLarangan] = useState(false);

  const stats = useMemo(() => {
    const income = data
      .filter((d) => d.type === TransactionType.INCOME)
      .reduce((acc, curr) => acc + curr.amount, 0);
    const plannedExpense = data
      .filter((d) => d.type === TransactionType.EXPENSE)
      .reduce((acc, curr) => acc + curr.amount, 0);
    const realizedExpense = data
      .filter((d) => d.type === TransactionType.EXPENSE)
      .reduce((acc, curr) => {
        const itemTotal = curr.realizations?.reduce((rAcc, r) => rAcc + r.amount, 0) || 0;
        return acc + itemTotal;
      }, 0);
    const cashBalance = income - realizedExpense;
    const absorptionRate = plannedExpense > 0 ? (realizedExpense / plannedExpense) * 100 : 0;

    return { income, plannedExpense, realizedExpense, cashBalance, absorptionRate };
  }, [data]);

  const expenseByComponent = useMemo(() => {
    const expenses = data.filter((d) => d.type === TransactionType.EXPENSE);
    const grouped: Record<string, number> = {};

    expenses.forEach((item) => {
      const itemRealized = item.realizations?.reduce((rAcc, r) => rAcc + r.amount, 0) || 0;
      if (itemRealized > 0) {
        const rawKey = item.bosp_component || item.category;
        const key = rawKey.includes('.') ? rawKey.split('.').slice(1).join('.').trim() : rawKey;
        grouped[key] = (grouped[key] || 0) + itemRealized;
      }
    });

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  const monthlyTrend = useMemo(() => {
    const grouped: Record<string, { income: number; expense: number }> = {};
    const ORDER = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    ORDER.forEach((m) => (grouped[m] = { income: 0, expense: 0 }));

    data.forEach((item) => {
      if (item.type === TransactionType.INCOME) {
        const dateObj = new Date(item.date);
        const month = dateObj.toLocaleString('id-ID', { month: 'short' });
        if (grouped[month]) grouped[month].income += item.amount;
      } else if (item.realizations) {
        item.realizations.forEach((r) => {
          const dateObj = new Date(r.date);
          const month = dateObj.toLocaleString('id-ID', { month: 'short' });
          if (grouped[month]) grouped[month].expense += r.amount;
        });
      }
    });

    return Object.entries(grouped)
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => ORDER.indexOf(a.name) - ORDER.indexOf(b.name));
  }, [data]);

  const handlePrintSummary = () => {
    const doc = new jsPDF();
    const startY = generatePDFHeader(doc, profile, 'Ringkasan Eksekutif RKAS');

    autoTable(doc, {
      ...defaultTableStyles,
      startY,
      head: [['Indikator Keuangan', 'Nilai Nominal']],
      body: [
        ['Total Penerimaan (BOSP)', formatCurrency(stats.income)],
        ['Total Rencana Belanja', formatCurrency(stats.plannedExpense)],
        ['Total Realisasi (SPJ)', formatCurrency(stats.realizedExpense)],
        ['Sisa Saldo Kas', formatCurrency(stats.cashBalance)],
        ['Persentase Penyerapan', `${stats.absorptionRate.toFixed(2)}%`],
      ],
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFont('helvetica', 'bold');
    doc.text('Realisasi Per Komponen BOSP', 15, finalY);

    autoTable(doc, {
      ...defaultTableStyles,
      startY: finalY + 5,
      head: [['Nama Komponen', 'Total Realisasi']],
      body: expenseByComponent.map((c) => [c.name, formatCurrency(c.value)]),
    });

    generateSignatures(doc, profile, (doc as any).lastAutoTable.finalY + 20);
    doc.save(`Ringkasan_Dashboard_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const aiInsight = useMemo(() => {
    if (stats.plannedExpense === 0) {
      return 'Belum ada Rencana Anggaran (RKAS) yang diinput. Silakan buat perencanaan terlebih dahulu.';
    }
    if (stats.absorptionRate < 25) {
      return `Serapan anggaran masih rendah (${stats.absorptionRate.toFixed(1)}%). Segera lakukan realisasi program sesuai RKAS untuk menghindari penumpukan di akhir tahun.`;
    }
    if (stats.absorptionRate > 80 && stats.cashBalance > 0) {
      return `Serapan anggaran sudah mencapai ${stats.absorptionRate.toFixed(1)}%. Pastikan sisa saldo ${formatRupiah(stats.cashBalance)} difokuskan untuk kebutuhan esensial dan pelaporan SPJ selesai tepat waktu.`;
    }
    if (stats.cashBalance <= 0 && stats.plannedExpense > 0) {
      return 'Peringatan: Saldo kas kosong atau minus. Periksa kembali entri penerimaan dan pengeluaran serta pastikan dana cair sebelum melakukan realisasi.';
    }
    return `Kondisi keuangan stabil. Serapan saat ini ${stats.absorptionRate.toFixed(1)}% dengan sisa pagu ${formatRupiah(stats.plannedExpense - stats.realizedExpense)}. Lanjutkan eksekusi program sesuai jadwal BOSP.`;
  }, [stats]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white px-3.5 py-2.5 rounded-xl shadow-lg border border-slate-200 text-xs">
        <p className="font-bold text-slate-900 mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between gap-4 mb-1 last:mb-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-600 font-medium">
                {entry.name === 'income' ? 'Pemasukan' : entry.name === 'expense' ? 'Pengeluaran' : entry.name}
              </span>
            </div>
            <span className="font-bold tabular-nums text-slate-900">{formatRupiah(entry.value)}</span>
          </div>
        ))}
      </div>
    );
  };

  const visibleLarangan = showAllLarangan ? BOS_LARANGAN : BOS_LARANGAN.slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ringkasan Keuangan Sekolah"
        badge={`TA ${profile?.fiscalYear || new Date().getFullYear()}`}
        description={`Pantau pendapatan BOSP, realisasi SPJ, saldo kas, dan kepatuhan anggaran ${profile?.name || 'sekolah'}.`}
        actions={
          <button
            type="button"
            onClick={handlePrintSummary}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <FileText size={15} />
            Cetak Ringkasan PDF
          </button>
        }
      />

      {/* Financial Insight Callout */}
      <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-4 flex items-start gap-3.5">
        <div className="w-8 h-8 rounded-lg bg-white border border-teal-200/70 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles size={16} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-teal-800 uppercase tracking-wider mb-0.5">
            Ringkasan Status Anggaran
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">{aiInsight}</p>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Pendapatan"
          value={formatRupiah(stats.income)}
          subtitle="Dana masuk tercatat"
          tone="emerald"
          icon={<ArrowDownRight size={17} />}
        />

        <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-semibold text-slate-500">Realisasi (SPJ)</span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                stats.absorptionRate > 80
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-teal-50 text-teal-700 border border-teal-200'
              }`}
            >
              {stats.absorptionRate.toFixed(1)}%
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-slate-900">
            {formatRupiah(stats.realizedExpense)}
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              style={{ width: `${Math.min(stats.absorptionRate, 100)}%` }}
              className="bg-teal-600 h-full rounded-full transition-all duration-500"
            />
          </div>
        </div>

        <StatCard
          title="Saldo Kas Tersedia"
          value={formatRupiah(stats.cashBalance)}
          subtitle="Dana siap belanja"
          tone={stats.cashBalance < 0 ? 'rose' : 'teal'}
          icon={<Wallet size={17} />}
        />

        <StatCard
          title="Sisa Pagu Anggaran"
          value={formatRupiah(stats.plannedExpense - stats.realizedExpense)}
          subtitle="Belum direalisasikan"
          tone="amber"
          icon={<Target size={17} />}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Activity size={17} className="text-teal-600" />
                Arus Kas Bulanan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Perbandingan penerimaan dan realisasi per bulan</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Masuk
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-600" /> Keluar
              </span>
            </div>
          </div>

          <div className="h-[280px] sm:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#64748b', fontWeight: 500 }}
                  dy={8}
                />
                <YAxis hide />
                <RechartsTooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorIncome)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorExpense)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <PieChartIcon size={17} className="text-teal-600" />
              Komposisi Realisasi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Sebaran pengeluaran per komponen BOSP</p>
          </div>

          <div className="flex-1 min-h-[210px] relative">
            {expenseByComponent.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByComponent}
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                      cornerRadius={6}
                    >
                      {expenseByComponent.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">
                    {expenseByComponent.length}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">Komponen</span>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                <PieChartIcon size={36} className="mb-2 opacity-30" />
                <span className="text-xs font-medium">Belum ada realisasi</span>
              </div>
            )}
          </div>

          {expenseByComponent.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
              {expenseByComponent.slice(0, 4).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <span className="text-slate-700 font-medium truncate">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                    {stats.realizedExpense > 0
                      ? ((item.value / stats.realizedExpense) * 100).toFixed(0)
                      : 0}
                    %
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Larangan BOSP Reference */}
      <div className="bg-white rounded-xl border border-rose-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-rose-50/70 border-b border-rose-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-950">Larangan Penggunaan Dana BOSP</h3>
              <p className="text-xs text-rose-800/80">
                Acuan kepatuhan penggunaan dana sesuai Juknis BOSP yang berlaku ({BOS_LARANGAN.length} poin).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAllLarangan((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors self-start sm:self-auto"
          >
            {showAllLarangan ? (
              <>
                Tampilkan Ringkas <ChevronUp size={14} />
              </>
            ) : (
              <>
                Lihat Semua ({BOS_LARANGAN.length}) <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleLarangan.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-lg bg-slate-50/80 border border-slate-200/70 flex items-start gap-2.5"
            >
              <XCircle size={15} className="text-rose-600 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-700 leading-relaxed">{item}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Unused icon reference guard */}
      <span className="hidden" aria-hidden="true">
        <ArrowUpRight size={1} />
      </span>
    </div>
  );
};

export default Dashboard;
