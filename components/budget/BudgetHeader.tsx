import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Shield, X } from 'lucide-react';
import { CURRENT_YEAR, SchoolProfile } from './BudgetTypes';
import { formatRupiah } from './BudgetUtils';

interface BudgetHeaderProps {
  profile: SchoolProfile | null;
  totalBudgeted: number;
  paguDana: number;
  remainingBudget: number;
  isSearchOpen: boolean;
  setIsSearchOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  handleOpenAdd: () => void;
  setIsReviewOpen: (v: boolean) => void;
  setReviewTab: (v: 'pdf' | 'excel') => void;
  searchInputRef: React.RefObject<any>;
  itemVariants: any;
}

const BudgetHeader = ({
  profile,
  totalBudgeted,
  paguDana,
  remainingBudget,
  isSearchOpen,
  setIsSearchOpen,
  searchTerm,
  setSearchTerm,
  handleOpenAdd,
  setIsReviewOpen,
  setReviewTab,
  searchInputRef,
  itemVariants,
}: BudgetHeaderProps) => {
  return (
    <motion.div variants={itemVariants} className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Menyusun Kertas Kerja
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/70">
              BOSP {CURRENT_YEAR}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola rencana kegiatan dan rincian anggaran per bulan sesuai pagu sekolah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-tambah-kegiatan"
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 rounded-lg text-xs font-semibold text-white transition-colors shadow-sm"
          >
            <Plus size={15} />
            Tambah Kegiatan
          </button>

          <button
            id="btn-cari"
            type="button"
            onClick={() => setIsSearchOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 border rounded-lg text-xs font-semibold transition-colors ${
              isSearchOpen
                ? 'bg-teal-50 border-teal-300 text-teal-700'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <Search size={14} />
            Cari
          </button>

          <button
            id="btn-review"
            type="button"
            onClick={() => {
              setReviewTab('pdf');
              setIsReviewOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-xs font-semibold text-white transition-colors shadow-sm"
          >
            <Shield size={14} />
            Review &amp; Cetak
          </button>
        </div>
      </div>

      {/* Collapsible Search Bar */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={15}
              />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Cari kegiatan, kode rekening..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 shadow-sm placeholder-slate-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Budget Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="bg-white rounded-xl border border-slate-200/90 px-4 py-3.5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Pagu Dana BOSP</p>
          <p className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatRupiah(paguDana)}
          </p>
          {(profile?.studentCount ?? 0) > 0 && (
            <p className="text-[11px] text-slate-500 mt-0.5">
              {profile!.studentCount} siswa &times; {formatRupiah(900000)}
            </p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-emerald-200/80 px-4 py-3.5 shadow-sm">
          <p className="text-xs font-semibold text-emerald-700">Sudah Dianggarkan</p>
          <p className="text-lg font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {formatRupiah(totalBudgeted)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {paguDana > 0 ? `${Math.min((totalBudgeted / paguDana) * 100, 999).toFixed(1)}% dari pagu` : 'Belum ada pagu'}
          </p>
        </div>

        <div
          className={`bg-white rounded-xl border px-4 py-3.5 shadow-sm ${
            remainingBudget < 0 ? 'border-rose-200/90' : 'border-amber-200/90'
          }`}
        >
          <p
            className={`text-xs font-semibold ${
              remainingBudget < 0 ? 'text-rose-700' : 'text-amber-700'
            }`}
          >
            Belum Dianggarkan
          </p>
          <p
            className={`text-lg font-bold font-mono tabular-nums mt-1 ${
              remainingBudget < 0 ? 'text-rose-700' : 'text-amber-700'
            }`}
          >
            {formatRupiah(Math.abs(remainingBudget))}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {remainingBudget < 0 ? 'Melebihi pagu yang tersedia' : 'Sisa pagu siap dialokasikan'}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default BudgetHeader;
