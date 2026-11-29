import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Info,
  Plus,
  ShieldAlert,
  Sliders,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EVENT_META } from '../data/seedData';
import { formatINR, formatPct } from '../utils/formatters';

export default function DashboardTab({
  state,
  analytics,
  actions,
}) {
  const [scenarioKey, setScenarioKey] = useState('base');
  const [showAssumptionsEditor, setShowAssumptionsEditor] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskOwner, setNewTaskOwner] = useState('Riya Kapoor');
  const [newTaskDeadline, setNewTaskDeadline] = useState('Week 5');
  const [newTaskCampaign, setNewTaskCampaign] = useState('bet-1');

  const {
    kpis,
    funnelStages,
    conversionBottleneck,
    expectedWeek4Prospects,
    prospectPaceGap,
    campaignStats,
    scenarios,
  } = analytics;

  const stretchMax = EVENT_META.stretchTarget;
  const paidWidthPct = Math.min(100, (kpis.cashCollected / stretchMax) * 100);
  const unpaidWidthPct = Math.min(
    100 - paidWidthPct,
    (kpis.outstandingPayments / stretchMax) * 100
  );
  const baseMarkerPct = (EVENT_META.baseTarget / stretchMax) * 100;
  const downsideTarget = scenarios.downside.targetCash;
  const downsideMarkerPct = Math.min(100, (downsideTarget / stretchMax) * 100);

  const activeScenario = scenarios[scenarioKey] || scenarios.base;

  const channelChartData = campaignStats.map((c) => ({
    name: `B${c.number} ${c.shortName.split(' ')[0]}`,
    fullName: c.name,
    'Budget Allocated': c.budgetAllocated,
    'Budget Spent': c.budgetSpent,
    'Signed Value': c.signedValue,
    'Cash Collected': c.cashCollected,
  }));

  const kpiCards = [
    {
      label: 'Prospects',
      value: kpis.prospectsCount,
      sub: `Base target: ${state.assumptions.baseFunnelTargets.prospects} (Wk4 pace: ${expectedWeek4Prospects})`,
      tone: prospectPaceGap < 0 ? 'amber' : 'neutral',
    },
    {
      label: 'Conversations',
      value: kpis.conversationsCount,
      sub: `${funnelStages[0]?.actualRate ?? 0}% of prospects (target ${state.assumptions.prospectToConvTarget}%)`,
      tone: 'neutral',
    },
    {
      label: 'Proposals',
      value: kpis.proposalsCount,
      sub: `${funnelStages[1]?.actualRate ?? 0}% of conversations`,
      tone: 'neutral',
    },
    {
      label: 'Signed Partnerships',
      value: kpis.signedCount,
      sub: `${formatINR(kpis.signedContractValue, true)} total contract value`,
      tone: 'neutral',
    },
    {
      label: 'Cash Collected (₹)',
      value: formatINR(kpis.cashCollected),
      sub: `${((kpis.cashCollected / EVENT_META.baseTarget) * 100).toFixed(1)}% of ₹20L Base (${kpis.payingCount} paying)`,
      tone: 'teal',
    },
    {
      label: 'Outstanding Payments (₹)',
      value: formatINR(kpis.outstandingPayments),
      sub: `Signed but unpaid (${(100 - kpis.signedToPaidValueRate).toFixed(1)}% uncollected)`,
      tone: kpis.outstandingPayments > 0 ? 'amber' : 'teal',
    },
    {
      label: 'Average Deal Value (₹)',
      value: formatINR(kpis.avgSignedDealValue),
      sub: `Realized cash/payer: ${formatINR(kpis.avgRealizedCashDeal)}`,
      tone: 'neutral',
    },
    {
      label: 'Campaign Conversion (%)',
      value: formatPct(kpis.campaignConversionPct),
      sub: `Signed→Cash realization: ${formatPct(kpis.signedToPaidValueRate)}`,
      tone: kpis.signedToPaidValueRate < state.assumptions.baseRealizationPct ? 'amber' : 'teal',
    },
    {
      label: 'Cost per Qualified Sponsor (₹)',
      value: formatINR(kpis.costPerQualifiedSponsor),
      sub: `Cost per signed: ${formatINR(kpis.costPerSignedSponsor)}`,
      tone: 'neutral',
    },
    {
      label: 'Budget Utilization (%)',
      value: formatPct(kpis.budgetUtilizationPct),
      sub: `${formatINR(kpis.totalSpent, true)} spent / ${formatINR(kpis.totalAllocatedWithReserve, true)} cap`,
      tone: 'neutral',
    },
  ];

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    actions.addTask({
      title: newTaskTitle,
      owner: newTaskOwner,
      deadline: newTaskDeadline,
      campaignId: newTaskCampaign,
      priority: 'Medium',
      source: 'Manual',
    });
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-6">
      {/* 1. North-Star Cash Progress Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-teal-400">
                North-Star Metric
              </span>
              <span className="text-xs font-medium text-slate-500">
                Only paid cash received before opening counts · Signed ≠ Cash
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                {formatINR(kpis.cashCollected)}
              </span>
              <span className="text-sm font-semibold text-teal-700">
                ({formatINR(kpis.cashCollected, true)} verified cash)
              </span>
              {kpis.outstandingPayments > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  + {formatINR(kpis.outstandingPayments, true)} Signed (Unpaid — Excluded from Target)
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              <CalendarClock className="h-3.5 w-3.5 text-amber-600" />
              Cash Cutoff: <strong>{EVENT_META.paymentDeadlineLabel}</strong>
            </div>
            <div className="text-xs text-slate-500">
              Base Gap: <strong className="text-slate-900">{formatINR(kpis.baseGap, true)}</strong> ·
              Stretch Gap: <strong className="text-slate-900">{formatINR(kpis.stretchGap, true)}</strong>
            </div>
          </div>
        </div>

        {/* Dual-Milestone + Hatched Signed Unpaid Progress Bar */}
        <div className="mt-5">
          <div className="relative h-7 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            {/* Verified Cash Collected */}
            <div
              className="absolute inset-y-0 left-0 bg-teal-600 transition-all duration-500"
              style={{ width: `${paidWidthPct}%` }}
              title={`Verified Cash Collected: ${formatINR(kpis.cashCollected)}`}
            />
            {/* Hatched Signed Unpaid Contracts */}
            <div
              className="bg-hatched-amber absolute inset-y-0 border-l border-amber-500 transition-all duration-500"
              style={{ left: `${paidWidthPct}%`, width: `${unpaidWidthPct}%` }}
              title={`Signed (Unpaid): ${formatINR(kpis.outstandingPayments)}`}
            />
            {/* Downside Marker */}
            <div
              className="absolute inset-y-0 w-0.5 bg-slate-400/80"
              style={{ left: `${downsideMarkerPct}%` }}
              title={`Downside (70%): ${formatINR(downsideTarget, true)}`}
            />
            {/* Base Milestone Marker */}
            <div
              className="absolute inset-y-0 w-0.5 bg-slate-900"
              style={{ left: `${baseMarkerPct}%` }}
              title={`Base Target: ${formatINR(EVENT_META.baseTarget, true)}`}
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="h-2.5 w-2.5 rounded-sm bg-teal-600" />
                Verified Cash ({formatINR(kpis.cashCollected, true)})
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
                <span className="bg-hatched-amber h-2.5 w-2.5 rounded-sm border border-amber-500" />
                Signed Unpaid ({formatINR(kpis.outstandingPayments, true)})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-slate-600">
              <span>
                Downside (70%): <strong className="text-slate-800">{formatINR(downsideTarget, true)}</strong>
              </span>
              <span>
                Base Target: <strong className="text-slate-900">₹20.0L</strong>
              </span>
              <span>
                Stretch Target: <strong className="text-slate-900">₹32.4L</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Scenario Projection Toggle & Editable Assumptions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Scenario Forecast:</span>
            {['downside', 'base', 'stretch'].map((key) => {
              const sc = scenarios[key];
              const active = scenarioKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenarioKey(key)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <span className="text-slate-500">Model Target:</span>{' '}
              <strong className="text-slate-900">{formatINR(activeScenario.targetCash, true)}</strong>
            </div>
            <div>
              <span className="text-slate-500">Live Pipeline Projection:</span>{' '}
              <strong className="text-teal-700">
                {formatINR(activeScenario.projectedTotalCash, true)}
              </strong>
            </div>
            <button
              type="button"
              onClick={() => setShowAssumptionsEditor((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Sliders className="h-3 w-3" />
              {showAssumptionsEditor ? 'Hide Assumptions' : 'Edit Assumptions'}
            </button>
          </div>
        </div>

        {showAssumptionsEditor && (
          <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs sm:grid-cols-4">
            <label className="block">
              <span className="font-semibold text-slate-600">Downside Realization (%)</span>
              <input
                type="number"
                min={30}
                max={100}
                value={state.assumptions.downsideRealizationPct}
                onChange={(e) =>
                  actions.updateAssumptions({ downsideRealizationPct: Number(e.target.value) || 70 })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-900"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-slate-600">Base Realization (%)</span>
              <input
                type="number"
                min={30}
                max={100}
                step="0.1"
                value={state.assumptions.baseRealizationPct}
                onChange={(e) =>
                  actions.updateAssumptions({ baseRealizationPct: Number(e.target.value) || 83.3 })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-900"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-slate-600">Prospect→Conv Target (%)</span>
              <input
                type="number"
                min={10}
                max={100}
                value={state.assumptions.prospectToConvTarget}
                onChange={(e) =>
                  actions.updateAssumptions({ prospectToConvTarget: Number(e.target.value) || 50 })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-900"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-slate-600">Overlap Haircut (%)</span>
              <input
                type="number"
                min={0}
                max={50}
                value={state.assumptions.overlapHaircutPct}
                onChange={(e) =>
                  actions.updateAssumptions({ overlapHaircutPct: Number(e.target.value) || 15 })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-900"
              />
            </label>
          </div>
        )}
      </section>

      {/* 2. Exact 10-KPI Grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600">
            Live Operational KPIs (10 Core Metrics)
          </h2>
          <span className="text-xs text-slate-500">Auto-recalculated from single source of truth</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {kpiCards.map((kpi) => {
            const toneStyles =
              kpi.tone === 'teal'
                ? 'border-teal-200 bg-teal-50/40'
                : kpi.tone === 'amber'
                ? 'border-amber-200 bg-amber-50/40'
                : 'border-slate-200 bg-white';
            const valueColor =
              kpi.tone === 'teal'
                ? 'text-teal-800'
                : kpi.tone === 'amber'
                ? 'text-amber-800'
                : 'text-slate-900';

            return (
              <div
                key={kpi.label}
                className={`rounded-xl border p-3.5 shadow-sm transition hover:border-slate-300 ${toneStyles}`}
              >
                <div className="text-[11px] font-semibold text-slate-500">{kpi.label}</div>
                <div className={`mt-1 text-xl font-extrabold tracking-tight ${valueColor}`}>
                  {kpi.value}
                </div>
                <div className="mt-1 text-[11px] leading-snug text-slate-500">{kpi.sub}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Charts & Funnel Diagnostics */}
      <section className="grid gap-6 xl:grid-cols-2">
        {/* Stage-to-Stage Conversion Funnel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Stage-to-Stage Conversion vs. 2026 Plan
              </h3>
              <p className="text-xs text-slate-500">
                Highlights the funnel stage with the largest negative gap vs. planning assumptions.
              </p>
            </div>
            {conversionBottleneck && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
                <AlertCircle className="h-3.5 w-3.5" />
                Bottleneck: {conversionBottleneck.stage} ({conversionBottleneck.gapPct >= 0 ? `+${conversionBottleneck.gapPct}%` : `${conversionBottleneck.gapPct}%`})
              </span>
            )}
          </div>

          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelStages} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="targetRate" name="2026 Plan Target (%)" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actualRate" name="Live Conversion (%)" radius={[4, 4, 0, 0]}>
                  {funnelStages.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={
                        entry.key === conversionBottleneck?.key && entry.gapPct < 0
                          ? '#e11d48'
                          : entry.gapPct >= 0
                          ? '#0d9488'
                          : '#f59e0b'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <div>
              <strong>Top-of-Funnel Volume Pace:</strong> {kpis.prospectsCount} prospects logged vs.{' '}
              <strong>{expectedWeek4Prospects}</strong> expected at Week {EVENT_META.currentWeek} pace (
              <span className={prospectPaceGap < 0 ? 'font-semibold text-rose-700' : 'font-semibold text-teal-700'}>
                {prospectPaceGap >= 0 ? `+${prospectPaceGap}` : prospectPaceGap} prospects
              </span>
              ). 2025 evidence showed 96% close rate on warm/inbound opps — lead volume is the primary lever.
            </div>
          </div>
        </div>

        {/* Channel Yield & Spend Efficiency */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Channel Yield &amp; Spend Efficiency (₹)
              </h3>
              <p className="text-xs text-slate-500">
                Comparing Budget Allocated, Budget Spent, Signed Value, and Verified Cash Collected across Bets 1–5.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800">
              <ArrowUpRight className="h-3.5 w-3.5" />
              Blended ROAS: {kpis.totalSpent > 0 ? (kpis.cashCollected / kpis.totalSpent).toFixed(1) : '0.0'}×
            </span>
          </div>

          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelChartData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis
                  tickFormatter={(v) => (v >= 100000 ? `${(v / 100000).toFixed(1)}L` : `${v / 1000}K`)}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <Tooltip
                  formatter={(value) => formatINR(value)}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Budget Allocated" fill="#94a3b8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Budget Spent" fill="#475569" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Signed Value" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Cash Collected" fill="#0d9488" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
            <span>
              <strong>Bet 5 (Flagship):</strong> 32% of budget ({formatINR(campaignStats.find((c) => c.id === 'bet-5')?.budgetAllocated || 0, true)}), ₹0 cash collected.
            </span>
            <span className="font-semibold text-slate-800">
              Reserve Pool: {formatINR(kpis.budgetReserve)}
            </span>
          </div>
        </div>
      </section>

      {/* 4. Execution Tasks & Audit Log */}
      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-teal-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Execution Task Tracker (Synced with AI Analyst)
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Click status pill to cycle Open → In Progress → Done
            </span>
          </div>

          <form onSubmit={handleAddTask} className="mt-3 grid gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add action task (e.g., Follow up with CRED Club UTR)..."
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none sm:col-span-5"
            />
            <input
              type="text"
              value={newTaskOwner}
              onChange={(e) => setNewTaskOwner(e.target.value)}
              placeholder="Owner"
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 sm:col-span-2"
            />
            <input
              type="text"
              value={newTaskDeadline}
              onChange={(e) => setNewTaskDeadline(e.target.value)}
              placeholder="Deadline"
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 sm:col-span-2"
            />
            <select
              value={newTaskCampaign}
              onChange={(e) => setNewTaskCampaign(e.target.value)}
              className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-800 sm:col-span-2"
            >
              {state.campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  Bet {c.number}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 sm:col-span-1"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>

          <div className="mt-3 divide-y divide-slate-100">
            {state.tasks.map((task) => {
              const statusStyle =
                task.status === 'Done'
                  ? 'border-teal-200 bg-teal-50 text-teal-800'
                  : task.status === 'In Progress'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700';

              return (
                <div
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-semibold ${
                          task.status === 'Done' ? 'text-slate-400 line-through' : 'text-slate-800'
                        }`}
                      >
                        {task.title}
                      </span>
                      {task.source === 'AI Analyst' && (
                        <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                          AI Confirmed
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      Owner: <strong>{task.owner}</strong> · Deadline: <strong>{task.deadline}</strong> ·{' '}
                      {task.campaignId.toUpperCase()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => actions.cycleTaskStatus(task.id)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${statusStyle}`}
                    >
                      {task.status === 'Done' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {task.status}
                    </button>
                    <button
                      type="button"
                      onClick={() => actions.deleteTask(task.id)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Audit Log */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-slate-600" />
            <h3 className="text-sm font-bold text-slate-900">Change Audit Log</h3>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Immutable record of confirmed AI actions, payments, signals &amp; budget shifts.
          </p>
          <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {(state.auditLog || []).map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">{entry.action}</span>
                  <span className="text-[10px] font-medium text-slate-400">{entry.timestamp}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-600">{entry.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
