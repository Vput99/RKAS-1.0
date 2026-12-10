import React, { useState, useMemo, useEffect } from 'react';
import { motion, Variants } from 'framer-motion';
import { Budget, TransactionType, RealizationDetail, SchoolProfile, WithdrawalHistory } from '../types';
import { Search, FileCheck2 } from 'lucide-react';
import { suggestEvidenceList } from '../lib/gemini';
import { getWithdrawalHistory } from '../lib/db';
import {
  SPJ_MONTHS,
  getEvidenceList,
  calculateMonthlyAllocation,
  exportSpjReceiptPdf,
} from './spj/spjUtils';
import SPJStatsGrid from './spj/SPJStatsGrid';
import SPJTable from './spj/SPJTable';
import SPJModal from './spj/SPJModal';

interface SPJRealizationProps {
  data: Budget[];
  profile: SchoolProfile | null;
  onUpdate: (id: string, updates: Partial<Budget>) => void;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

const SPJRealization: React.FC<SPJRealizationProps> = ({ data, profile, onUpdate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>([]);
  const [viewMonth, setViewMonth] = useState<number>(new Date().getMonth() + 1);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeMonthIndex, setActiveMonthIndex] = useState<number>(0);
  const [formAmount, setFormAmount] = useState<string>('');
  const [formQuantity, setFormQuantity] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');
  const [formVendor, setFormVendor] = useState<string>('');
  const [formVendorAccount, setFormVendorAccount] = useState<string>('');
  const [formTargetMonth, setFormTargetMonth] = useState<number | null>(null);
  const [editingRealizationIndex, setEditingRealizationIndex] = useState<number>(-1);
  const [batchAmounts, setBatchAmounts] = useState<Record<string, number>>({});
  const [batchQuantities, setBatchQuantities] = useState<Record<string, number>>({});
  const [formDate, setFormDate] = useState<string>('');
  const [existingFileName, setExistingFileName] = useState<string>('');
  const [evidenceItems, setEvidenceItems] = useState<string[]>([]);
  const [checkedEvidence, setCheckedEvidence] = useState<string[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [historyList, setHistoryList] = useState<WithdrawalHistory[]>([]);

  useEffect(() => {
    let active = true;
    getWithdrawalHistory().then((h) => {
      if (active) setHistoryList(h);
    });
    return () => {
      active = false;
    };
  }, []);

  const expensesInMonth = useMemo(() => {
    return data
      .filter((d) => {
        if (d.type !== TransactionType.EXPENSE || d.status === 'rejected') return false;
        if (!d.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        const realizedThisView =
          d.realizations?.filter((r) => r.month === viewMonth).reduce((s, r) => s + r.amount, 0) || 0;
        if (realizedThisView > 0) return true;
        return calculateMonthlyAllocation(d, viewMonth) > 0;
      })
      .sort((a, b) => {
        const aRealized = a.realizations?.some((r) => r.month === viewMonth);
        const bRealized = b.realizations?.some((r) => r.month === viewMonth);
        if (aRealized && !bRealized) return -1;
        if (!aRealized && bRealized) return 1;
        return a.description.localeCompare(b.description);
      });
  }, [data, viewMonth, searchTerm]);

  const monthStats = useMemo(() => {
    let totalPotensiBulanIni = 0;
    let totalRealized = 0;
    let totalPaguBulanIni = 0;

    expensesInMonth.forEach((item) => {
      const monthlyAllocation = calculateMonthlyAllocation(item, viewMonth);
      const realizedInThisMonth =
        item.realizations?.filter((r) => r.month === viewMonth).reduce((s, r) => s + r.amount, 0) || 0;
      const sisa = Math.max(0, monthlyAllocation - realizedInThisMonth);
      totalPaguBulanIni += monthlyAllocation;
      totalRealized += realizedInThisMonth;
      totalPotensiBulanIni += sisa;
    });

    return {
      totalPotensiBulanIni,
      totalRealized,
      totalPaguBulanIni: Math.max(totalPaguBulanIni, totalRealized),
    };
  }, [expensesInMonth, viewMonth]);

  const cumulativeStats = useMemo(() => {
    let totalRealized = 0;
    let totalPagu = 0;

    data.forEach((item) => {
      if (item.type === TransactionType.EXPENSE && item.status !== 'rejected') {
        const realizedUntilNow =
          item.realizations?.filter((r) => r.month <= viewMonth).reduce((s, r) => s + r.amount, 0) || 0;
        totalRealized += realizedUntilNow;

        const plannedMonths = item.realization_months?.filter((m) => m <= viewMonth) || [];
        if (plannedMonths.length > 0) {
          totalPagu += (item.amount / (item.realization_months?.length || 1)) * plannedMonths.length;
        }
      }
    });

    return { totalRealized, totalPagu };
  }, [data, viewMonth]);

  const bankSyncStats = useMemo(() => {
    const totalWithdrawn = historyList.reduce((acc, h) => {
      const d = new Date(h.letter_date);
      if (d.getFullYear() === 2026 && d.getMonth() + 1 <= viewMonth) {
        return acc + h.total_amount;
      }
      return acc;
    }, 0);
    return { totalWithdrawn, isSynced: totalWithdrawn === cumulativeStats.totalRealized };
  }, [historyList, viewMonth, cumulativeStats.totalRealized]);

  const selectMonthForEditing = (item: Budget, month: number) => {
    setActiveMonthIndex(month);
    setEditingRealizationIndex(-1);
    const monthlyRealizations = item.realizations?.filter((r) => r.month === month) || [];
    setCheckedEvidence([]);

    if (monthlyRealizations.length > 0) {
      const first = monthlyRealizations[0];
      setFormAmount(first.amount.toString());
      setFormQuantity((first.quantity || 0).toString());
      setFormNotes(first.notes || '');
      setFormVendor(first.vendor || '');
      setFormVendorAccount(first.vendor_account || '');
      setFormTargetMonth(first.target_month ?? null);
      setFormDate(first.date.split('T')[0]);
      setExistingFileName(first.evidence_file || '');
      setEditingRealizationIndex(item.realizations?.indexOf(first) ?? -1);
    } else {
      const monthlyAlloc = calculateMonthlyAllocation(item, month);
      const totalQuantityRealizedBefore =
        item.realizations?.reduce((sum, r) => sum + (r.quantity || 0), 0) || 0;
      const remainingQuantity = (item.quantity || 1) - totalQuantityRealizedBefore;
      setFormAmount(monthlyAlloc > 0 ? monthlyAlloc.toString() : '0');
      setFormQuantity(remainingQuantity > 0 ? remainingQuantity.toString() : '0');
      setFormNotes('');
      setFormVendor('');
      setFormVendorAccount('');
      setFormTargetMonth(month);
      const lastDay = new Date(2026, month, 0).getDate();
      setFormDate(`2026-${month.toString().padStart(2, '0')}-${lastDay}`);
      setExistingFileName('');
    }
  };

  const handleOpenSPJ = (item: Budget) => {
    setSelectedBudget(item);
    setSelectedBatchIds([item.id]);
    selectMonthForEditing(item, viewMonth);
    setEvidenceItems(getEvidenceList(item.description, item.account_code));
    setIsModalOpen(true);
  };

  const handleBatchSPJ = () => {
    if (selectedBatchIds.length === 0) return;
    const firstItem = data.find((d) => d.id === selectedBatchIds[0]);
    if (!firstItem) return;

    setSelectedBudget(null);
    setActiveMonthIndex(viewMonth);
    const lastDay = new Date(2026, viewMonth, 0).getDate();
    setFormDate(`2026-${viewMonth.toString().padStart(2, '0')}-${lastDay}`);
    setFormVendor('');
    setExistingFileName('');
    setCheckedEvidence([]);

    const amounts: Record<string, number> = {};
    const quantities: Record<string, number> = {};
    selectedBatchIds.forEach((id) => {
      const item = data.find((d) => d.id === id);
      if (item) {
        const monthlyAlloc = calculateMonthlyAllocation(item, viewMonth);
        const totalRealizedQty = item.realizations?.reduce((s, r) => s + (r.quantity || 0), 0) || 0;
        const remainingQty = (item.quantity || 1) - totalRealizedQty;
        const existing = item.realizations?.find((r) => r.month === viewMonth);
        amounts[id] = existing ? existing.amount : monthlyAlloc;
        quantities[id] = existing ? existing.quantity || remainingQty : remainingQty;
      }
    });

    setBatchAmounts(amounts);
    setBatchQuantities(quantities);
    setEvidenceItems(getEvidenceList(firstItem.description, firstItem.account_code));
    setIsModalOpen(true);
  };

  const handleGetAIEvidence = async () => {
    const item = selectedBudget || data.find((d) => d.id === selectedBatchIds[0]);
    if (!item) return;
    setIsAiLoading(true);
    const aiSuggestions = await suggestEvidenceList(item.description, item.account_code || '');
    if (aiSuggestions && aiSuggestions.length > 0) {
      setEvidenceItems(aiSuggestions);
      setCheckedEvidence((prev) => prev.filter((p) => aiSuggestions.includes(p)));
    }
    setIsAiLoading(false);
  };

  const handleSingleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFormQuantity(val);
    if (selectedBudget) {
      const price =
        selectedBudget.unit_price ||
        (selectedBudget.quantity ? selectedBudget.amount / selectedBudget.quantity : 0);
      if (price > 0) {
        setFormAmount(((parseFloat(val) || 0) * price).toFixed(0));
      }
    }
  };

  const handleBatchQuantityChange = (id: string, val: string) => {
    const qty = parseFloat(val) || 0;
    setBatchQuantities((prev) => ({ ...prev, [id]: qty }));
    const item = data.find((d) => d.id === id);
    if (item) {
      const price = item.unit_price || (item.quantity ? item.amount / item.quantity : 0);
      if (price > 0) {
        setBatchAmounts((prev) => ({ ...prev, [id]: Math.round(qty * price) }));
      }
    }
  };

  const toggleEvidence = (item: string) => {
    setCheckedEvidence((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const toggleRowSelection = (id: string) => {
    setSelectedBatchIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const isBatchMode = !selectedBudget && selectedBatchIds.length > 0;
  const showDeleteButton = !isBatchMode && Boolean(selectedBudget) && editingRealizationIndex >= 0;

  const handleSaveSPJ = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedBatchIds.length > 0 && isBatchMode) {
      selectedBatchIds.forEach((id) => {
        const item = data.find((d) => d.id === id);
        if (!item) return;
        const newRealization: RealizationDetail = {
          month: activeMonthIndex,
          target_month: formTargetMonth || activeMonthIndex,
          amount: batchAmounts[id] || 0,
          quantity: batchQuantities[id] || 1,
          date: new Date(formDate).toISOString(),
          vendor: formVendor,
          vendor_account: formVendorAccount,
          evidence_file: existingFileName || 'Nota Kolektif',
          notes: formNotes,
        };
        const otherRealizations = (item.realizations || []).filter(
          (r) => r.month !== activeMonthIndex
        );
        onUpdate(id, { realizations: [...otherRealizations, newRealization] });
      });
    } else if (selectedBudget) {
      const newRealization: RealizationDetail = {
        month: activeMonthIndex,
        target_month: formTargetMonth || activeMonthIndex,
        amount: Number(formAmount),
        quantity: Number(formQuantity),
        date: new Date(formDate).toISOString(),
        vendor: formVendor,
        vendor_account: formVendorAccount,
        evidence_file: existingFileName || 'Nota',
        notes: formNotes,
      };
      const currentRealizations = [...(selectedBudget.realizations || [])];
      if (editingRealizationIndex >= 0) {
        currentRealizations[editingRealizationIndex] = newRealization;
      } else {
        currentRealizations.push(newRealization);
      }
      onUpdate(selectedBudget.id, { realizations: currentRealizations });
    }

    setIsModalOpen(false);
    setSelectedBudget(null);
    setSelectedBatchIds([]);
    setEditingRealizationIndex(-1);
  };

  const handleExportPDF = () => {
    const item =
      selectedBudget || (selectedBatchIds.length > 0 ? data.find((d) => d.id === selectedBatchIds[0]) : null);
    if (!item) return;
    exportSpjReceiptPdf({ item, profile, activeMonthIndex, formAmount, formVendor, formDate });
  };

  const handleDeleteSPJ = () => {
    if (!selectedBudget || !confirm('Hapus data realisasi ini?')) return;
    const currentRealizations = [...(selectedBudget.realizations || [])];
    if (editingRealizationIndex >= 0) {
      currentRealizations.splice(editingRealizationIndex, 1);
      onUpdate(selectedBudget.id, { realizations: currentRealizations });
      const remainingForMonth = currentRealizations.filter((r) => r.month === activeMonthIndex);
      if (remainingForMonth.length > 0) {
        const first = remainingForMonth[0];
        setFormAmount(first.amount.toString());
        setFormQuantity((first.quantity || 0).toString());
        setFormNotes(first.notes || '');
        setFormVendor(first.vendor || '');
        setFormVendorAccount(first.vendor_account || '');
        setFormDate(first.date.split('T')[0]);
        setEditingRealizationIndex(currentRealizations.indexOf(first));
      } else {
        selectMonthForEditing(selectedBudget, activeMonthIndex);
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBatchIds([]);
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 pb-8">
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 bg-white p-6 md:p-7 rounded-3xl border border-slate-200/80 shadow-sm"
      >
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-2 bg-teal-50 rounded-xl text-teal-700 border border-teal-100">
              <FileCheck2 size={18} />
            </div>
            <span className="px-2.5 py-0.5 bg-teal-50 text-teal-700 text-[11px] font-bold uppercase tracking-wider rounded-md border border-teal-100">
              SPJ
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Peng-SPJ-an &amp; Realisasi
          </h2>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Input realisasi bulanan sesuai pagu anggaran.
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
          <input
            type="text"
            placeholder="Cari kegiatan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition placeholder-slate-400"
          />
        </div>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-sm flex overflow-x-auto gap-1.5 scrollbar-hide"
      >
        {SPJ_MONTHS.map((m, idx) => {
          const monthNum = idx + 1;
          const isActive = viewMonth === monthNum;
          return (
            <button
              type="button"
              key={monthNum}
              onClick={() => {
                setViewMonth(monthNum);
                setSelectedBatchIds([]);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition flex-shrink-0 ${
                isActive
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-teal-50 hover:text-teal-700'
              }`}
            >
              {m}
            </button>
          );
        })}
      </motion.div>

      <SPJStatsGrid
        variants={itemVariants}
        viewMonth={viewMonth}
        monthStats={monthStats}
        cumulativeStats={cumulativeStats}
        bankSyncStats={bankSyncStats}
      />

      <SPJTable
        variants={itemVariants}
        viewMonth={viewMonth}
        expensesInMonth={expensesInMonth}
        selectedBatchIds={selectedBatchIds}
        onToggleRowSelection={toggleRowSelection}
        onOpenSPJ={handleOpenSPJ}
        onBatchSPJ={handleBatchSPJ}
      />

      <SPJModal
        isOpen={isModalOpen}
        isBatchMode={isBatchMode}
        showDeleteButton={showDeleteButton}
        data={data}
        selectedBudget={selectedBudget}
        selectedBatchIds={selectedBatchIds}
        viewMonth={viewMonth}
        activeMonthIndex={activeMonthIndex}
        formAmount={formAmount}
        setFormAmount={setFormAmount}
        formQuantity={formQuantity}
        onSingleQuantityChange={handleSingleQuantityChange}
        formVendor={formVendor}
        setFormVendor={setFormVendor}
        formTargetMonth={formTargetMonth}
        setFormTargetMonth={setFormTargetMonth}
        formNotes={formNotes}
        setFormNotes={setFormNotes}
        formDate={formDate}
        setFormDate={setFormDate}
        batchAmounts={batchAmounts}
        setBatchAmounts={setBatchAmounts}
        batchQuantities={batchQuantities}
        onBatchQuantityChange={handleBatchQuantityChange}
        evidenceItems={evidenceItems}
        checkedEvidence={checkedEvidence}
        isAiLoading={isAiLoading}
        onToggleEvidence={toggleEvidence}
        onGetAIEvidence={handleGetAIEvidence}
        onSelectMonth={selectMonthForEditing}
        onExportPDF={handleExportPDF}
        onDeleteSPJ={handleDeleteSPJ}
        onSaveSPJ={handleSaveSPJ}
        onClose={handleCloseModal}
      />
    </motion.div>
  );
};

export default SPJRealization;
