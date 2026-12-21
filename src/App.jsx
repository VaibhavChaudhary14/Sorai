import { Component, useState } from 'react';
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
import PasswordResetModal from './components/common/PasswordResetModal';
import PrivacyModal from './components/common/PrivacyModal';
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
    if (activeModal === 'privacy') return <PrivacyModal />;
    if (activeModal === 'passwordReset') return <PasswordResetModal />;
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
            </>
          )}
          {renderModal()}
        </div>

        {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}

        <Toast message={toastMsg} />
      </div>
    </>
  );
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 t-bg">
          <div className="neo-card rounded-3xl t-surface p-6 max-w-sm text-center space-y-3">
            <div className="text-3xl">🐾</div>
            <h1 className="font-serif font-bold text-xl">Something bumped into a snag</h1>
            <p className="text-xs font-bold t-muted">Your data is safe. Reload to get back to your Sorai world.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-full t-a2 neo-btn-sm font-display font-bold text-xs"
            >
              Reload Sorai
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const isWeb = !Capacitor.isNativePlatform();
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppProvider>
          <AppShell />
          {isWeb && <Analytics />}
          {isWeb && <SpeedInsights />}
        </AppProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
