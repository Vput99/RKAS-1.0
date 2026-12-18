import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Budget, SNPStandard, BOSPComponent, TransactionType, AccountCodes } from '../types';
import {
  Plus,
  Trash2,
  Sparkles,
  Search,
  Loader2,
  AlertTriangle,
  CheckCircle,
  FileText,
  ChevronRight,
  X,
} from 'lucide-react';
import { analyzeBudgetEntry } from '../lib/gemini';
import { getStoredAccounts } from '../lib/db';
import { PageHeader } from './ui/AdminPrimitives';

interface TransactionTableProps {
  type: TransactionType;
  data: Budget[];
  onAdd: (item: Omit<Budget, 'id' | 'created_at'>) => void;
  onDelete: (id: string) => void;
}

const TransactionTable: React.FC<TransactionTableProps> = ({ type, data, onAdd, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(
    type === TransactionType.INCOME ? 'Dana Transfer' : SNPStandard.SARPRAS
  );
  const [bospComponent, setBospComponent] = useState(
    type === TransactionType.INCOME ? 'Penerimaan' : BOSPComponent.SARPRAS
  );
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [isEligible, setIsEligible] = useState<boolean | null>(null);
  const [warningMessage, setWarningMessage] = useState('');
  const [allAccounts, setAllAccounts] = useState<Record<string, string>>(AccountCodes);

  useEffect(() => {
    getStoredAccounts().then(setAllAccounts);
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const filteredData = data.filter((d) => d.type === type);
  const totalAmount = filteredData.reduce((sum, item) => sum + item.amount, 0);

  const handleAIAnalysis = async () => {
    if (!description || description.length < 3) return;
    setIsAnalyzing(true);
    setWarningMessage('');
    setIsEligible(null);

    const result = await analyzeBudgetEntry(description, allAccounts);

    if (result) {
      setCategory(result.snp_standard);
      setBospComponent(result.bosp_component);
      setIsEligible(result.is_eligible);
      setWarningMessage(result.warning);

      const estimatedAmount = result.quantity_estimate * result.price_estimate;
      if (estimatedAmount > 0 && !amount) {
        setAmount(estimatedAmount.toString());
      }
      if (result.suggestion) {
        setDescription(result.suggestion);
      }
    }
    setIsAnalyzing(false);
  };

  const resetForm = () => {
    setDescription('');
    setAmount('');
    setCategory(type === TransactionType.INCOME ? 'Dana Transfer' : SNPStandard.SARPRAS);
    setBospComponent(type === TransactionType.INCOME ? 'Penerimaan' : BOSPComponent.SARPRAS);
    setDate(new Date().toISOString().split('T')[0]);
    setIsEligible(null);
    setWarningMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      type,
      description,
      amount: Number(amount),
      date: new Date(date).toISOString(),
      category,
      bosp_component: bospComponent,
      status: 'draft',
      is_bosp_eligible: isEligible === null ? true : isEligible,
      warning_message: warningMessage,
      notes: '',
    });
    setIsModalOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={type === TransactionType.INCOME ? 'Pendapatan BOS' : `Data ${type}`}
        badge={`${filteredData.length} entri`}
        description={`Total tercatat: ${new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          maximumFractionDigits: 0,
        }).format(totalAmount)}`}
        actions={
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus size={15} />
            Tambah {type === TransactionType.INCOME ? 'Pendapatan' : 'Kegiatan'}
          </button>
        }
      />

      <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 whitespace-nowrap md:whitespace-normal">
            <thead className="bg-slate-50 border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5 font-semibold text-slate-600 text-xs">Tanggal</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 text-xs">Uraian Kegiatan</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 text-xs">Komponen BOSP</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 text-xs text-right">Jumlah</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 text-xs text-center">Status</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 text-xs text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <FileText size={36} strokeWidth={1.5} className="mb-3 opacity-40" />
                      <p className="text-sm font-semibold text-slate-600">Belum ada data transaksi.</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Klik tombol tambah di kanan atas untuk memulai pencatatan.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-600 text-xs font-medium">
                      {new Date(item.date).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3.5 max-w-[260px] md:max-w-md">
                      <div className="font-semibold text-slate-900 leading-snug">{item.description}</div>
                      {item.warning_message && (
                        <div className="text-[11px] font-medium text-rose-700 inline-flex items-center gap-1 mt-1 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          <AlertTriangle size={12} /> {item.warning_message}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-[11px] font-semibold text-teal-700 bg-teal-50 border border-teal-200/70 px-2 py-0.5 rounded-md inline-block mb-1">
                        {item.bosp_component.replace(/^\d+\.\s/, '')}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <ChevronRight size={11} className="text-slate-400" />
                        {item.category}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: 'IDR',
                        maximumFractionDigits: 0,
                      }).format(item.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold capitalize border ${
                          item.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.status === 'rejected'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        aria-label="Hapus transaksi"
                        onClick={() => onDelete(item.id)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-1.5 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.16 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full relative z-10 overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/70">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {type === TransactionType.INCOME ? 'Tambah Sumber Dana' : 'Tambah Kegiatan RKAS'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Isi detail transaksi dengan lengkap</p>
                </div>
                <button
                  type="button"
                  aria-label="Tutup form"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 rounded-lg transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {type === TransactionType.EXPENSE && (
                  <div className="bg-teal-50/70 p-4 rounded-xl border border-teal-200/80">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-white rounded-lg text-teal-700 border border-teal-200/70 shrink-0">
                        <Sparkles size={18} />
                      </div>
                      <div className="w-full">
                        <p className="text-xs font-bold text-teal-900 uppercase tracking-wider mb-0.5">
                          Validasi Otomatis AI
                        </p>
                        <p className="text-xs text-slate-600 mb-3">
                          Ketik rencana belanja, AI akan memetakan ke Komponen BOSP, Kode Rekening, dan mengecek kesesuaian Juknis.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="flex-1 bg-white text-sm border border-slate-200 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none placeholder-slate-400"
                            placeholder="Contoh: Beli 2 rim kertas HVS A4"
                          />
                          <button
                            type="button"
                            onClick={handleAIAnalysis}
                            disabled={isAnalyzing || !description}
                            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition flex items-center justify-center gap-1.5 disabled:opacity-50 text-xs font-semibold"
                          >
                            {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                            Analisis
                          </button>
                        </div>

                        {isEligible === true && (
                          <div className="mt-3 text-xs font-medium text-emerald-700 flex items-center gap-2 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                            <CheckCircle size={15} className="shrink-0" />
                            Sesuai dengan regulasi dan diperbolehkan dalam Juknis BOSP.
                          </div>
                        )}
                        {isEligible === false && (
                          <div className="mt-3 text-xs font-medium text-rose-700 flex items-start gap-2 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                            <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                            <span>
                              <b>Dilarang:</b> {warningMessage}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Uraian Transaksi
                    </label>
                    <input
                      required
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full bg-white px-3.5 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-sm text-slate-900 placeholder-slate-400"
                      placeholder="Uraian kegiatan atau sumber dana..."
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tanggal Transaksi
                    </label>
                    <input
                      required
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-white px-3.5 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nominal (Rp)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
                        Rp
                      </span>
                      <input
                        required
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-white pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none font-mono font-semibold text-sm text-slate-900"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {type === TransactionType.INCOME ? 'Jenis Penerimaan' : 'Komponen BOSP'}
                    </label>
                    <select
                      value={bospComponent}
                      onChange={(e) => setBospComponent(e.target.value)}
                      className="w-full bg-white px-3.5 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-sm text-slate-800"
                    >
                      {type === TransactionType.INCOME ? (
                        <>
                          <option value="Penerimaan">Dana Transfer BOSP</option>
                          <option value="Lainnya">Sumber Lain</option>
                        </>
                      ) : (
                        Object.values(BOSPComponent).map((comp) => (
                          <option key={comp} value={comp}>
                            {comp}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Standar Nasional Pendidikan (SNP)
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-white px-3.5 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-sm text-slate-800"
                    >
                      {Object.values(SNPStandard).map((std) => (
                        <option key={std} value={std}>
                          {std}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Dipetakan otomatis oleh AI jika menggunakan fitur analisis.
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-2.5 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isEligible === false}
                    className={`px-5 py-2 text-xs font-semibold text-white rounded-lg transition-colors ${
                      isEligible === false
                        ? 'bg-slate-300 cursor-not-allowed'
                        : 'bg-teal-600 hover:bg-teal-700'
                    }`}
                  >
                    Simpan Data
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TransactionTable;
