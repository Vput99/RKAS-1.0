import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Save,
  X,
  CheckCircle2,
  FileCheck2,
  CheckSquare,
  Square,
  Sparkles,
  Loader2,
  TrendingUp,
  ListChecks,
  Printer,
} from 'lucide-react';
import { Budget } from '../../types';
import { SPJ_MONTHS, calculateMonthlyAllocation, formatRupiah } from './spjUtils';

interface SPJModalProps {
  isOpen: boolean;
  isBatchMode: boolean;
  showDeleteButton: boolean;
  data: Budget[];
  selectedBudget: Budget | null;
  selectedBatchIds: string[];
  viewMonth: number;
  activeMonthIndex: number;
  formAmount: string;
  setFormAmount: (v: string) => void;
  formQuantity: string;
  onSingleQuantityChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  formVendor: string;
  setFormVendor: (v: string) => void;
  formTargetMonth: number | null;
  setFormTargetMonth: (v: number) => void;
  formNotes: string;
  setFormNotes: (v: string) => void;
  formDate: string;
  setFormDate: (v: string) => void;
  batchAmounts: Record<string, number>;
  setBatchAmounts: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  batchQuantities: Record<string, number>;
  onBatchQuantityChange: (id: string, val: string) => void;
  evidenceItems: string[];
  checkedEvidence: string[];
  isAiLoading: boolean;
  onToggleEvidence: (item: string) => void;
  onGetAIEvidence: () => void;
  onSelectMonth: (item: Budget, month: number) => void;
  onExportPDF: () => void;
  onDeleteSPJ: () => void;
  onSaveSPJ: (e: React.FormEvent) => void;
  onClose: () => void;
}

