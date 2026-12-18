import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Package, ArrowRight } from 'lucide-react';
import { Budget } from '../types';
import { analyzeInventoryItems, InventoryItem } from '../lib/gemini';
import {
  getInventoryItems,
  saveInventoryItem,
  deleteInventoryItem,
  getWithdrawalTransactions,
  saveWithdrawalTransaction,
  deleteWithdrawalTransaction,
  getInventoryOverrides,
  saveInventoryOverride,
  getMutationOverrides,
  saveMutationOverride,
  migrateLocalStorageToSupabase,
  getSubKegiatanDB,
  saveSubKegiatanItem,
  deleteSubKegiatanItem,
  updateSubKegiatanItem,
} from '../lib/db';

import { SubKegiatanEntry, WithdrawalTransaction, InventoryReportsProps } from './inventory/InventoryTypes';
import {
  CATEGORY_SUB_MAP,
  INVENTORY_REPORT_MENU,
  REPORT_COLOR_CLASSES,
} from './inventory/inventoryConstants';
import { exportInventoryPDF, exportInventoryExcel } from './inventory/inventoryExporters';
import ReportHeader from './inventory/ReportHeader';
import PengadaanView from './inventory/PengadaanView';
import PengeluaranView from './inventory/PengeluaranView';
import PersediaanView from './inventory/PersediaanView';
import MutasiView from './inventory/MutasiView';
import KibBView from './inventory/KibBView';
import ManualInventoryModal from './inventory/ManualInventoryModal';
import WithdrawalModal from './inventory/WithdrawalModal';
import SubKegiatanDBModal from './inventory/SubKegiatanDBModal';
import DeleteConfirmModal from './inventory/DeleteConfirmModal';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22 } },
};

