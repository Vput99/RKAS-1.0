import { useState, useEffect, useRef } from 'react';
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
  ChevronDown,
  User,
  Menu,
  BookOpen,
  FileBarChart,
  X,
  Download,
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

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  isStandalone: boolean;
  deferredPrompt: Event | null;
  isIOS: boolean;
  handleInstallClick: () => void;
  handleLogout: () => void;
  session: { user?: { email?: string } } | null;
  isOnline: boolean;
}

interface NavGroup {
  name: string;
  items: { id: AppTab; label: string; icon: typeof LayoutDashboard }[];
}

const NAV_GROUPS: NavGroup[] = [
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

const MOBILE_BOTTOM_ITEMS: { id: AppTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'income', label: 'BOS', icon: Wallet },
  { id: 'spj', label: 'SPJ', icon: FileCheck },
  { id: 'reports', label: 'Laporan', icon: FileBarChart },
];

const Sidebar = ({
  activeTab,
  setActiveTab,
  isSidebarOpen,
  setSidebarOpen,
  isStandalone,
  deferredPrompt,
  isIOS,
  handleInstallClick,
  handleLogout,
  session,
  isOnline,
}: SidebarProps) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  const userName = session?.user?.email?.split('@')[0] || 'Admin';
  const displayName = userName.charAt(0).toUpperCase() + userName.slice(1);
  const canInstall = !isStandalone && (Boolean(deferredPrompt) || isIOS);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setAccountOpen(false);
        setSidebarOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
        setAccountOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [setSidebarOpen]);

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setActiveMenu(null);
    setSidebarOpen(false);
  };

  return (
    <>
      <nav
        ref={navRef}
        aria-label="Navigasi utama"
        className="w-full glass-panel border-b border-slate-200/80 sticky top-0 z-[60] px-4 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between shadow-sm"
      >
        {/* Left: Brand & Main Nav */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            onClick={() => handleSelectTab('dashboard')}
            className="flex items-center gap-3 rounded-xl text-left focus-visible:outline-teal-600"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shadow-sm bg-slate-900 border border-slate-700/60 transition-transform hover:scale-105">
              <LogoRKAS className="w-9 h-9" />
            </div>
            <div className="hidden xl:block">
              <h1 className="text-base font-extrabold text-slate-900 leading-none">
                RKAS <span className="text-teal-600">Pintar</span>
              </h1>
              <p className="text-[10px] font-semibold text-slate-500 mt-0.5 uppercase tracking-wider">
                Keuangan Sekolah
              </p>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/70">
            {NAV_GROUPS.map((group) => {
              const isGroupActive = group.items.some((i) => i.id === activeTab);
              const isOpen = activeMenu === group.name;

              return (
                <div
                  key={group.name}
                  className="relative"
                  onMouseEnter={() => setActiveMenu(group.name)}
                  onMouseLeave={() => setActiveMenu(null)}
                >
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={isOpen}
                    onClick={() => setActiveMenu(isOpen ? null : group.name)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${
                      isGroupActive
                        ? 'bg-white text-teal-700 shadow-sm'
                        : 'text-slate-600 hover:text-teal-700 hover:bg-white/60'
                    }`}
                  >
                    {group.name}
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-slate-200/80 p-1.5 z-50"
                      >
                        {group.items.map((item) => {
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              role="menuitem"
                              type="button"
                              onClick={() => handleSelectTab(item.id)}
                              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-colors ${
                                isActive
                                  ? 'bg-teal-50 text-teal-700'
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                              }`}
                            >
                              <item.icon size={17} />
                              <span className="text-sm font-semibold">{item.label}</span>
                              {isActive && (
                                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-600" />
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => handleSelectTab('settings')}
              className={`px-3.5 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-colors ${
                activeTab === 'settings'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-600 hover:text-teal-700 hover:bg-white/60'
              }`}
            >
              <SettingsIcon size={15} />
              Pengaturan
            </button>
          </div>
        </div>

        {/* Right: Install PWA + User Section */}
        <div className="flex items-center gap-3">
          {canInstall && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200/70 text-xs font-bold transition-colors"
            >
              <Download size={14} />
              Install App
            </button>
          )}

          <div className="text-right hidden md:block">
            <p className="text-sm font-bold text-slate-900 leading-none">{displayName}</p>
            <div className="flex items-center justify-end gap-1.5 mt-1">
              <span
                className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`}
              />
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="Menu akun"
              aria-haspopup="menu"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((prev) => !prev)}
              className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-teal-700 border border-slate-200 shadow-sm hover:border-teal-300 transition-colors"
            >
              <User size={19} />
            </button>

            <AnimatePresence>
              {accountOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full right-0 mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-slate-200/80 p-1.5 z-50"
                >
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{displayName}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {session?.user?.email || 'Mode Lokal'}
                    </p>
                  </div>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      handleSelectTab('settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors font-semibold text-sm text-left"
                  >
                    <SettingsIcon size={16} />
                    Pengaturan Sekolah
                  </button>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors font-semibold text-sm text-left"
                  >
                    <LogOut size={16} />
                    Keluar Sesi
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            aria-label="Buka menu navigasi"
            className="lg:hidden p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[70] lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              aria-label="Menu mobile"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed inset-y-0 left-0 w-[280px] bg-white z-[80] lg:hidden p-5 flex flex-col shadow-2xl rounded-r-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center shadow-sm bg-slate-900 border border-slate-700/60">
                    <LogoRKAS className="w-8 h-8" />
                  </div>
                  <span className="font-extrabold text-slate-900">RKAS Pintar</span>
                </div>
                <button
                  type="button"
                  aria-label="Tutup menu"
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-5 pr-1 scrollbar-hide">
                {NAV_GROUPS.map((group) => (
                  <div key={group.name}>
                    <h3 className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      {group.name}
                    </h3>
                    <div className="space-y-1">
                      {group.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectTab(item.id)}
                          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-colors ${
                            activeTab === item.id
                              ? 'bg-teal-50 text-teal-700'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <item.icon size={18} />
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-4 border-t border-slate-100 flex flex-col gap-1.5">
                {canInstall && (
                  <button
                    type="button"
                    onClick={() => {
                      setSidebarOpen(false);
                      handleInstallClick();
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm text-teal-700 bg-teal-50 hover:bg-teal-100"
                  >
                    <Download size={18} /> Install Aplikasi
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSelectTab('settings')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm ${
                    activeTab === 'settings'
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <SettingsIcon size={18} /> Pengaturan
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm text-rose-600 hover:bg-rose-50"
                >
                  <LogOut size={18} /> Keluar Sesi
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 lg:hidden flex justify-around items-center h-16 px-2 z-[60] shadow-[0_-4px_12px_-6px_rgba(15,23,42,0.12)] pb-safe"
      >
        {MOBILE_BOTTOM_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive ? 'text-teal-700' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <item.icon size={20} />
              <span className="text-[11px] font-semibold">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center justify-center w-full h-full gap-1 text-slate-500 hover:text-slate-700"
        >
          <Menu size={20} />
          <span className="text-[11px] font-semibold">Lainnya</span>
        </button>
      </nav>
    </>
  );
};

export default Sidebar;
