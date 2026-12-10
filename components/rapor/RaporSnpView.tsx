import React, { useState, useEffect } from 'react';
import {
  BrainCircuit,
  Loader2,
  FileSpreadsheet,
  AlertTriangle,
  Target,
  Wallet,
  Printer,
  Download,
} from 'lucide-react';
import { RaporIndicator, SnpAnalysisData, TransactionType, SchoolProfile } from '../../types';
import { analyzeRaporSnp, isAiConfigured } from '../../lib/gemini';
import { getSnpAnalysis, saveSnpAnalysis } from '../../lib/db/rapor';
import { SnpTab, exportSnpPDF, exportSnpExcel } from './snpExporters';
import SnpDataTables from './SnpDataTables';

interface RaporSnpViewProps {
  indicators: RaporIndicator[];
  targetYear: string;
  onAddBudget: (item: any) => Promise<void>;
  profile: SchoolProfile | null;
}

const SNP_TABS: { id: SnpTab; label: string; icon: React.ReactNode }[] = [
  { id: 'rapor', label: 'Analisis Rapor', icon: <FileSpreadsheet size={14} /> },
  { id: 'prioritas', label: 'Prioritas Masalah', icon: <AlertTriangle size={14} /> },
  { id: 'rkt', label: 'RKT', icon: <Target size={14} /> },
  { id: 'rkas', label: 'RKAS', icon: <Wallet size={14} /> },
];

