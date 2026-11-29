import {
  BarChart3,
  Bot,
  History,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { EVENT_META } from '../data/seedData';
import { formatINR } from '../utils/formatters';

const TABS = [
  { id: 'dashboard', label: 'Growth Dashboard', icon: BarChart3 },
  { id: 'campaigns', label: 'Campaigns & Bets', icon: SlidersHorizontal },
  { id: 'pipeline', label: 'Sponsor Pipeline', icon: Users },
];

export default function TopBar({
  activeTab,
  setActiveTab,
  onOpenBenchmark,
  onResetData,
  cashCollected,
  onToggleMobileAnalyst,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Layers className="h-4.5 w-4.5 text-teal-400" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                CampusX Growth Center
              </h1>
              <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-flex">
                Bengaluru · Week {EVENT_META.currentWeek} of {EVENT_META.totalWeeks}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Verified Cash:{' '}
              <span className="font-semibold text-teal-700">{formatINR(cashCollected, true)}</span>{' '}
              <span className="text-slate-400">/ {formatINR(EVENT_META.baseTarget, true)} Base</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenBenchmark}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <History className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">2025 Benchmark</span>
            <span className="sm:hidden">2025</span>
          </button>

          <button
            type="button"
            onClick={onResetData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            title="Restore Week-4 demo snapshot"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Demo Data</span>
          </button>

          <button
            type="button"
            onClick={onToggleMobileAnalyst}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 lg:hidden"
          >
            <Bot className="h-3.5 w-3.5 text-teal-400" />
            AI Analyst
          </button>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1600px] items-center justify-between border-t border-slate-100 px-5 sm:px-8">
        <nav className="flex gap-6 overflow-x-auto" aria-label="Workspace Tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 py-3 text-xs font-semibold transition sm:text-sm ${
                  isActive
                    ? 'border-teal-600 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <span className="hidden text-xs text-slate-400 md:inline">
          Cutoff: {EVENT_META.paymentDeadlineLabel}
        </span>
      </div>
    </header>
  );
}
