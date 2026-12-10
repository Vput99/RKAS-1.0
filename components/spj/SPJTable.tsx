import React from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  FileText,
  CheckCircle2,
  CheckSquare,
  Square,
  Filter,
  ListChecks,
  ArrowRightCircle,
} from 'lucide-react';
import { Budget } from '../../types';
import { SPJ_MONTHS, calculateMonthlyAllocation, formatRupiah } from './spjUtils';

interface SPJTableProps {
  variants: Variants;
  viewMonth: number;
  expensesInMonth: Budget[];
  selectedBatchIds: string[];
  onToggleRowSelection: (id: string) => void;
  onOpenSPJ: (item: Budget) => void;
  onBatchSPJ: () => void;
}

const SPJTable: React.FC<SPJTableProps> = ({
  variants,
  viewMonth,
  expensesInMonth,
  selectedBatchIds,
  onToggleRowSelection,
  onOpenSPJ,
  onBatchSPJ,
}) => {
  return (
    <motion.div
      variants={variants}
      className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden relative"
    >
      <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200/70 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-white border border-slate-200 rounded-lg">
            <Filter size={15} className="text-slate-600" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Data {SPJ_MONTHS[viewMonth - 1]}</h3>
        </div>

        <AnimatePresence>
          {selectedBatchIds.length > 0 && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={onBatchSPJ}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-2"
            >
              <ListChecks size={15} /> SPJ Kolektif ({selectedBatchIds.length})
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200/70">
            <tr>
              <th className="px-5 py-3.5 w-10 text-center">
                <CheckSquare size={16} className="mx-auto text-slate-400" />
              </th>
              <th className="px-5 py-3.5 font-bold text-slate-700 uppercase tracking-wider text-[11px] w-1/3">
                Uraian Kegiatan
              </th>
              <th className="px-5 py-3.5 font-bold text-slate-700 uppercase tracking-wider text-[11px] text-right">
                Pagu
              </th>
              <th className="px-5 py-3.5 font-bold text-slate-700 uppercase tracking-wider text-[11px] text-right">
                Realisasi
              </th>
              <th className="px-5 py-3.5 font-bold text-slate-700 uppercase tracking-wider text-[11px] text-center">
                Status
              </th>
              <th className="px-5 py-3.5 font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                Penyedia
              </th>
              <th className="px-5 py-3.5 font-bold text-slate-700 uppercase tracking-wider text-[11px] text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {expensesInMonth.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400 space-y-3">
                    <FileText size={44} className="opacity-30" />
                    <p className="font-semibold text-sm text-slate-500">
                      Tidak ada kegiatan tersisa untuk bulan ini.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              expensesInMonth.flatMap((item) => {
                const monthlyAllocation = calculateMonthlyAllocation(item, viewMonth);
                const realizationsThisMonth =
                  item.realizations?.filter((r) => r.month === viewMonth) || [];
                const totalRealizedThisMonth = realizationsThisMonth.reduce((s, r) => s + r.amount, 0);
                const isDone = totalRealizedThisMonth > 0;
                const isSelected = selectedBatchIds.includes(item.id);
                const isRollover = !item.realization_months?.includes(viewMonth) && monthlyAllocation > 0;

                if (realizationsThisMonth.length > 1) {
                  return realizationsThisMonth.map((r, idx) => (
                    <tr
                      key={`${item.id}-real-${idx}`}
                      className={`transition-colors ${isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50/80'}`}
                    >
                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleRowSelection(item.id)}
                          className={`transition ${
                            isSelected ? 'text-teal-600' : 'text-slate-300 hover:text-teal-500'
                          }`}
                        >
                          {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
                        </button>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-800 leading-snug">
                          {item.description}
                          <span className="text-[10px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded ml-2 font-bold uppercase border border-teal-100">
                            {r.target_month !== undefined
                              ? SPJ_MONTHS[r.target_month - 1]
                              : SPJ_MONTHS[viewMonth - 1]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[11px] text-slate-500 font-mono font-semibold bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/70">
                            {item.account_code || '-'}
                          </span>
                          {r.notes && (
                            <span className="text-xs text-slate-500 italic">&middot; {r.notes}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-slate-500 font-semibold text-xs">
                        {idx === 0 ? formatRupiah(monthlyAllocation) : '-'}
                      </td>
                      <td className="px-5 py-4 text-right font-mono font-bold text-emerald-600">
                        {formatRupiah(r.amount)}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[11px] font-bold border border-emerald-200/70">
                          <CheckCircle2 size={12} strokeWidth={2.5} /> SPJ #{idx + 1}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-xs font-semibold text-slate-700 truncate max-w-[150px]" title={r.vendor}>
                          {r.vendor || '-'}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenSPJ(item)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold transition bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-teal-700 hover:border-teal-300"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ));
                }

                const realizedAmount = realizationsThisMonth[0]?.amount || 0;
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50/80'}`}
                  >
                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleRowSelection(item.id)}
                        className={`transition ${
                          isSelected ? 'text-teal-600' : 'text-slate-300 hover:text-teal-500'
                        }`}
                      >
                        {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-800 leading-snug">{item.description}</div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[11px] text-slate-500 font-mono font-semibold bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/70">
                          {item.account_code || '-'}
                        </span>
                        {isRollover && !isDone && (
                          <span className="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded border border-amber-200 flex items-center gap-1 font-bold uppercase">
                            <ArrowRightCircle size={10} strokeWidth={2.5} /> Luncuran
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-teal-700 font-bold bg-teal-50/30">
                      {formatRupiah(monthlyAllocation)}
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold">
                      <span className={realizedAmount > 0 ? 'text-emerald-600' : 'text-slate-400'}>
                        {formatRupiah(realizedAmount)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[11px] font-bold border border-emerald-200/70">
                          <CheckCircle2 size={12} strokeWidth={2.5} /> SPJ OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-[11px] font-bold">
                          <Square size={12} strokeWidth={2.5} /> Belum
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div
                        className="text-xs font-semibold text-slate-700 truncate max-w-[150px]"
                        title={realizationsThisMonth[0]?.vendor}
                      >
                        {realizationsThisMonth[0]?.vendor || '-'}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right border-l border-slate-100">
                      <button
                        type="button"
                        onClick={() => onOpenSPJ(item)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                          isDone
                            ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-teal-300'
                            : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                        }`}
                      >
                        {isDone ? 'Edit' : 'Input SPJ'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default SPJTable;
