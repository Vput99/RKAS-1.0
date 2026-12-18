import { useState, useRef, useEffect } from 'react';
import {
  Menu,
  User,
  Settings as SettingsIcon,
  LogOut,
  Download,
  ChevronRight,
  PanelLeft,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppTab, TAB_META } from './Sidebar';

interface TopbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  setSidebarOpen: (open: boolean) => void;
  isCollapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  isStandalone: boolean;
  deferredPrompt: Event | null;
  isIOS: boolean;
  handleInstallClick: () => void;
  handleLogout: () => void;
  session: { user?: { email?: string } } | null;
  isOnline: boolean;
  fiscalYear?: string;
}

const Topbar = ({
  activeTab,
  setActiveTab,
  setSidebarOpen,
  isCollapsed,
  setCollapsed,
  isStandalone,
  deferredPrompt,
  isIOS,
  handleInstallClick,
  handleLogout,
  session,
  isOnline,
  fiscalYear,
}: TopbarProps) => {
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const userName = session?.user?.email?.split('@')[0] || 'Admin';
  const displayName = userName.charAt(0).toUpperCase() + userName.slice(1);
  const canInstall = !isStandalone && (Boolean(deferredPrompt) || isIOS);
  const meta = TAB_META[activeTab];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  return (
    <header className="h-14 shrink-0 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 px-4 lg:px-6 flex items-center justify-between gap-4 z-40">
      {/* Left: Toggle + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          aria-label="Buka menu navigasi"
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <Menu size={20} />
        </button>

        <button
          type="button"
          aria-label={isCollapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
          onClick={() => setCollapsed(!isCollapsed)}
          className="hidden lg:inline-flex p-1.5 -ml-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          <PanelLeft size={18} />
        </button>

        <div className="hidden lg:block h-4 w-px bg-slate-200" />

        <div className="flex items-center gap-1.5 text-sm min-w-0">
          <span className="text-slate-500 font-medium hidden sm:inline">{meta.group}</span>
          <ChevronRight size={14} className="text-slate-400 hidden sm:inline shrink-0" />
          <h1 className="font-semibold text-slate-900 truncate">{meta.label}</h1>
        </div>
      </div>

      {/* Right: Fiscal Year, Status, PWA Install, Account */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {fiscalYear && (
          <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200/70">
            TA {fiscalYear}
          </span>
        )}

        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-600"
          title={isOnline ? 'Terhubung ke Supabase' : 'Mode penyimpanan lokal'}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`}
          />
          <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        {canInstall && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-xs font-semibold transition-colors"
          >
            <Download size={14} />
            Install
          </button>
        )}

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-label="Menu akun"
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((prev) => !prev)}
            className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
          >
            <div className="w-7 h-7 rounded-md bg-teal-50 text-teal-700 flex items-center justify-center">
              <User size={15} />
            </div>
            <span className="hidden md:inline text-xs font-semibold text-slate-700 max-w-[120px] truncate">
              {displayName}
            </span>
          </button>

          <AnimatePresence>
            {accountOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 mt-1.5 w-52 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 z-50"
              >
                <div className="px-2.5 py-2 border-b border-slate-100 mb-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">{displayName}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {session?.user?.email || 'Mode Lokal'}
                  </p>
                </div>
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    setActiveTab('settings');
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-slate-100 text-xs font-medium text-left transition-colors"
                >
                  <SettingsIcon size={15} />
                  Pengaturan Sekolah
                </button>
                <button
                  role="menuitem"
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-medium text-left transition-colors"
                >
                  <LogOut size={15} />
                  Keluar Sesi
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