const SPJModal: React.FC<SPJModalProps> = ({
  isOpen,
  isBatchMode,
  showDeleteButton,
  data,
  selectedBudget,
  selectedBatchIds,
  viewMonth,
  activeMonthIndex,
  formAmount,
  setFormAmount,
  formQuantity,
  onSingleQuantityChange,
  formVendor,
  setFormVendor,
  formTargetMonth,
  setFormTargetMonth,
  formNotes,
  setFormNotes,
  formDate,
  setFormDate,
  batchAmounts,
  setBatchAmounts,
  batchQuantities,
  onBatchQuantityChange,
  evidenceItems,
  checkedEvidence,
  isAiLoading,
  onToggleEvidence,
  onGetAIEvidence,
  onSelectMonth,
  onExportPDF,
  onDeleteSPJ,
  onSaveSPJ,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const sortedRealizationMonths = selectedBudget?.realization_months
    ? [...selectedBudget.realization_months].sort((a, b) => a - b)
    : [];

  return (
    <AnimatePresence>
      {isOpen && (selectedBudget || selectedBatchIds.length > 0) && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col relative z-10"
          >
            <div className="px-6 md:px-8 py-5 border-b border-slate-200/80 flex justify-between items-center bg-slate-50/70">
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 bg-teal-50 text-teal-700 border border-teal-100 rounded-xl">
                  {isBatchMode ? <ListChecks size={22} /> : <FileCheck2 size={22} />}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    {isBatchMode ? 'Input Realisasi Kolektif' : 'Input Realisasi (SPJ)'}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    Lengkapi data realisasi dan ceklis bukti fisik
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!isBatchMode && (
                  <button
                    type="button"
                    onClick={onExportPDF}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 transition"
                  >
                    <Printer size={14} /> Cetak Kuitansi
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Tutup modal SPJ"
                  onClick={onClose}
                  className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {!isBatchMode && sortedRealizationMonths.length > 1 && (
                <div className="w-44 bg-slate-50 border-r border-slate-200/70 p-4 space-y-1.5 overflow-y-auto">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-2">
                    Pilih Bulan
                  </p>
                  {sortedRealizationMonths.map((m) => {
                    const isDone = selectedBudget?.realizations?.some((r) => r.month === m);
                    const isActive = activeMonthIndex === m;
                    return (
                      <button
                        type="button"
                        key={m}
                        onClick={() => selectedBudget && onSelectMonth(selectedBudget, m)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex justify-between items-center transition ${
                          isActive
                            ? 'bg-teal-600 text-white shadow-sm'
                            : 'bg-white border border-slate-200 text-slate-700 hover:border-teal-300'
                        }`}
                      >
                        {SPJ_MONTHS[m - 1]}
                        {isDone && (
                          <CheckCircle2
                            size={15}
                            className={isActive ? 'text-teal-100' : 'text-emerald-500'}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50/40">
                <form onSubmit={onSaveSPJ} className="space-y-6">
                  {isBatchMode ? (
                    <div className="space-y-4">
                      <div className="bg-teal-50 p-4 rounded-2xl border border-teal-200/70 flex gap-3.5 items-center">
                        <ListChecks className="text-teal-700 shrink-0" size={28} />
                        <div>
                          <p className="font-bold text-teal-950">Mode Kolektif Aktif</p>
                          <p className="text-xs font-medium text-teal-800">
                            Input untuk {selectedBatchIds.length} tagihan sekaligus.
                          </p>
                        </div>
                      </div>

                      {selectedBatchIds.map((id) => {
                        const item = data.find((d) => d.id === id);
                        if (!item) return null;
                        const monthlyAlloc = calculateMonthlyAllocation(item, viewMonth);
                        return (
                          <div
                            key={id}
                            className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3 shadow-sm sm:items-center hover:border-teal-300 transition-colors"
                          >
                            <div className="flex-1">
                              <p className="text-sm font-bold text-slate-800">{item.description}</p>
                              <p className="text-xs text-slate-500 mt-0.5 font-semibold">
                                Pagu: {formatRupiah(monthlyAlloc)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <input
                                type="number"
                                className="w-32 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm font-bold text-teal-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:bg-white outline-none"
                                placeholder="Nominal"
                                value={batchAmounts[id] || ''}
                                onChange={(e) =>
                                  setBatchAmounts((prev) => ({
                                    ...prev,
                                    [id]: Number(e.target.value),
                                  }))
                                }
                              />
                              <input
                                type="number"
                                className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-center font-bold text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:bg-white outline-none"
                                placeholder="Vol"
                                value={batchQuantities[id] || ''}
                                onChange={(e) => onBatchQuantityChange(id, e.target.value)}
                              />
                            </div>
                          </div>
                        );
                      })}

                      <div className="mt-4 p-5 bg-teal-700 rounded-2xl shadow-md text-white flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white/15 rounded-lg">
                            <TrendingUp size={20} className="text-white" />
                          </div>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-100">
                              Total Kolektif
                            </p>
                            <p className="text-xs font-medium text-teal-50">
                              {selectedBatchIds.length} item kegiatan akan direalisasikan
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-100 mb-0.5">
                            Jumlah Total SPJ
                          </p>
                          <h4 className="text-2xl font-extrabold font-mono tracking-tight">
                            {formatRupiah(
                              Object.values(batchAmounts).reduce((acc, val) => acc + (val || 0), 0)
                            )}
                          </h4>
                        </div>
                      </div>
                    </div>
                  ) : (
                    selectedBudget && (
                      <div className="space-y-5">
                        <div className="bg-teal-50/70 p-5 rounded-2xl border border-teal-200/70">
                          <h4 className="font-extrabold text-teal-950 text-lg">
                            {selectedBudget.description}
                          </h4>
                          <div className="flex flex-wrap gap-2.5 mt-2.5">
                            <span className="bg-white text-teal-700 border border-teal-200 px-3 py-1 rounded-lg text-xs font-bold">
                              {SPJ_MONTHS[activeMonthIndex - 1]}
                            </span>
                            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-lg text-xs font-bold font-mono">
                              Pagu:{' '}
                              {formatRupiah(
                                calculateMonthlyAllocation(selectedBudget, activeMonthIndex)
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                              Nilai Realisasi
                            </label>
                            <input
                              type="number"
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-mono text-base font-bold text-slate-800 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                              value={formAmount}
                              onChange={(e) => setFormAmount(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                              Volume
                            </label>
                            <input
                              type="number"
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-base font-bold text-slate-800 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                              value={formQuantity}
                              onChange={onSingleQuantityChange}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                              Nama Toko
                            </label>
                            <input
                              type="text"
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                              value={formVendor}
                              onChange={(e) => setFormVendor(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                              Peruntukan Bulan
                            </label>
                            <select
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none font-semibold text-slate-700"
                              value={formTargetMonth || activeMonthIndex}
                              onChange={(e) => setFormTargetMonth(parseInt(e.target.value, 10))}
                            >
                              {SPJ_MONTHS.map((m, i) => (
                                <option key={i + 1} value={i + 1}>
                                  {m}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                              Keterangan
                            </label>
                            <input
                              type="text"
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                              value={formNotes}
                              onChange={(e) => setFormNotes(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                              Tanggal Berkas
                            </label>
                            <input
                              type="date"
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                              value={formDate}
                              onChange={(e) => setFormDate(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  )}

                  <div className="bg-amber-50/70 border border-amber-200 p-5 rounded-2xl">
                    <div className="flex justify-between items-center mb-3.5">
                      <h5 className="font-bold text-amber-900 flex items-center gap-2 text-sm">
                        <FileCheck2 size={18} /> Syarat Bukti Fisik
                      </h5>
                      <button
                        type="button"
                        onClick={onGetAIEvidence}
                        disabled={isAiLoading}
                        className="bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-amber-200 transition disabled:opacity-60"
                      >
                        {isAiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                        AI Saran
                      </button>
                    </div>
                    <div className="space-y-2">
                      {evidenceItems.map((item, idx) => {
                        const checked = checkedEvidence.includes(item);
                        return (
                          <button
                            type="button"
                            key={idx}
                            onClick={() => onToggleEvidence(item)}
                            className="w-full text-left flex items-start gap-3 p-3 bg-white rounded-xl border border-amber-100 hover:border-amber-300 transition"
                          >
                            <div className={`mt-0.5 ${checked ? 'text-emerald-600' : 'text-slate-300'}`}>
                              {checked ? <CheckSquare size={18} /> : <Square size={18} />}
                            </div>
                            <span
                              className={`text-sm font-medium ${
                                checked ? 'text-slate-400 line-through' : 'text-slate-700'
                              }`}
                            >
                              {item}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-slate-200">
                    {showDeleteButton && (
                      <button
                        type="button"
                        onClick={onDeleteSPJ}
                        className="px-5 py-2.5 bg-rose-50 text-rose-600 font-bold text-sm rounded-xl mr-auto hover:bg-rose-100 transition"
                      >
                        Hapus SPJ
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-200 transition"
                    >
                      Batalkan
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm rounded-xl shadow-sm flex gap-2 items-center transition"
                    >
                      <Save size={16} /> Simpan Data
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SPJModal;
