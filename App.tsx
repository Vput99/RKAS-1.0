import { useState, useEffect, lazy, Suspense } from 'react';
import { supabase } from './lib/supabase';
import { checkDatabaseConnection, clearLocalData } from './lib/db';
import {
  useBudgets,
  useAddBudget,
  useUpdateBudget,
  useDeleteBudget,
  useSchoolProfile,
} from './hooks/useRKASQueries';

import Sidebar, { AppTab } from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import AppContent from './components/layout/AppContent';
import LoadingScreen from './components/layout/LoadingScreen';
import InstallPrompt from './components/layout/InstallPrompt';
import ErrorBoundary from './components/layout/ErrorBoundary';
import Auth from './components/Auth';

const ChatAssistant = lazy(() => import('./components/ChatAssistant'));
const SystemMonitor = lazy(() => import('./components/SystemMonitor'));

const VALID_TABS: readonly AppTab[] = [
  'dashboard',
  'income',
  'planning',
  'spj',
  'reports',
  'rapor',
  'settings',
  'withdrawal',
  'evidence',
  'inventory',
  'bku',
  'letters',
];

interface AppSession {
  user?: {
    email?: string;
  };
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

function getInitialTab(): AppTab {
  const savedTab = localStorage.getItem('rkas_active_tab');
  return savedTab && VALID_TABS.includes(savedTab as AppTab)
    ? (savedTab as AppTab)
    : 'dashboard';
}

function App() {
  const [session, setSession] = useState<AppSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSPrompt, setShowIOSPrompt] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('rkas_sidebar_collapsed') === 'true';
  });
  const [isOnline, setIsOnline] = useState(false);

  const { data: budgets = [], isLoading: budgetsLoading } = useBudgets();
  const { data: schoolProfile = null, isLoading: profileLoading } = useSchoolProfile();

  const addBudgetMutation = useAddBudget();
  const updateBudgetMutation = useUpdateBudget();
  const deleteBudgetMutation = useDeleteBudget();

  useEffect(() => {
    localStorage.setItem('rkas_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('rkas_sidebar_collapsed', String(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    const standaloneMedia = window.matchMedia('(display-mode: standalone)').matches;
    const standaloneNav = Boolean(
      (window.navigator as Navigator & { standalone?: boolean }).standalone
    );
    setIsStandalone(standaloneMedia || standaloneNav);

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setSession({ user: { email: 'guest@local' } });
      setAuthChecked(true);
      return;
    }

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setAuthChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;
    checkDatabaseConnection().then((status) => {
      if (active) setIsOnline(status);
    });
    return () => {
      active = false;
    };
  }, [session]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSPrompt(true);
    } else if (deferredPrompt) {
      await deferredPrompt.prompt();
      setDeferredPrompt(null);
    }
  };

  const handleLogout = async () => {
    clearLocalData();
    if (supabase) await supabase.auth.signOut();
    window.location.reload();
  };

  if (!authChecked) return <LoadingScreen />;
  if (!session) return <Auth onLoginSuccess={() => setSession({ user: { email: 'guest' } })} />;

  return (
    <div className="flex h-[100dvh] bg-slate-50 overflow-hidden font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSidebarOpen={isSidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isCollapsed={isCollapsed}
        setCollapsed={setCollapsed}
        isStandalone={isStandalone}
        deferredPrompt={deferredPrompt}
        isIOS={isIOS}
        handleInstallClick={handleInstallClick}
        handleLogout={handleLogout}
        schoolName={schoolProfile?.name}
        fiscalYear={schoolProfile?.fiscalYear}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Topbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setSidebarOpen={setSidebarOpen}
          isCollapsed={isCollapsed}
          setCollapsed={setCollapsed}
          isStandalone={isStandalone}
          deferredPrompt={deferredPrompt}
          isIOS={isIOS}
          handleInstallClick={handleInstallClick}
          handleLogout={handleLogout}
          session={session}
          isOnline={isOnline}
          fiscalYear={schoolProfile?.fiscalYear}
        />

        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-8">
          <ErrorBoundary resetKey={activeTab}>
            <AppContent
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              data={budgets}
              schoolProfile={schoolProfile}
              loading={budgetsLoading || profileLoading}
              onAdd={async (item) => {
                await addBudgetMutation.mutateAsync(item);
              }}
              onUpdate={async (id, updates) => {
                await updateBudgetMutation.mutateAsync({ id, updates });
              }}
              onDelete={async (id) => {
                await deleteBudgetMutation.mutateAsync(id);
              }}
              onProfileUpdate={() => {}}
            />
          </ErrorBoundary>
        </main>
      </div>

      <Suspense fallback={null}>
        <ChatAssistant budgets={budgets} />
      </Suspense>

      <InstallPrompt showIOSPrompt={showIOSPrompt} setShowIOSPrompt={setShowIOSPrompt} />

      <Suspense fallback={null}>
        <SystemMonitor />
      </Suspense>
    </div>
  );
}

export default App;
