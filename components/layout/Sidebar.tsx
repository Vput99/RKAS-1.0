import { useEffect } from 'react';
import {
  LayoutDashboard,
  Wallet,
  FileCheck,
  Settings as SettingsIcon,
  LogOut,
  TrendingUp,
  Landmark,
  FileText,
  ShoppingBag,
  FilePenLine,
  Menu,
  BookOpen,
  FileBarChart,
  X,
  Download,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LogoRKAS from '../LogoRKAS';

export type AppTab =
  | 'dashboard'
  | 'income'
  | 'planning'
  | 'spj'
  | 'reports'
  | 'rapor'
  | 'settings'
  | 'withdrawal'
  | 'evidence'
  | 'inventory'
  | 'bku'
  | 'letters';

export interface NavItemConfig {
  id: AppTab;
  label: string;
  group: string;
  icon: typeof LayoutDashboard;
}

export interface NavGroup {
  name: string;
  items: { id: AppTab; label: string; icon: typeof LayoutDashboard }[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    name: 'Utama',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'rapor', label: 'Rapor Pendidikan', icon: TrendingUp },
    ],
  },
  {
    name: 'Anggaran',
    items: [
      { id: 'income', label: 'Pendapatan BOS', icon: Wallet },
      { id: 'planning', label: 'Penyusunan RKAS', icon: BookOpen },
      { id: 'withdrawal', label: 'Pencairan Dana', icon: Landmark },
    ],
  },
  {
    name: 'Realisasi',
    items: [
      { id: 'spj', label: 'Pencatatan SPJ', icon: FileCheck },
      { id: 'evidence', label: 'Manajemen Bukti', icon: FileText },
      { id: 'inventory', label: 'Stok Opname', icon: ShoppingBag },
      { id: 'letters', label: 'Pembuat Surat', icon: FilePenLine },
    ],
  },
  {
    name: 'Laporan',
    items: [
      { id: 'bku', label: 'Buku Kas Umum', icon: FileText },
      { id: 'reports', label: 'Pelaporan BOS', icon: FileBarChart },
    ],
  },
];

export const TAB_META: Record<AppTab, { label: string; group: string }> = {
  dashboard: { label: 'Dashboard', group: 'Utama' },
  rapor: { label: 'Rapor Pendidikan', group: 'Utama' },
  income: { label: 'Pendapatan BOS', group: 'Anggaran' },
  planning: { label: 'Penyusunan RKAS', group: 'Anggaran' },
  withdrawal: { label: 'Pencairan Dana', group: 'Anggaran' },
  spj: { label: 'Pencatatan SPJ', group: 'Realisasi' },
  evidence: { label: 'Manajemen Bukti', group: 'Realisasi' },
  inventory: { label: 'Stok Opname', group: 'Realisasi' },
  letters: { label: 'Pembuat Surat', group: 'Realisasi' },
  bku: { label: 'Buku Kas Umum', group: 'Laporan' },
  reports: { label: 'Pelaporan BOS', group: 'Laporan' },
  settings: { label: 'Pengaturan', group: 'Sistem' },
};

const MOBILE_BOTTOM_ITEMS: { id: AppTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'income', label: 'BOS', icon: Wallet },
  { id: 'spj', label: 'SPJ', icon: FileCheck },
  { id: 'reports', label: 'Laporan', icon: FileBarChart },
];

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  isCollapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  isStandalone: boolean;
  deferredPrompt: Event | null;
  isIOS: boolean;
  handleInstallClick: () => void;
  handleLogout: () => void;
  schoolName?: string;
  fiscalYear?: string;
}