const RaporSnpView: React.FC<RaporSnpViewProps> = ({
  indicators,
  targetYear,
  onAddBudget,
  profile,
}) => {
  const [snpData, setSnpData] = useState<SnpAnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<SnpTab>('rapor');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [addedRkas, setAddedRkas] = useState<Set<number>>(new Set());
  const [isAddingAll, setIsAddingAll] = useState(false);
  const [debugRawText, setDebugRawText] = useState<string>('');
  const [analysisProgress, setAnalysisProgress] = useState({ step: 0, total: 3, label: '' });

  useEffect(() => {
    const saved = getSnpAnalysis(targetYear);
    if (saved) setSnpData(saved);
  }, [targetYear]);

  const handleAnalyze = async () => {
    if (!isAiConfigured()) {
      alert('API Key AI belum dikonfigurasi. Silakan cek Pengaturan.');
      return;
    }
    if (indicators.every((i) => i.score === 0)) {
      alert('Mohon isi data rapor pendidikan terlebih dahulu melalui menu Identifikasi.');
      return;
    }

    setLoading(true);
    setDebugRawText('');
    setAnalysisProgress({ step: 0, total: 3, label: 'Mempersiapkan analisis...' });

    try {
      const result = await analyzeRaporSnp(indicators, targetYear, (step, total, label) => {
        setAnalysisProgress({ step, total, label });
      });
      if (result.success && result.data) {
        setSnpData(result.data);
        saveSnpAnalysis(result.data, targetYear);
        setActiveTab('rapor');
      } else {
        alert(`Gagal menganalisis SNP: ${result.error}`);
        if (result.rawText) setDebugRawText(result.rawText);
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
      setAnalysisProgress({ step: 0, total: 3, label: '' });
    }
  };

  const toggleRow = (no: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(no)) next.delete(no);
      else next.add(no);
      return next;
    });
  };

  const handleAddRkasItem = async (rkasIndex: number) => {
    if (!snpData) return;
    const rkas = snpData.rkas[rkasIndex];
    try {
      const kegiatanName = rkas.kegiatanArkas || rkas.kegiatanBenahi;
      for (const item of rkas.items) {
        await onAddBudget({
          type: TransactionType.EXPENSE,
          description: `[SNP ${targetYear}] ${item.uraian} (${kegiatanName})`,
          amount: item.jumlah,
          quantity: item.volume,
          unit: item.satuan,
          unit_price: item.hargaSatuan,
          bosp_component: item.sumberAnggaran || 'BOSP',
          category: rkas.snp,
          account_code: item.kodeRekening,
          status: 'draft',
          date: new Date().toISOString(),
          realization_months: [Math.min(12, new Date().getMonth() + 2)],
          notes: `Analisa SNP - ${kegiatanName}`,
        });
      }
      setAddedRkas((prev) => new Set(prev).add(rkasIndex));
    } catch {
      alert('Gagal menambahkan item ke RKAS. Silakan coba lagi.');
    }
  };

  const handleAddAllRkas = async () => {
    if (!snpData) return;
    const unbudgeted = snpData.rkas.map((_, i) => i).filter((i) => !addedRkas.has(i));
    if (unbudgeted.length === 0) {
      alert('Semua kegiatan sudah ditambahkan ke RKAS.');
      return;
    }
    if (!confirm(`Tambahkan ${unbudgeted.length} paket kegiatan ke Draft RKAS?`)) return;

    setIsAddingAll(true);
    for (const idx of unbudgeted) {
      await handleAddRkasItem(idx);
    }
    setIsAddingAll(false);
    alert(`Berhasil menambahkan ${unbudgeted.length} kegiatan ke Draft RKAS.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-teal-700 to-teal-600 rounded-2xl p-6 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <FileSpreadsheet size={20} />
              <h3 className="text-xl font-extrabold tracking-tight">
                Analisa SNP (Standar Nasional Pendidikan)
              </h3>
            </div>
            <p className="text-teal-50/90 text-sm max-w-lg">
              Analisis komprehensif berbasis AI mencakup Analisis Rapor, Prioritas Masalah, Rencana Kerja Tahunan (RKT), dan RKAS untuk tahun anggaran {targetYear}.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="bg-white text-teal-800 hover:bg-teal-50 px-5 py-3 rounded-xl font-bold shadow-sm flex items-center justify-center gap-2 transition min-w-[190px] disabled:opacity-60"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <BrainCircuit size={18} />}
            {loading ? 'Menganalisis...' : snpData ? 'Analisa Ulang' : 'Mulai Analisa SNP'}
          </button>
        </div>
      </div>

      {debugRawText && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 space-y-2">
          <h4 className="text-xs font-bold text-rose-700 uppercase tracking-wider">
            Respon Mentah AI (Gagal Parse JSON)
          </h4>
          <textarea
            readOnly
            value={debugRawText}
            className="w-full h-72 p-3 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl border border-rose-200 outline-none"
          />
        </div>
      )}

      {snpData && snpData.ringkasan && (
        <div className="bg-teal-50/70 border border-teal-200/70 rounded-2xl p-5">
          <h4 className="text-xs font-bold text-teal-800 uppercase tracking-wider mb-1.5">
            Ringkasan Analisis Mutu Sekolah
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed">{snpData.ringkasan}</p>
          <p className="text-[11px] text-slate-500 mt-2.5 italic">
            Dianalisis pada: {new Date(snpData.generatedAt).toLocaleString('id-ID')}
          </p>
        </div>
      )}

      {snpData && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80 w-fit">
            {SNP_TABS.map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportSnpPDF(snpData, activeTab, targetYear, profile)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
            >
              <Printer size={14} /> Cetak PDF
            </button>
            <button
              type="button"
              onClick={() => exportSnpExcel(snpData, activeTab, targetYear, profile)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              <Download size={14} /> Excel
            </button>
          </div>
        </div>
      )}

      {snpData && (
        <SnpDataTables
          snpData={snpData}
          activeTab={activeTab}
          targetYear={targetYear}
          expandedRows={expandedRows}
          addedRkas={addedRkas}
          isAddingAll={isAddingAll}
          onToggleRow={toggleRow}
          onAddRkasItem={handleAddRkasItem}
          onAddAllRkas={handleAddAllRkas}
        />
      )}

      {!snpData && !loading && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 shadow-sm text-center">
          <div className="w-16 h-16 bg-teal-50 text-teal-700 border border-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <FileSpreadsheet size={32} />
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 mb-2">Belum Ada Data Analisa SNP</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
            Pastikan Anda sudah mengisi data rapor pendidikan di menu <strong>Identifikasi</strong>, lalu klik tombol <strong>&ldquo;Mulai Analisa SNP&rdquo;</strong> di atas untuk memulai analisis berbasis AI.
          </p>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-bold shadow-sm inline-flex items-center gap-2 transition"
          >
            <BrainCircuit size={18} />
            Mulai Analisa SNP (AI)
          </button>
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 shadow-sm text-center">
          <Loader2 size={42} className="text-teal-600 animate-spin mx-auto mb-5" />
          <h3 className="text-lg font-extrabold text-slate-900 mb-2">Sedang Menganalisis SNP...</h3>

          <div className="max-w-md mx-auto mb-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
              <span>
                Tahap {analysisProgress.step}/{analysisProgress.total}
              </span>
              <span>{Math.round((analysisProgress.step / analysisProgress.total) * 100)}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(analysisProgress.step / analysisProgress.total) * 100}%` }}
              />
            </div>
          </div>

          <p className="text-sm text-teal-700 font-bold mb-1">{analysisProgress.label}</p>

          <div className="flex items-center justify-center gap-3 mt-4">
            {[
              { step: 1, label: 'Prioritas' },
              { step: 2, label: 'RKT' },
              { step: 3, label: 'RKAS' },
            ].map(({ step, label }) => (
              <div key={step} className="flex items-center gap-1.5">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                    analysisProgress.step > step
                      ? 'bg-emerald-500 text-white'
                      : analysisProgress.step === step
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {analysisProgress.step > step ? '✓' : step}
                </div>
                <span
                  className={`text-xs font-semibold ${
                    analysisProgress.step >= step ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Setiap tahap diproses secara terpisah untuk hasil yang lebih akurat.
          </p>
        </div>
      )}
    </div>
  );
};

export default RaporSnpView;
