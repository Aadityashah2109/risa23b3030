import {
  BarChart3,
  Bot,
  CalendarClock,
  History,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { EVENT_META } from '../data/seedData';
import { formatINR } from '../utils/formatters';

const TABS = [
  { id: 'dashboard', label: '1. Growth Center Dashboard', icon: BarChart3 },
  { id: 'campaigns', label: '2. Campaign & Bet Controls', icon: SlidersHorizontal },
  { id: 'pipeline', label: '3. Sponsor Deal Pipeline', icon: Users },
];

export default function TopBar({
  activeTab,
  setActiveTab,
  onOpenBenchmark,
  onResetData,
  cashCollected,
  onToggleMobileAnalyst,
  openTaskCount,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Layers className="h-5 w-5 text-teal-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                CampusX Growth Center
              </h1>
              <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                Week {EVENT_META.currentWeek} / {EVENT_META.totalWeeks}
              </span>
              <span className="hidden items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 md:inline-flex">
                <CalendarClock className="h-3 w-3" />
                {EVENT_META.paymentDeadlineLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Bengaluru · 10,000 Attendees · Cash Collected:{' '}
              <span className="font-semibold text-teal-700">{formatINR(cashCollected, true)}</span> /{' '}
              {formatINR(EVENT_META.baseTarget, true)} Base
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenBenchmark}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          >
            <History className="h-3.5 w-3.5 text-slate-600" />
            2025 Historical Benchmark
          </button>

          <button
            type="button"
            onClick={onResetData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            title="Restore Week-4 seed state in localStorage"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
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

      <div className="mx-auto flex max-w-[1680px] items-center justify-between border-t border-slate-100 px-4 sm:px-6">
        <nav className="flex gap-1 overflow-x-auto" aria-label="Workspace Tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  isActive
                    ? 'border-teal-600 text-teal-700'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 text-xs text-slate-500 sm:flex">
          <span>
            Open Tasks:{' '}
            <strong className="font-semibold text-slate-800">{openTaskCount}</strong>
          </span>
          <span className="text-slate-300">|</span>
          <span>Budget Cap: ₹1.40L</span>
        </div>
      </div>
    </header>
  );
}