const Sidebar = ({
  activeTab,
  setActiveTab,
  isSidebarOpen,
  setSidebarOpen,
  isCollapsed,
  setCollapsed,
  isStandalone,
  deferredPrompt,
  isIOS,
  handleInstallClick,
  handleLogout,
  schoolName,
  fiscalYear,
}: SidebarProps) => {
  const canInstall = !isStandalone && (Boolean(deferredPrompt) || isIOS);

  useEffect(() => {
    if (!isSidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen, setSidebarOpen]);

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar (shadcn-admin style) */}
      <aside
        aria-label="Navigasi samping"
        className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-slate-200/90 transition-[width] duration-200 ease-out h-full select-none ${
          isCollapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-14 border-b border-slate-200/80 flex items-center shrink-0 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelectTab('dashboard')}
            title="RKAS Pintar SD"
            className="flex items-center gap-2.5 min-w-0 text-left rounded-lg"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-slate-900 border border-slate-800 shrink-0">
              <LogoRKAS className="w-7 h-7" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 leading-tight truncate">
                  RKAS <span className="text-teal-600">Pintar</span>
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {schoolName || `TA ${fiscalYear || '2026'}`}
                </p>
              </div>
            )}
          </button>

          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title="Perkecil sidebar"
              aria-label="Perkecil sidebar"
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <PanelLeftClose size={16} />
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-4 scrollbar-hide">
          {NAV_GROUPS.map((group) => (
            <div key={group.name}>
              {!isCollapsed ? (
                <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {group.name}
                </p>
              ) : (
                <div className="h-px bg-slate-100 my-2 mx-1" />
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={isCollapsed ? item.label : undefined}
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center rounded-lg text-sm font-medium transition-colors ${
                        isCollapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-2.5 py-2'
                      } ${
                        isActive
                          ? 'bg-teal-50 text-teal-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                      }`}
                    >
                      <item.icon
                        size={17}
                        className={isActive ? 'text-teal-600 shrink-0' : 'text-slate-500 shrink-0'}
                      />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-200/80 p-2.5 space-y-1 shrink-0">
          {isCollapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Perluas sidebar"
              aria-label="Perluas sidebar"
              className="w-full h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <PanelLeftOpen size={17} />
            </button>
          )}
          <button
            type="button"
            title={isCollapsed ? 'Pengaturan' : undefined}
            onClick={() => handleSelectTab('settings')}
            className={`w-full flex items-center rounded-lg text-sm font-medium transition-colors ${
              isCollapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-2.5 py-2'
            } ${
              activeTab === 'settings'
                ? 'bg-teal-50 text-teal-700 font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <SettingsIcon
              size={17}
              className={activeTab === 'settings' ? 'text-teal-600 shrink-0' : 'text-slate-500 shrink-0'}
            />
            {!isCollapsed && <span>Pengaturan</span>}
          </button>
          <button
            type="button"
            title={isCollapsed ? 'Keluar Sesi' : undefined}
            onClick={handleLogout}
            className={`w-full flex items-center rounded-lg text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors ${
              isCollapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-2.5 py-2'
            }`}
          >
            <LogOut size={17} className="shrink-0" />
            {!isCollapsed && <span>Keluar Sesi</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-[70] lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              aria-label="Menu mobile"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 280 }}
              className="fixed inset-y-0 left-0 w-[272px] bg-white z-[80] lg:hidden flex flex-col shadow-2xl border-r border-slate-200"
            >
              <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-slate-900 border border-slate-800">
                    <LogoRKAS className="w-7 h-7" />
                  </div>
                  <span className="font-bold text-sm text-slate-900">RKAS Pintar</span>
                </div>
                <button
                  type="button"
                  aria-label="Tutup menu"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-5 scrollbar-hide">
                {NAV_GROUPS.map((group) => (
                  <div key={group.name}>
                    <h3 className="px-2.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                      {group.name}
                    </h3>
                    <div className="space-y-0.5">
                      {group.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectTab(item.id)}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                            activeTab === item.id
                              ? 'bg-teal-50 text-teal-700 font-semibold'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <item.icon size={17} />
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 border-t border-slate-200 space-y-1">
                {canInstall && (
                  <button
                    type="button"
                    onClick={() => {
                      setSidebarOpen(false);
                      handleInstallClick();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg font-medium text-sm text-teal-700 bg-teal-50 hover:bg-teal-100"
                  >
                    <Download size={17} /> Install Aplikasi
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSelectTab('settings')}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg font-medium text-sm ${
                    activeTab === 'settings'
                      ? 'bg-teal-50 text-teal-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <SettingsIcon size={17} /> Pengaturan
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg font-medium text-sm text-rose-600 hover:bg-rose-50"
                >
                  <LogOut size={17} /> Keluar Sesi
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 lg:hidden flex justify-around items-center h-15 px-2 z-[60] pb-safe"
      >
        {MOBILE_BOTTOM_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`flex flex-col items-center justify-center w-full py-2 gap-0.5 transition-colors ${
                isActive ? 'text-teal-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <item.icon size={19} />
              <span className="text-[11px] font-semibold">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center justify-center w-full py-2 gap-0.5 text-slate-500 hover:text-slate-800"
        >
          <Menu size={19} />
          <span className="text-[11px] font-semibold">Lainnya</span>
        </button>
      </nav>
    </>
  );
};

export default Sidebar;
