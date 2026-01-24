import React from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { Login } from './components/auth/Login';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { CalendarGrid } from './components/calendar/CalendarGrid';
import { EventList } from './components/calendar/EventList';
import { WeekView } from './components/calendar/WeekView';
import { DayView } from './components/calendar/DayView';
import { StatsRow } from './components/calendar/StatsRow';
import { EventPanel } from './components/calendar/EventPanel';
import { ContactModal, LocationModal, NotificationModal, WorkflowTemplateModal, EnvironmentModal } from './components/modals';

const AppContent: React.FC = () => {
  const { currentUser, rightPanelOpen, selectedView } = useApp();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Background Effects */}
      <div className="bg-effects" />

      <div className="flex min-h-screen relative z-10">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 ml-[280px] flex flex-col">
          {/* Header */}
          <Header />

          {/* Calendar Container */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Stats Row */}
            <div className="mb-6">
              <StatsRow />
            </div>

            {/* View Content */}
            {selectedView === 'month' && <CalendarGrid />}
            {selectedView === 'week' && <WeekView />}
            {selectedView === 'day' && <DayView />}
            {selectedView === 'list' && <EventList />}
          </div>
        </main>
      </div>

      {/* Right Panel Overlay */}
      {rightPanelOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20"
          onClick={() => {}}
        />
      )}

      {/* Event Panel */}
      {rightPanelOpen && <EventPanel />}

      {/* Modals */}
      <ContactModal />
      <LocationModal />
      <NotificationModal />
      <WorkflowTemplateModal />
      <EnvironmentModal />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