const InventoryReports: React.FC<InventoryReportsProps> = ({ budgets, schoolProfile }) => {
  const [activeReport, setActiveReport] = useState<string>('pengadaan');
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [manualInventoryItems, setManualInventoryItems] = useState<InventoryItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [withdrawalTransactions, setWithdrawalTransactions] = useState<WithdrawalTransaction[]>([]);

  const [itemOverrides, setItemOverrides] = useState<
    Record<string, { usedQuantity?: number; lastYearBalance?: number }>
  >(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rkas_inventory_overrides_v1') : null;
    return saved ? JSON.parse(saved) : {};
  });

  const [mutationOverrides, setMutationOverrides] = useState<
    Record<string, { awal?: number; tambah?: number; kurang?: number }>
  >(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rkas_mutation_overrides_v1') : null;
    return saved ? JSON.parse(saved) : {};
  });

  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [manualForm, setManualForm] = useState<Partial<InventoryItem> & { nomor?: string }>({});
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [currentSubCategory, setCurrentSubCategory] = useState<string>('');

  const [subKegiatanDB, setSubKegiatanDB] = useState<SubKegiatanEntry[]>([]);
  const [isSkDBLoading, setIsSkDBLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  const [isSkDBModalOpen, setIsSkDBModalOpen] = useState(false);
  const [skForm, setSkForm] = useState({ kode: '', nama: '' });
  const [skEditId, setSkEditId] = useState<string | null>(null);
  const [selectedSkId, setSelectedSkId] = useState<string>('');

  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<InventoryItem | null>(null);
  const [withdrawalForm, setWithdrawalForm] = useState({
    date: new Date().toISOString().split('T')[0],
    docNumber: '',
    quantity: 0,
    notes: '',
  });

  const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  useEffect(() => {
    const loadDataFromDB = async () => {
      try {
        await migrateLocalStorageToSupabase();
        const [dbItems, dbWithdrawals, dbOverrides, dbMutationOv] = await Promise.all([
          getInventoryItems(),
          getWithdrawalTransactions(),
          getInventoryOverrides(),
          getMutationOverrides(),
        ]);

        if (dbItems.length > 0) {
          setManualInventoryItems(
            dbItems.map((d) => ({
              id: d.id,
              name: d.name,
              spec: d.spec,
              quantity: d.quantity,
              unit: d.unit,
              price: d.price,
              total: d.total,
              subActivityCode: d.sub_activity_code,
              subActivityName: d.sub_activity_name,
              accountCode: d.account_code,
              date: d.date,
              contractType: d.contract_type,
              vendor: d.vendor || '',
              docNumber: d.doc_number,
              category: d.category,
              codification: d.codification,
              usedQuantity: d.used_quantity,
              lastYearBalance: d.last_year_balance || 0,
            }))
          );
        } else {
          const localManual = localStorage.getItem('rkas_manual_inventory_v1');
          if (localManual) setManualInventoryItems(JSON.parse(localManual));
        }

        if (dbWithdrawals.length > 0) {
          setWithdrawalTransactions(
            dbWithdrawals.map((d) => ({
              id: d.id,
              inventoryItemId: d.inventory_item_id,
              date: d.date,
              docNumber: d.doc_number,
              quantity: d.quantity,
              notes: d.notes,
            }))
          );
        } else {
          const localWithdrawals = localStorage.getItem('rkas_withdrawal_transactions_v1');
          if (localWithdrawals) setWithdrawalTransactions(JSON.parse(localWithdrawals));
        }

        if (Object.keys(dbOverrides).length > 0) setItemOverrides(dbOverrides);
        if (Object.keys(dbMutationOv).length > 0) setMutationOverrides(dbMutationOv);

        const dbSkData = await getSubKegiatanDB();
        setSubKegiatanDB(dbSkData);
      } catch (e) {
        console.error('Failed to load inventory from DB, using localStorage fallback', e);
      }
    };
    loadDataFromDB();
  }, []);

  const saveManualItems = (items: InventoryItem[]) => {
    setManualInventoryItems(items);
    localStorage.setItem('rkas_manual_inventory_v1', JSON.stringify(items));
  };

  const toDbInventoryPayload = (item: InventoryItem) => ({
    id: item.id,
    name: item.name,
    spec: item.spec,
    quantity: item.quantity,
    unit: item.unit,
    price: item.price,
    total: item.total,
    sub_activity_code: item.subActivityCode,
    sub_activity_name: item.subActivityName,
    account_code: item.accountCode,
    date: item.date,
    contract_type: item.contractType,
    vendor: item.vendor,
    doc_number: item.docNumber,
    category: item.category,
    codification: item.codification,
    used_quantity: item.usedQuantity,
    last_year_balance: item.lastYearBalance,
  });

  const saveManualItemToDB = async (item: InventoryItem) => {
    setIsSaving(true);
    setSaveStatus('saving');
    try {
      await saveInventoryItem(toDbInventoryPayload(item));
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const saveWithdrawals = (txs: WithdrawalTransaction[]) => {
    setWithdrawalTransactions(txs);
    localStorage.setItem('rkas_withdrawal_transactions_v1', JSON.stringify(txs));
  };

  const saveWithdrawalToDB = async (tx: WithdrawalTransaction) => {
    setIsSaving(true);
    setSaveStatus('saving');
    try {
      await saveWithdrawalTransaction({
        id: tx.id,
        inventory_item_id: tx.inventoryItemId,
        date: tx.date,
        doc_number: tx.docNumber,
        quantity: tx.quantity,
        notes: tx.notes,
      });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOverride = (itemId: string, field: 'usedQuantity' | 'lastYearBalance', value: number) => {
    const updated = { ...itemOverrides, [itemId]: { ...(itemOverrides[itemId] || {}), [field]: value } };
    setItemOverrides(updated);
    localStorage.setItem('rkas_inventory_overrides_v1', JSON.stringify(updated));
    saveInventoryOverride(itemId, field, value);
  };

  const handleMutationOverride = (category: string, field: 'awal' | 'tambah' | 'kurang', value: number) => {
    const updated = { ...mutationOverrides, [category]: { ...(mutationOverrides[category] || {}), [field]: value } };
    setMutationOverrides(updated);
    localStorage.setItem('rkas_mutation_overrides_v1', JSON.stringify(updated));
    saveMutationOverride(category, field, value);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const results = await analyzeInventoryItems(budgets);
      setInventoryItems(results);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Gagal menganalisis data. Cek koneksi Anda.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveAllAIResults = async () => {
    if (inventoryItems.length === 0) return;
    if (!confirm(`Simpan ${inventoryItems.length} hasil analisa AI ke database utama?`)) return;

    setIsSaving(true);
    setSaveStatus('saving');
    try {
      const resultsToSave = inventoryItems.map((item) => ({
        ...item,
        id: item.id.includes('-')
          ? item.id
          : `ai-saved-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      }));
      saveManualItems([...resultsToSave, ...manualInventoryItems]);
      setInventoryItems([]);

      for (const item of resultsToSave) {
        await saveInventoryItem(toDbInventoryPayload(item));
      }
      setSaveStatus('success');
      alert('Berhasil menyimpan semua hasil analisa ke database!');
    } catch {
      setSaveStatus('error');
      alert('Gagal menyimpan beberapa item.');
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  const handleAddOrUpdateSk = async () => {
    if (!skForm.kode.trim() || !skForm.nama.trim()) return;
    setIsSkDBLoading(true);
    try {
      if (skEditId) {
        await updateSubKegiatanItem(skEditId, skForm.kode.trim(), skForm.nama.trim());
        setSubKegiatanDB((prev) =>
          prev.map((s) =>
            s.id === skEditId ? { ...s, kode: skForm.kode.trim(), nama: skForm.nama.trim() } : s
          )
        );
        setSkEditId(null);
      } else {
        const entry: SubKegiatanEntry = {
          id: `sk-${Date.now()}`,
          kode: skForm.kode.trim(),
          nama: skForm.nama.trim(),
          createdAt: new Date().toISOString(),
        };
        await saveSubKegiatanItem(entry);
        setSubKegiatanDB((prev) => [...prev, entry]);
      }
      setSkForm({ kode: '', nama: '' });
    } finally {
      setIsSkDBLoading(false);
    }
  };

  const handleDeleteSk = async (id: string) => {
    if (!confirm('Hapus data kode sub kegiatan ini?')) return;
    setIsSkDBLoading(true);
    try {
      await deleteSubKegiatanItem(id);
      setSubKegiatanDB((prev) => prev.filter((s) => s.id !== id));
      if (selectedSkId === id) {
        setSelectedSkId('');
        setManualForm((prev) => ({ ...prev, subActivityCode: '', subActivityName: '' }));
      }
    } finally {
      setIsSkDBLoading(false);
    }
  };

  const handleSelectSk = (sk: SubKegiatanEntry) => {
    setSelectedSkId(sk.id);
    setManualForm((prev) => ({ ...prev, subActivityCode: sk.kode, subActivityName: sk.nama }));
  };

  const handleManualAdd = (budgetItem: any) => {
    const isManualBalance = !budgetItem;
    const budget = budgetItem || {
      id: 'manual-inventory',
      description: 'Saldo Awal / Input Manual Persediaan',
      account_code: '0.00',
      bosp_component: '0.00 Saldo Awal',
    };
    setSelectedBudget(budget);
    setIsManualModalOpen(true);

    const firstRealization = budgetItem?.realizations?.[0];
    const subCode = typeof budget?.bosp_component === 'string' ? budget.bosp_component.split(/[.\s]/)[0] : '';
    const subName =
      typeof budget?.bosp_component === 'string'
        ? budget.bosp_component.replace(/^\d+[.\s]*/, '')
        : budget?.bosp_component;
    const totalRealizedQty =
      budget.realizations?.reduce((sum: number, r: any) => sum + (r.quantity || 0), 0) || 0;
    const autoQty = totalRealizedQty > 0 ? totalRealizedQty : budget.quantity || 1;
    const unit = budget.unit || 'Pcs';
    const unitPrice =
      budget.unit_price ||
      (firstRealization ? Math.round(firstRealization.amount / (firstRealization.quantity || 1)) : 0) ||
      0;

    setManualForm({
      name: isManualBalance ? '' : budget.description,
      spec: isManualBalance ? '' : budget.notes || firstRealization?.notes || '',
      quantity: isManualBalance ? 0 : autoQty,
      unit,
      price: isManualBalance ? 0 : unitPrice,
      category: 'Alat Atau Bahan Untuk Kegiatan Kantor',
      date: firstRealization?.date || new Date().toISOString().split('T')[0],
      subActivityCode: subCode || '',
      subActivityName: subName || '',
      accountCode: budget.account_code || '',
      vendor: firstRealization?.vendor || '',
      docNumber: firstRealization?.notes || '',
      nomor: '',
      lastYearBalance: 0,
    });
    setCurrentSubCategory(CATEGORY_SUB_MAP['Alat Atau Bahan Untuk Kegiatan Kantor'][0]);
    const match = subKegiatanDB.find((s) => s.kode === subCode);
    setSelectedSkId(match?.id || '');
  };

  const handleEditManual = (item: InventoryItem) => {
    setEditingItemId(item.id);
    const budget = budgets.find((b) => b.account_code === item.accountCode && b.description === item.name);
    setSelectedBudget(
      budget || ({ description: item.name, account_code: item.accountCode, amount: item.total, realizations: [] } as any)
    );
    const [baseCat, subCat] = item.category.includes(' - ') ? item.category.split(' - ') : [item.category, ''];

    setManualForm({
      name: item.name,
      spec: item.spec,
      quantity: item.quantity,
      unit: item.unit,
      price: item.price,
      category: baseCat as any,
      date: item.date,
      vendor: item.vendor,
      docSerialNumber: item.docNumber,
      accountCode: item.accountCode,
      subActivityCode: item.subActivityCode,
      subActivityName: item.subActivityName,
      nomor: item.docNumber,
      lastYearBalance: item.lastYearBalance || 0,
    } as any);

    if (subCat) setCurrentSubCategory(subCat);
    else if (CATEGORY_SUB_MAP[baseCat]) setCurrentSubCategory(CATEGORY_SUB_MAP[baseCat][0]);
    setIsManualModalOpen(true);
  };

  const submitManualForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.name || !selectedBudget) return;

    const newItem: InventoryItem = {
      id: `manual-${Date.now()}`,
      name: manualForm.name!,
      spec: manualForm.spec || '',
      quantity: Number(manualForm.quantity),
      unit: manualForm.unit || 'Unit',
      price: Number(manualForm.price),
      total: Number(manualForm.quantity) * Number(manualForm.price),
      subActivityCode: manualForm.subActivityCode,
      subActivityName: manualForm.subActivityName,
      accountCode: manualForm.accountCode || '',
      date: manualForm.date!,
      contractType: manualForm.contractType || 'Kuitansi',
      vendor: manualForm.vendor || '',
      docNumber: (manualForm as any).nomor || manualForm.docNumber || '',
      category:
        manualForm.category && CATEGORY_SUB_MAP[manualForm.category]
          ? `${manualForm.category} - ${currentSubCategory}`
          : manualForm.category || 'Lainnya',
      usedQuantity: Number(manualForm.quantity),
      lastYearBalance: Number(manualForm.lastYearBalance || 0),
    };

    if (editingItemId) {
      saveManualItems(
        manualInventoryItems.map((item) => (item.id === editingItemId ? { ...newItem, id: editingItemId } : item))
      );
      saveManualItemToDB({ ...newItem, id: editingItemId });
    } else {
      saveManualItems([newItem, ...manualInventoryItems]);
      saveManualItemToDB(newItem);
    }

    setIsManualModalOpen(false);
    setSelectedBudget(null);
    setEditingItemId(null);
  };

  const submitWithdrawalForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInventoryItem || !withdrawalForm.quantity) return;
    const newTx = {
      id: `wd-${Date.now()}`,
      inventoryItemId: selectedInventoryItem.id,
      date: withdrawalForm.date,
      docNumber: withdrawalForm.docNumber,
      quantity: Number(withdrawalForm.quantity),
      notes: withdrawalForm.notes,
    };
    saveWithdrawals([...withdrawalTransactions, newTx]);
    saveWithdrawalToDB(newTx);
    setIsWithdrawalModalOpen(false);
    setSelectedInventoryItem(null);
    setWithdrawalForm({
      date: new Date().toISOString().split('T')[0],
      docNumber: '',
      quantity: 0,
      notes: '',
    });
  };

  const deleteWithdrawal = (id: string) => {
    saveWithdrawals(withdrawalTransactions.filter((tx) => tx.id !== id));
    deleteWithdrawalTransaction(id);
  };

  const deleteManualItem = (id: string) => {
    saveManualItems(manualInventoryItems.filter((item) => item.id !== id));
    deleteInventoryItem(id);
  };

  const handleDeleteAllInventory = async () => {
    setIsDeletingAll(true);
    try {
      await Promise.all(manualInventoryItems.map((item) => deleteInventoryItem(item.id)));
      setManualInventoryItems([]);
      localStorage.removeItem('rkas_manual_inventory_v1');
    } catch (e) {
      console.error(e);
      alert('Terjadi kesalahan saat menghapus.');
    } finally {
      setIsDeletingAll(false);
      setIsDeleteAllOpen(false);
    }
  };

  const getItemStats = useCallback(
    (item: InventoryItem) => {
      const overrides = itemOverrides[item.id] || {};
      const lastYearBalance = overrides.lastYearBalance ?? (item.lastYearBalance || 0);
      const totalIn = item.quantity;
      const transactionsQuantity = withdrawalTransactions
        .filter((tx) => tx.inventoryItemId === item.id)
        .reduce((sum, tx) => sum + tx.quantity, 0);
      const totalOut = overrides.usedQuantity ?? transactionsQuantity;
      return { lastYearBalance, totalIn, totalOut, remaining: lastYearBalance + totalIn - totalOut };
    },
    [itemOverrides, withdrawalTransactions]
  );

  const combinedItems = useMemo(
    () => [...inventoryItems, ...manualInventoryItems],
    [inventoryItems, manualInventoryItems]
  );

  const kibBItems = useMemo(() => {
    const isModalCode = (code?: string) => Boolean(code && code.startsWith('5.2'));
    const manualModal = manualInventoryItems.filter((item) => isModalCode(item.accountCode));
    const spjModal: any[] = [];

    budgets.forEach((b) => {
      if (!isModalCode(b.account_code)) return;
      b.realizations?.forEach((r) => {
        const qty = r.quantity || b.quantity || 1;
        spjModal.push({
          id: `spj-kib-${b.id}-${r.month}`,
          accountCode: b.account_code || '-',
          name: b.description,
          spec: r.notes || b.notes || '',
          merk: '',
          ukuran: '',
          bahan: '',
          year: r.date ? new Date(r.date).getFullYear() : b.date ? new Date(b.date).getFullYear() : '-',
          quantity: qty,
          unit: b.unit || 'Unit',
          price: r.amount > 0 && qty > 0 ? Math.round(r.amount / qty) : b.unit_price || 0,
          total: r.amount,
          contractType: 'Kuitansi',
          vendor: r.vendor || '',
          docNumber: r.notes || '',
          date: r.date || b.date,
          subActivityCode: (typeof b.bosp_component === 'string' ? b.bosp_component : '').split('.')[0] || '',
          subActivityName:
            typeof b.bosp_component === 'string'
              ? b.bosp_component.replace(/^\d+[.\s]*/, '')
              : String(b.bosp_component),
          programCode: (b.account_code || '').split('.')[0] || '',
          programName: b.category || '',
          kegiatanCode: (b.account_code || '').split('.').slice(0, 2).join('.') || '',
          kegiatanName: '',
          address: schoolProfile?.address || '',
          cv: '',
          imageUrl: '',
        });
      });
    });

    const manualIds = new Set(manualModal.map((m) => m.accountCode + '|' + m.name));
    return [
      ...manualModal.map((item) => ({
        ...item,
        programCode: (item.accountCode || '').split('.')[0] || '',
        programName: '',
        kegiatanCode: (item.accountCode || '').split('.').slice(0, 2).join('.') || '',
        kegiatanName: '',
        address: schoolProfile?.address || '',
        cv: '',
        imageUrl: '',
        merk: '',
        ukuran: '',
        bahan: '',
        year: item.date ? new Date(item.date).getFullYear() : '',
      })),
      ...spjModal.filter((s) => !manualIds.has(s.accountCode + '|' + s.name)),
    ];
  }, [manualInventoryItems, budgets, schoolProfile]);

  const groupedItems = useMemo(() => {
    const groups: Record<string, InventoryItem[]> = {};
    combinedItems.forEach((item) => {
      const cat = item.category || '99 LAINNYA';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  }, [combinedItems]);

  const procurementGroupedItems = useMemo(() => {
    const groups: Record<string, InventoryItem[]> = {};
    combinedItems.forEach((item) => {
      if (getItemStats(item).totalIn <= 0) return;
      const cat = item.category || '99 LAINNYA';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  }, [combinedItems, getItemStats]);

  const mutationData = useMemo(() => {
    const data: Record<string, { awal: number; tambah: number; kurang: number }> = {};
    combinedItems.forEach((item) => {
      const cat = item.category || '99 LAINNYA';
      if (!data[cat]) data[cat] = { awal: 0, tambah: 0, kurang: 0 };
      const stats = getItemStats(item);
      data[cat].awal += stats.lastYearBalance * item.price;
      data[cat].tambah += stats.totalIn * item.price;
      data[cat].kurang += stats.totalOut * item.price;
    });
    return data;
  }, [combinedItems, getItemStats]);

  const groupedWithdrawalData = useMemo(() => {
    const sorted = [...withdrawalTransactions].sort((a, b) => {
      const d1 = new Date(a.date).getTime();
      const d2 = new Date(b.date).getTime();
      return d1 !== d2 ? d1 - d2 : (a.docNumber || '').trim().localeCompare((b.docNumber || '').trim());
    });
    const groups: Record<string, { date: string; docNumber: string; items: any[] }> = {};
    sorted.forEach((tx) => {
      const docKey = (tx.docNumber || 'TANPA NOMOR').trim();
      if (!groups[docKey]) groups[docKey] = { date: tx.date, docNumber: tx.docNumber, items: [] };
      const item = combinedItems.find((it) => it.id === tx.inventoryItemId);
      if (item) groups[docKey].items.push({ ...tx, item });
    });
    return Object.values(groups);
  }, [withdrawalTransactions, combinedItems]);

  const exportContext = {
    activeReport,
    schoolProfile,
    combinedItems,
    groupedItems,
    procurementGroupedItems,
    groupedWithdrawalData,
    mutationData,
    mutationOverrides,
    kibBItems,
    getItemStats,
  };

  const activeReportMeta = INVENTORY_REPORT_MENU.find((r) => r.id === activeReport);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 pb-8">
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-200/80"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Stok Opname &amp; Persediaan
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-teal-50 text-teal-700 text-[11px] font-semibold rounded-md border border-teal-200/70">
              <Package size={12} /> Inventaris
            </span>
          </div>
          <p className="text-sm text-slate-500">
            Manajemen dan pelaporan aset lancar, persediaan, mutasi, serta KIB B.
          </p>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {INVENTORY_REPORT_MENU.map((report) => {
          const Icon = report.icon;
          const colors = REPORT_COLOR_CLASSES[report.color];
          const isActive = activeReport === report.id;

          return (
            <button
              type="button"
              key={report.id}
              onClick={() => setActiveReport(report.id)}
              className={`flex items-start gap-4 p-5 rounded-2xl border transition-all duration-200 text-left relative overflow-hidden group ${
                isActive
                  ? colors.activeCard
                  : 'bg-white border-slate-200/80 hover:border-teal-200 hover:shadow-md shadow-sm'
              }`}
            >
              {isActive && <div className={`absolute inset-0 ${colors.activeBg} pointer-events-none`} />}
              <div className={`p-3 rounded-xl ${colors.iconWrap} relative z-10`}>
                <Icon size={22} />
              </div>
              <div className="flex-1 relative z-10">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 tracking-tight text-sm">{report.title}</h3>
                    <p className={`text-[11px] font-bold uppercase tracking-wider ${colors.subtitle} mb-1.5`}>
                      {report.subtitle}
                    </p>
                  </div>
                  <div
                    className={`${colors.arrow} opacity-40 group-hover:translate-x-0.5 group-hover:opacity-100 transition-all`}
                  >
                    <ArrowRight size={16} />
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">{report.description}</p>
              </div>
            </button>
          );
        })}
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden relative min-h-[500px]"
      >
        <ReportHeader
          title={activeReportMeta?.title}
          icon={activeReportMeta?.icon || FileText}
          onExport={() => exportInventoryPDF(exportContext)}
          onDownload={() => exportInventoryExcel(exportContext)}
        />

        <AnimatePresence mode="wait">
          {activeReport === 'pengadaan' && (
            <PengadaanView
              inventoryItems={inventoryItems}
              combinedItems={combinedItems}
              groupedItems={procurementGroupedItems}
              isAnalyzing={isAnalyzing}
              isSaving={isSaving}
              onManualAdd={() => {
                setEditingItemId(null);
                setIsManualModalOpen(true);
              }}
              onEditManual={handleEditManual}
              onAnalyze={handleAnalyze}
              onSaveAllAI={handleSaveAllAIResults}
              onDeleteManual={deleteManualItem}
              onDeleteAll={() => setIsDeleteAllOpen(true)}
              schoolProfile={schoolProfile}
            />
          )}

          {activeReport === 'pengeluaran' && (
            <PengeluaranView
              withdrawalTransactions={withdrawalTransactions}
              combinedItems={combinedItems}
              schoolProfile={schoolProfile}
              onRecordWithdrawal={() => setIsWithdrawalModalOpen(true)}
              onDeleteWithdrawal={deleteWithdrawal}
              onAddPreviousYear={() => handleManualAdd(null)}
              onEditManual={handleEditManual}
              onDeleteManual={deleteManualItem}
              manualInventoryItems={manualInventoryItems}
              groupedWithdrawalData={groupedWithdrawalData}
            />
          )}

          {activeReport === 'persediaan' && (
            <PersediaanView
              combinedItems={combinedItems}
              getItemStats={getItemStats}
              schoolProfile={schoolProfile}
              handleOverride={handleOverride}
              groupedItems={groupedItems}
            />
          )}

          {activeReport === 'mutasi' && (
            <MutasiView
              combinedItems={combinedItems}
              mutationData={mutationData}
              schoolProfile={schoolProfile}
              handleMutationOverride={handleMutationOverride}
              mutationOverrides={mutationOverrides}
            />
          )}

          {activeReport === 'kib_b' && <KibBView kibBItems={kibBItems} schoolProfile={schoolProfile} />}

          {activeReport === 'semester' && (
            <motion.div
              key="semester"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center text-slate-500"
            >
              <p className="text-sm font-medium">Modul laporan semester sedang dalam pengembangan.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <ManualInventoryModal
        isOpen={isManualModalOpen}
        onClose={() => {
          setIsManualModalOpen(false);
          setSelectedBudget(null);
        }}
        editingItemId={editingItemId}
        selectedBudget={selectedBudget}
        budgets={budgets}
        manualForm={manualForm}
        setManualForm={setManualForm}
        onSubmit={submitManualForm}
        isSaving={isSaving}
        saveStatus={saveStatus}
        subKegiatanDB={subKegiatanDB}
        setIsSkDBModalOpen={setIsSkDBModalOpen}
        selectedSkId={selectedSkId}
        handleSelectSk={handleSelectSk}
        setSelectedSkId={setSelectedSkId}
        handleManualAdd={handleManualAdd}
        currentSubCategory={currentSubCategory}
        setCurrentSubCategory={setCurrentSubCategory}
        CATEGORY_SUB_MAP={CATEGORY_SUB_MAP}
      />

      <WithdrawalModal
        isOpen={isWithdrawalModalOpen}
        onClose={() => {
          setIsWithdrawalModalOpen(false);
          setSelectedInventoryItem(null);
        }}
        selectedInventoryItem={selectedInventoryItem}
        setSelectedInventoryItem={setSelectedInventoryItem}
        combinedItems={combinedItems}
        withdrawalForm={withdrawalForm}
        setWithdrawalForm={setWithdrawalForm}
        onSubmit={submitWithdrawalForm}
        isSaving={isSaving}
        saveStatus={saveStatus}
      />

      <SubKegiatanDBModal
        isOpen={isSkDBModalOpen}
        onClose={() => {
          setIsSkDBModalOpen(false);
          setSkEditId(null);
          setSkForm({ kode: '', nama: '' });
        }}
        skForm={skForm}
        setSkForm={setSkForm}
        skEditId={skEditId}
        setSkEditId={setSkEditId}
        isSkDBLoading={isSkDBLoading}
        subKegiatanDB={subKegiatanDB}
        handleAddOrUpdateSk={handleAddOrUpdateSk}
        handleDeleteSk={handleDeleteSk}
      />

      <DeleteConfirmModal
        isOpen={isDeleteAllOpen}
        onClose={() => setIsDeleteAllOpen(false)}
        onConfirm={handleDeleteAllInventory}
        isDeleting={isDeletingAll}
        itemCount={manualInventoryItems.length}
      />
    </motion.div>
  );
};

export default InventoryReports;
