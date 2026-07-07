import React, { useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { ToastProvider } from './contexts/ToastContext';
import { DashboardProvider, useDashboard } from './contexts/DashboardContext';
import { Header } from './components/layout/Header';
import { QuickAccess } from './components/quick-access/QuickAccess';
import { Sidebar } from './components/sidebar/Sidebar';
import { ContentArea } from './components/layout/ContentArea';
import { Footer } from './components/layout/Footer';
import { LinkDialog } from './components/dialogs/LinkDialog';
import { GroupDialog } from './components/dialogs/GroupDialog';
import { CommandPalette } from './components/ui/CommandPalette';

const DashboardApp: React.FC = () => {
  const {
    isCommandPaletteOpen,
    openCommandPalette,
    closeCommandPalette,
    openAddLink,
    openAddGroup,
  } = useDashboard();

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Toggle Command Palette: Cmd/Ctrl + K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isCommandPaletteOpen) {
          closeCommandPalette();
        } else {
          openCommandPalette();
        }
      }

      // 2. Add New Link: Cmd/Ctrl + N
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openAddLink();
      }

      // 3. Add New Category: Cmd/Ctrl + Shift + G
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        openAddGroup();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, openCommandPalette, closeCommandPalette, openAddLink, openAddGroup]);

  return (
    <div className="min-h-screen bg-bg-app text-text-theme-primary relative flex flex-col items-center justify-start p-4 sm:p-6 md:p-8 overflow-x-hidden selection:bg-accent-theme/20 selection:text-accent-theme">
      {/* Noise overlay */}
      <div className="noise-bg" />

      {/* Luxury gold gradient ambient background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] lg:max-w-[1600px] xl:max-w-[1800px] h-[550px] bg-gradient-radial from-[#FFD21F]/4 to-transparent rounded-full blur-3xl pointer-events-none z-0 select-none opacity-80" />

      {/* Main Container */}
      <div className="w-full max-w-6xl lg:max-w-[1440px] xl:max-w-[1600px] 2xl:max-w-[1760px] z-10 flex flex-col gap-6">
        {/* Header */}
        <Header />

        {/* Quick Access favorites row */}
        <QuickAccess />

        {/* Main Section */}
        <main className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start mt-2">
          {/* Left Sidebar: Categories */}
          <section className="w-full">
            <Sidebar />
          </section>

          {/* Right Content Area: Tool links list */}
          <section className="w-full min-w-0">
            <ContentArea />
          </section>
        </main>

        {/* Footer */}
        <Footer />
      </div>

      {/* Modals & Overlays */}
      <LinkDialog />
      <GroupDialog />
      <CommandPalette />
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <DashboardProvider>
        <DashboardApp />
      </DashboardProvider>
      <Analytics />
    </ToastProvider>
  );
}
