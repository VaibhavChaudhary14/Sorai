import DesktopDoodles from './components/common/DesktopDoodles';
import TopBar from './components/common/TopBar';
import BottomNav from './components/common/BottomNav';
import Toast from './components/common/Toast';
import ThemesModal from './components/common/ThemesModal';
import CheckinModal from './components/common/CheckinModal';
import FieldsModal from './components/common/FieldsModal';
import QuickAddModal from './components/common/QuickAddModal';
import ActionModal from './components/common/ActionModal';
import PetHouseDrawer from './components/pet/PetHouseDrawer';
import MediaPickerModal from './components/media/MediaPickerModal';
import Onboarding from './pages/Onboarding';
import TodayPage from './pages/TodayPage';
import BriefsPage from './pages/BriefsPage';
import DoPage from './pages/DoPage';
import MoneyPage from './pages/MoneyPage';
import PlanPage from './pages/PlanPage';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider, useApp } from './context/AppContext';

function AppShell() {
  const { state, activeModal, openQuickAdd, toastMsg } = useApp();

  const renderModal = () => {
    if (activeModal === 'themes') return <ThemesModal />;
    if (activeModal === 'pethouse') return <PetHouseDrawer />;
    if (activeModal === 'checkin') return <CheckinModal />;
    if (activeModal === 'fields') return <FieldsModal />;
    if (activeModal === 'vision') return <MediaPickerModal />;
    if (activeModal === 'quickadd') return <QuickAddModal />;
    if (activeModal === 'action') return <ActionModal />;
    return null;
  };

  return (
    <>
      <DesktopDoodles />

      <div
        id="app-shell"
        className="app-shell relative z-10 w-full sm:max-w-[430px] h-screen sm:h-[860px] sm:max-h-[94vh] t-bg sm:rounded-[34px] sm:border-[3px] t-border flex flex-col overflow-hidden"
      >
        <div id="app-root" className="flex-1 flex flex-col overflow-hidden relative">
          {!state || !state.onboarded ? (
            <Onboarding />
          ) : (
            <>
              <TopBar />

              <main id="main-content" className="flex-1 overflow-y-auto px-4 pt-3.5 pb-28 no-scrollbar">
                {state.activeTab === 'today' ? (
                  <TodayPage />
                ) : state.activeTab === 'briefs' ? (
                  <BriefsPage />
                ) : state.activeTab === 'do' ? (
                  <DoPage />
                ) : state.activeTab === 'money' ? (
                  <MoneyPage />
                ) : (
                  <PlanPage />
                )}
              </main>

              {/* Floating Quick-Add FAB */}
              <button
                type="button"
                onClick={() => openQuickAdd()}
                aria-label="Quick Add"
                className="absolute bottom-[76px] right-4 z-30 w-12 h-12 rounded-2xl t-a1 border-[2.5px] t-border shadow-[3.5px_3.5px_0px_var(--shadow)] active:translate-x-[2px] active:translate-y-[2px] flex items-center justify-center"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>

              <BottomNav />

              {renderModal()}
            </>
          )}
        </div>

        <Toast message={toastMsg} />
      </div>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ThemeProvider>
  );
}
