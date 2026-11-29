import { useState } from 'react';
import AnalystPanel from './components/AnalystPanel';
import BenchmarkModal from './components/BenchmarkModal';
import CampaignsTab from './components/CampaignsTab';
import DashboardTab from './components/DashboardTab';
import PipelineTab from './components/PipelineTab';
import TopBar from './components/TopBar';
import { useGrowthState } from './hooks/useGrowthState';

export default function App() {
  const { state, analytics, actions } = useGrowthState();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showBenchmark, setShowBenchmark] = useState(false);
  const [mobileAnalystOpen, setMobileAnalystOpen] = useState(false);

  const openTaskCount = state.tasks.filter((t) => t.status !== 'Done').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBenchmark={() => setShowBenchmark(true)}
        onResetData={actions.resetDemoData}
        cashCollected={analytics.kpis.cashCollected}
        onToggleMobileAnalyst={() => setMobileAnalystOpen((v) => !v)}
        openTaskCount={openTaskCount}
      />

      <div className="mx-auto flex max-w-[1680px] flex-col lg:flex-row">
        {/* Left/Main Workspace (70% on desktop) */}
        <main className="w-full px-4 py-6 sm:px-6 lg:w-[70%]">
          {activeTab === 'dashboard' && (
            <DashboardTab state={state} analytics={analytics} actions={actions} />
          )}
          {activeTab === 'campaigns' && (
            <CampaignsTab state={state} analytics={analytics} actions={actions} />
          )}
          {activeTab === 'pipeline' && (
            <PipelineTab state={state} analytics={analytics} actions={actions} />
          )}
        </main>

        {/* Right Docked Panel (30% on desktop, collapsible drawer on mobile) */}
        <div className="lg:w-[30%]">
          <AnalystPanel
            state={state}
            onExecuteAction={actions.executeConfirmedAction}
            isOpenMobile={mobileAnalystOpen}
            onCloseMobile={() => setMobileAnalystOpen(false)}
          />
        </div>
      </div>

      <BenchmarkModal
        isOpen={showBenchmark}
        onClose={() => setShowBenchmark(false)}
        assumptions={state.assumptions}
      />
    </div>
  );
}
