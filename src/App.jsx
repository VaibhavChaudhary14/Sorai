import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import DesktopDoodles from './components/common/DesktopDoodles';
import TopBar from './components/common/TopBar';
import BottomNav from './components/common/BottomNav';
import SplashScreen from './components/common/SplashScreen';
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
  const { state, activeModal, toastMsg } = useApp();
  // Always shows the animated Sorai splash screen on every app load
  const [showSplash, setShowSplash] = useState(true);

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

              <main id="main-content" className="flex-1 overflow-y-auto px-4 pt-3.5 pb-24 no-scrollbar">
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

              <BottomNav />

              {renderModal()}
            </>
          )}
        </div>

        {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}

        <Toast message={toastMsg} />
      </div>
    </>
  );
}

export default function App() {
  const isWeb = !Capacitor.isNativePlatform();
  return (
    <ThemeProvider>
      <AppProvider>
        <AppShell />
        {isWeb && <Analytics />}
        {isWeb && <SpeedInsights />}
      </AppProvider>
    </ThemeProvider>
  );
}
