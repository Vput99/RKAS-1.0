import { lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Budget, SchoolProfile, TransactionType } from '../../types';
import { AppTab } from './Sidebar';

const Dashboard = lazy(() => import('../Dashboard'));
const TransactionTable = lazy(() => import('../TransactionTable'));
const BudgetPlanning = lazy(() => import('../BudgetPlanning'));
const SPJRealization = lazy(() => import('../SPJRealization'));
const Reports = lazy(() => import('../Reports'));
const Settings = lazy(() => import('../Settings'));
const RaporPendidikan = lazy(() => import('../RaporPendidikan'));
const BankWithdrawal = lazy(() => import('../BankWithdrawal'));
const EvidenceTemplates = lazy(() => import('../EvidenceTemplates'));
const InventoryReports = lazy(() => import('../InventoryReports'));
const BKU = lazy(() => import('../BKU'));
const LetterMaker = lazy(() => import('../LetterMaker'));

interface AppContentProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  data: Budget[];
  schoolProfile: SchoolProfile | null;
  loading: boolean;
  onAdd: (item: Omit<Budget, 'id' | 'created_at'>) => Promise<void>;
  onUpdate: (id: string, updates: Partial<Budget>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onProfileUpdate: (updated: SchoolProfile) => void;
}

const ModuleLoader = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[320px] gap-3 text-teal-700">
    <div className="w-9 h-9 border-[3px] border-teal-100 border-t-teal-600 rounded-full animate-spin" />
    <p className="font-semibold tracking-wide text-xs text-slate-500">{label}</p>
  </div>
);

const AppContent = ({
  activeTab,
  setActiveTab,
  data,
  schoolProfile,
  loading,
  onAdd,
  onUpdate,
  onDelete,
  onProfileUpdate,
}: AppContentProps) => {
  return (
    <div className="flex-1 relative rounded-2xl md:rounded-3xl glass-card p-4 md:p-7 animate-fade-in-up">
      <div className="max-w-7xl mx-auto h-full relative">
        {loading ? (
          <ModuleLoader label="Menyinkronkan data..." />
        ) : (
          <AnimatePresence mode="wait">
            <Suspense fallback={<ModuleLoader label="Memuat modul..." />}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="min-h-full pb-8"
              >
                {activeTab === 'dashboard' && <Dashboard data={data} profile={schoolProfile} />}
                {activeTab === 'rapor' && (
                  <RaporPendidikan onAddBudget={onAdd} budgetData={data} profile={schoolProfile} />
                )}
                {activeTab === 'income' && (
                  <TransactionTable
                    type={TransactionType.INCOME}
                    data={data}
                    onAdd={onAdd}
                    onDelete={onDelete}
                  />
                )}
                {activeTab === 'planning' && (
                  <BudgetPlanning
                    data={data}
                    profile={schoolProfile}
                    onAdd={onAdd}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                  />
                )}
                {activeTab === 'withdrawal' && (
                  <BankWithdrawal data={data} profile={schoolProfile} onUpdate={onUpdate} />
                )}
                {activeTab === 'spj' && (
                  <SPJRealization data={data} profile={schoolProfile} onUpdate={onUpdate} />
                )}
                {activeTab === 'evidence' && (
                  <EvidenceTemplates budgets={data} onUpdate={onUpdate} />
                )}
                {activeTab === 'reports' && <Reports data={data} />}
                {activeTab === 'inventory' && (
                  <InventoryReports budgets={data} schoolProfile={schoolProfile!} />
                )}
                {activeTab === 'bku' && (
                  <BKU data={data} profile={schoolProfile} onBack={() => setActiveTab('dashboard')} />
                )}
                {activeTab === 'letters' && <LetterMaker schoolProfile={schoolProfile} />}
                {activeTab === 'settings' && <Settings onProfileUpdate={onProfileUpdate} />}
              </motion.div>
            </Suspense>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default AppContent;
