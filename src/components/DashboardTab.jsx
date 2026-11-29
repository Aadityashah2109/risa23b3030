import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Plus,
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

export default function DashboardTab({ state, analytics, actions }) {
  const [scenarioKey, setScenarioKey] = useState('base');
  const [showAssumptionsEditor, setShowAssumptionsEditor] = useState(false);
  const [bottomView, setBottomView] = useState('tasks');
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
    name: `Bet ${c.number}`,
    Allocated: c.budgetAllocated,
    Spent: c.budgetSpent,
    Signed: c.signedValue,
    Cash: c.cashCollected,
  }));

  const kpiCards = [
    {
      label: 'Prospects',
      value: kpis.prospectsCount,
      sub: `Wk4 pace: ${expectedWeek4Prospects} (${prospectPaceGap})`,
      accent: 'slate',
    },
    {
      label: 'Conversations',
      value: kpis.conversationsCount,
      sub: `${funnelStages[0]?.actualRate ?? 0}% of prospects`,
      accent: 'slate',
    },
    {
      label: 'Proposals',
      value: kpis.proposalsCount,
      sub: `${funnelStages[1]?.actualRate ?? 0}% of conversations`,
      accent: 'slate',
    },
    {
      label: 'Signed Deals',
      value: kpis.signedCount,
      sub: `${formatINR(kpis.signedContractValue, true)} signed value`,
      accent: 'slate',
    },
    {
      label: 'Cash Collected',
      value: formatINR(kpis.cashCollected),
      sub: `${((kpis.cashCollected / EVENT_META.baseTarget) * 100).toFixed(1)}% of ₹20L Base`,
      accent: 'teal',
    },
    {
      label: 'Outstanding Cash',
      value: formatINR(kpis.outstandingPayments),
      sub: 'Signed, awaiting payment',
      accent: kpis.outstandingPayments > 0 ? 'amber' : 'teal',
    },
    {
      label: 'Avg Deal Value',
      value: formatINR(kpis.avgSignedDealValue),
      sub: `Realized: ${formatINR(kpis.avgRealizedCashDeal)}`,
      accent: 'slate',
    },
    {
      label: 'Campaign Conv.',
      value: formatPct(kpis.campaignConversionPct),
      sub: `Cash real.: ${formatPct(kpis.signedToPaidValueRate)}`,
      accent: 'slate',
    },
    {
      label: 'Cost / Qualified',
      value: formatINR(kpis.costPerQualifiedSponsor),
      sub: `Cost/signed: ${formatINR(kpis.costPerSignedSponsor)}`,
      accent: 'slate',
    },
    {
      label: 'Budget Used',
      value: formatPct(kpis.budgetUtilizationPct),
      sub: `${formatINR(kpis.totalSpent, true)} / ${formatINR(kpis.totalAllocatedWithReserve, true)}`,
      accent: 'slate',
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

  const openTaskCount = state.tasks.filter((t) => t.status !== 'Done').length;

  return (
    <div className="space-y-8">
      {/* 1. Calm North-Star Progress Hero */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              North-Star · Cash Received Before Opening
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {formatINR(kpis.cashCollected)}
              </span>
              <span className="text-sm font-medium text-slate-500">
                of <strong className="text-slate-800">₹20.0L</strong> Base ·{' '}
                <strong className="text-slate-800">₹32.4L</strong> Stretch
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xs font-medium text-slate-500">Signed (Unpaid)</div>
            <div className="mt-0.5 text-lg font-bold text-amber-700">
              {formatINR(kpis.outstandingPayments)}
            </div>
            <div className="text-[11px] text-slate-400">Excluded from target progress</div>
          </div>
        </div>

        {/* Clean Progress Bar */}
        <div className="mt-6">
          <div className="relative h-5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="absolute inset-y-0 left-0 rounded-l-full bg-teal-600 transition-all duration-500"
              style={{ width: `${paidWidthPct}%` }}
            />
            <div
              className="bg-hatched-amber absolute inset-y-0 border-l border-amber-500 transition-all duration-500"
              style={{ left: `${paidWidthPct}%`, width: `${unpaidWidthPct}%` }}
            />
            <div
              className="absolute inset-y-0 w-0.5 bg-slate-400"
              style={{ left: `${downsideMarkerPct}%` }}
              title={`Downside (70%): ${formatINR(downsideTarget, true)}`}
            />
            <div
              className="absolute inset-y-0 w-0.5 bg-slate-900"
              style={{ left: `${baseMarkerPct}%` }}
              title="Base Target: ₹20.0L"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-5">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
                Verified Cash ({formatINR(kpis.cashCollected, true)})
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="bg-hatched-amber h-2.5 w-2.5 rounded-full border border-amber-500" />
                Signed Unpaid ({formatINR(kpis.outstandingPayments, true)})
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span>Downside: {formatINR(downsideTarget, true)}</span>
              <span className="font-semibold text-slate-800">Base: ₹20.0L</span>
              <span>Stretch: ₹32.4L</span>
            </div>
          </div>
        </div>

        {/* Scenario Switcher & Assumptions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {['downside', 'base', 'stretch'].map((key) => {
              const active = scenarioKey === key;
              const shortLabel =
                key === 'downside'
                  ? 'Downside 70%'
                  : key === 'base'
                  ? 'Base 83%'
                  : 'Stretch 90%';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenarioKey(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <span className="text-slate-600">
              Target: <strong className="text-slate-900">{formatINR(activeScenario.targetCash, true)}</strong>
            </span>
            <span className="text-slate-600">
              Live Projection:{' '}
              <strong className="text-teal-700">{formatINR(activeScenario.projectedTotalCash, true)}</strong>
            </span>
            <button
              type="button"
              onClick={() => setShowAssumptionsEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <Sliders className="h-3.5 w-3.5" />
              {showAssumptionsEditor ? 'Done' : 'Edit Assumptions'}
            </button>
          </div>
        </div>

        {showAssumptionsEditor && (
          <div className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
            <label className="block">
              <span className="font-medium text-slate-600">Downside Realization %</span>
              <input
                type="number"
                min={30}
                max={100}
                value={state.assumptions.downsideRealizationPct}
                onChange={(e) =>
                  actions.updateAssumptions({ downsideRealizationPct: Number(e.target.value) || 70 })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-600">Base Realization %</span>
              <input
                type="number"
                min={30}
                max={100}
                step="0.1"
                value={state.assumptions.baseRealizationPct}
                onChange={(e) =>
                  actions.updateAssumptions({ baseRealizationPct: Number(e.target.value) || 83.3 })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-600">Prospect→Conv Target %</span>
              <input
                type="number"
                min={10}
                max={100}
                value={state.assumptions.prospectToConvTarget}
                onChange={(e) =>
                  actions.updateAssumptions({ prospectToConvTarget: Number(e.target.value) || 50 })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-600">Overlap Haircut %</span>
              <input
                type="number"
                min={0}
                max={50}
                value={state.assumptions.overlapHaircutPct}
                onChange={(e) =>
                  actions.updateAssumptions({ overlapHaircutPct: Number(e.target.value) || 15 })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold"
              />
            </label>
          </div>
        )}
      </section>

      {/* 2. Spacious 10-KPI Grid */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Key Sponsorship Metrics
          </h2>
          <span className="text-xs text-slate-400">Live from pipeline &amp; budgets</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-5">
          {kpiCards.map((kpi) => {
            const valueColor =
              kpi.accent === 'teal'
                ? 'text-teal-700'
                : kpi.accent === 'amber'
                ? 'text-amber-700'
                : 'text-slate-900';
            return (
              <div
                key={kpi.label}
                className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                <div className="text-[11px] font-medium text-slate-500">{kpi.label}</div>
                <div className={`mt-1.5 text-xl font-bold tracking-tight ${valueColor}`}>
                  {kpi.value}
                </div>
                <div className="mt-1 truncate text-[11px] text-slate-400" title={kpi.sub}>
                  {kpi.sub}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Two Airy Charts */}
      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Funnel Conversion vs. Plan</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Biggest gap:{' '}
                <span className="font-semibold text-rose-600">
                  {conversionBottleneck?.stage} ({conversionBottleneck?.gapPct}%)
                </span>
              </p>
            </div>
          </div>

          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelStages} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="targetRate" name="Plan %" fill="#e2e8f0" radius={[6, 6, 0, 0]} />
                <Bar dataKey="actualRate" name="Actual %" radius={[6, 6, 0, 0]}>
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
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Channel Yield &amp; Spend</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Blended ROAS:{' '}
                <span className="font-semibold text-teal-700">
                  {kpis.totalSpent > 0 ? (kpis.cashCollected / kpis.totalSpent).toFixed(1) : '0.0'}×
                </span>{' '}
                · Reserve: {formatINR(kpis.budgetReserve)}
              </p>
            </div>
          </div>

          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => (v >= 100000 ? `${(v / 100000).toFixed(1)}L` : `${v / 1000}K`)}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => formatINR(value)}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="Allocated" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Spent" fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Signed" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Cash" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* 4. Tabbed Tasks / Audit Log (Reduces Vertical Clutter) */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setBottomView('tasks')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                bottomView === 'tasks'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tasks ({openTaskCount} Open)
            </button>
            <button
              type="button"
              onClick={() => setBottomView('audit')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                bottomView === 'audit'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Audit Log ({(state.auditLog || []).length})
            </button>
          </div>
          <span className="text-xs text-slate-400">
            Synced with AI Analyst confirmations
          </span>
        </div>

        {bottomView === 'tasks' ? (
          <div className="mt-4">
            <form onSubmit={handleAddTask} className="grid gap-2.5 sm:grid-cols-12">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a follow-up task..."
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none sm:col-span-5"
              />
              <input
                type="text"
                value={newTaskOwner}
                onChange={(e) => setNewTaskOwner(e.target.value)}
                placeholder="Owner"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 sm:col-span-2"
              />
              <input
                type="text"
                value={newTaskDeadline}
                onChange={(e) => setNewTaskDeadline(e.target.value)}
                placeholder="Deadline"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 sm:col-span-2"
              />
              <select
                value={newTaskCampaign}
                onChange={(e) => setNewTaskCampaign(e.target.value)}
                className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs text-slate-800 sm:col-span-2"
              >
                {state.campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    Bet {c.number}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:col-span-1"
                title="Add task"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 divide-y divide-slate-100">
              {state.tasks.map((task) => {
                const statusStyle =
                  task.status === 'Done'
                    ? 'border-teal-200 bg-teal-50 text-teal-800'
                    : task.status === 'In Progress'
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-700';

                return (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-medium ${
                            task.status === 'Done' ? 'text-slate-400 line-through' : 'text-slate-800'
                          }`}
                        >
                          {task.title}
                        </span>
                        {task.source === 'AI Analyst' && (
                          <span className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700">
                            AI Confirmed
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">
                        {task.owner} · {task.deadline} · Bet {task.campaignId.replace('bet-', '')}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => actions.cycleTaskStatus(task.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${statusStyle}`}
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
                        className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-50 hover:text-rose-600"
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
        ) : (
          <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {(state.auditLog || []).map((entry) => (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-800">{entry.action}</span>
                  <p className="mt-0.5 text-slate-600">{entry.detail}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">{entry.timestamp}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
