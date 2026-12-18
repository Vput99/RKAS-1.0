import React from 'react';
import { motion, Variants } from 'framer-motion';
import { TrendingUp, Landmark, AlertCircle, Check } from 'lucide-react';
import { SPJ_MONTHS, formatRupiah } from './spjUtils';

interface SPJStatsGridProps {
  variants: Variants;
  viewMonth: number;
  monthStats: {
    totalPotensiBulanIni: number;
    totalRealized: number;
    totalPaguBulanIni: number;
  };
  cumulativeStats: {
    totalRealized: number;
    totalPagu: number;
  };
  bankSyncStats: {
    totalWithdrawn: number;
    isSynced: boolean;
  };
}

const SPJStatsGrid: React.FC<SPJStatsGridProps> = ({
  variants,
  viewMonth,
  monthStats,
  cumulativeStats,
  bankSyncStats,
}) => {
  const absorptionPercent =
    cumulativeStats.totalPagu > 0
      ? Math.min((cumulativeStats.totalRealized / cumulativeStats.totalPagu) * 100, 100)
      : 0;

  return (
    <motion.div variants={variants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm text-white">
        <p className="text-xs font-semibold text-teal-300 mb-1.5">Potensi Sisa Pagu</p>
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums">
          {formatRupiah(monthStats.totalPotensiBulanIni)}
        </h3>
        <p className="text-xs text-slate-400 mt-1.5">Bulan {SPJ_MONTHS[viewMonth - 1]}</p>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500 font-semibold mb-1.5">Sudah Di-SPJ-kan</p>
          <h3
            className={`text-xl sm:text-2xl font-bold tabular-nums ${
              monthStats.totalRealized > 0 ? 'text-emerald-600' : 'text-slate-400'
            }`}
          >
            {formatRupiah(monthStats.totalRealized)}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Kumulatif:{' '}
            <span className="text-teal-700 font-semibold tabular-nums">
              {formatRupiah(cumulativeStats.totalRealized)}
            </span>
          </p>
        </div>
        <div
          className={`p-2.5 rounded-lg ${
            monthStats.totalRealized > 0
              ? 'bg-emerald-50 text-emerald-600'
              : 'bg-slate-100 text-slate-400'
          }`}
        >
          <TrendingUp size={19} />
        </div>
      </div>

      <div
        className={`bg-white p-5 rounded-xl border shadow-sm flex items-center justify-between ${
          bankSyncStats.isSynced ? 'border-emerald-200/90' : 'border-amber-200/90'
        }`}
      >
        <div>
          <p className="text-xs text-slate-500 font-semibold mb-1.5">Sinkronisasi Bank</p>
          <h3
            className={`text-xl sm:text-2xl font-bold tabular-nums ${
              bankSyncStats.isSynced ? 'text-teal-700' : 'text-amber-600'
            }`}
          >
            {formatRupiah(bankSyncStats.totalWithdrawn)}
          </h3>
          <div className="flex items-center gap-1.5 mt-1">
            {bankSyncStats.isSynced ? (
              <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <Check size={13} strokeWidth={3} /> Sinkron
              </div>
            ) : (
              <div className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                <AlertCircle size={12} /> Selisih{' '}
                {formatRupiah(Math.abs(bankSyncStats.totalWithdrawn - cumulativeStats.totalRealized))}
              </div>
            )}
          </div>
        </div>
        <div
          className={`p-2.5 rounded-lg ${
            bankSyncStats.isSynced ? 'bg-teal-50 text-teal-600' : 'bg-amber-50 text-amber-600'
          }`}
        >
          <Landmark size={19} />
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-sm flex flex-col justify-center">
        <div className="flex justify-between items-center text-xs mb-2">
          <span className="font-semibold text-slate-500">Serapan Kumulatif</span>
          <span className="font-bold text-teal-700 text-sm tabular-nums">
            {cumulativeStats.totalPagu > 0
              ? ((cumulativeStats.totalRealized / cumulativeStats.totalPagu) * 100).toFixed(0)
              : 0}
            %
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${absorptionPercent}%` }}
            className={`h-full rounded-full ${
              cumulativeStats.totalRealized >= cumulativeStats.totalPagu
                ? 'bg-emerald-500'
                : 'bg-teal-600'
            }`}
          />
        </div>
        <p className="text-[11px] text-slate-500 mt-2 text-right">
          Target s/d {SPJ_MONTHS[viewMonth - 1]}
        </p>
      </div>
    </motion.div>
  );
};

export default SPJStatsGrid;
