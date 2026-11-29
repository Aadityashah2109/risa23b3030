import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Sliders,
} from 'lucide-react';
import { formatINR } from '../utils/formatters';
import ReallocateModal from './ReallocateModal';

function getStatusPillClasses(status) {
  switch (status) {
    case 'SCALE':
      return 'border-teal-200 bg-teal-50 text-teal-800';
    case 'CHANGE':
      return 'border-amber-200 bg-amber-50 text-amber-800';
    case 'STOP':
      return 'border-rose-200 bg-rose-50 text-rose-800';
    default:
      return 'border-slate-200 bg-slate-100 text-slate-700';
  }
}

const SIGNAL_CONTROLS = {
  'bet-1': [
    { key: 'introsMade', label: 'Intros Made', step: 1 },
    { key: 'meetingsBooked', label: 'Meetings Booked', step: 1 },
  ],
  'bet-2': [
    { key: 'pageVisits', label: 'Page Visits', step: 50 },
    { key: 'formStarts', label: 'Form Starts', step: 5 },
    { key: 'leadsGenerated', label: 'Leads Generated', step: 1 },
  ],
  'bet-3': [
    { key: 'dormantContacted', label: 'Dormant Contacted', step: 1 },
    { key: 'repliesReceived', label: 'Replies Received', step: 1 },
    { key: 'addonsSold', label: 'Add-ons Sold', step: 1 },
  ],
  'bet-4': [
    { key: 'activePartners', label: 'Active Partners', step: 1 },
    { key: 'referralLinksActivated', label: 'Links Activated', step: 1 },
    { key: 'qualifiedLeads', label: 'Qualified Leads', step: 1 },
  ],
  'bet-5': [
    { key: 'pitchesSent', label: 'Pitches Sent (Cap 5)', step: 1 },
    { key: 'deckRequests', label: 'Deck Requests', step: 1 },
    { key: 'seriousNegotiations', label: 'Serious Negotiations', step: 1 },
  ],
};

export default function CampaignsTab({ state, analytics, actions }) {
  const [modalSourceId, setModalSourceId] = useState(null);
  const [showThresholds, setShowThresholds] = useState(false);

  const { kpis, campaignStats } = analytics;

  return (
    <div className="space-y-6">
      {/* Budget Governance Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              5 Strategic Bets — ICE Prioritization &amp; Live Threshold Controls
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Adjust leading signals or spend below to watch Scale / Change / Stop rules and Dashboard KPIs recalculate immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={actions.applyIceRebalancePreset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
              title="Apply ICE-aligned split: Flagship ₹30K (stage-gated), Inbound ₹25K, Business ₹30K, Creator ₹30K, Pipeline ₹15K, Reserve ₹10K"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Apply ICE Stage-Gated Rebalance
            </button>
            <button
              type="button"
              onClick={() => setShowThresholds((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Sliders className="h-3.5 w-3.5" />
              {showThresholds ? 'Hide Thresholds' : 'Edit Thresholds'}
            </button>
          </div>
        </div>

        {/* Budget Allocation Strip */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] font-medium text-slate-500">Total Acquisition Cap</div>
            <div className="mt-0.5 text-lg font-extrabold text-slate-900">
              {formatINR(kpis.totalAllocatedWithReserve)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] font-medium text-slate-500">Allocated to Bets</div>
            <div className="mt-0.5 text-lg font-extrabold text-slate-900">
              {formatINR(kpis.totalAllocatedToCampaigns)}
            </div>
          </div>
          <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3">
            <div className="text-[11px] font-medium text-teal-700">Reserve Pool</div>
            <div className="mt-0.5 text-lg font-extrabold text-teal-800">
              {formatINR(kpis.budgetReserve)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] font-medium text-slate-500">Spent / Utilization</div>
            <div className="mt-0.5 text-lg font-extrabold text-slate-900">
              {formatINR(kpis.totalSpent)}{' '}
              <span className="text-xs font-semibold text-slate-500">
                ({kpis.budgetUtilizationPct.toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>

        {/* Editable Thresholds Drawer */}
        {showThresholds && (
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-5">
            <label className="block">
              <span className="font-semibold text-slate-700">Bet 1 Scale (%)</span>
              <input
                type="number"
                value={state.thresholds.bet1ScalePct}
                onChange={(e) =>
                  actions.updateThresholds({ bet1ScalePct: Number(e.target.value) || 30 })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-slate-700">Bet 1 Min Intros (N)</span>
              <input
                type="number"
                value={state.thresholds.bet1MinSampleIntros}
                onChange={(e) =>
                  actions.updateThresholds({ bet1MinSampleIntros: Number(e.target.value) || 20 })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-slate-700">Bet 2 Scale (%)</span>
              <input
                type="number"
                step="0.5"
                value={state.thresholds.bet2ScalePct}
                onChange={(e) =>
                  actions.updateThresholds({ bet2ScalePct: Number(e.target.value) || 5 })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-slate-700">Bet 4 Scale (Leads/Partner)</span>
              <input
                type="number"
                step="0.5"
                value={state.thresholds.bet4ScaleLeadsPerPartner}
                onChange={(e) =>
                  actions.updateThresholds({
                    bet4ScaleLeadsPerPartner: Number(e.target.value) || 3,
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-slate-700">Bet 5 Pitch Cap</span>
              <input
                type="number"
                value={state.thresholds.bet5PitchCap}
                onChange={(e) =>
                  actions.updateThresholds({ bet5PitchCap: Number(e.target.value) || 5 })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
          </div>
        )}
      </section>

      {/* 5 Strategy Cards */}
      <div className="grid gap-5">
        {campaignStats.map((camp) => {
          const evalRes = camp.evaluation;
          const controls = SIGNAL_CONTROLS[camp.id] || [];
          const spendPct =
            camp.budgetAllocated > 0
              ? Math.min(100, (camp.budgetSpent / camp.budgetAllocated) * 100)
              : 0;

          return (
            <article
              key={camp.id}
              className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
                camp.status === 'Paused'
                  ? 'border-slate-200 opacity-80'
                  : evalRes.status === 'STOP'
                  ? 'border-rose-300'
                  : 'border-slate-200'
              }`}
            >
              {/* Card Top Row */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                      #{camp.number}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{camp.name}</h3>
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      ICE {camp.ice.score.toFixed(1)} ({camp.ice.impact}×{camp.ice.confidence}×{camp.ice.ease})
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getStatusPillClasses(
                        evalRes.status
                      )}`}
                    >
                      {evalRes.status}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        camp.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {camp.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{camp.concept}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span>
                      <strong>Timeline:</strong> {camp.timeline}
                    </span>
                    <span>·</span>
                    <span>
                      <strong>Target Contribution:</strong> {camp.targetContribution} ({camp.baseSignedTarget} base deals)
                    </span>
                    <span>·</span>
                    <span>
                      <strong>Volume Driver:</strong> {camp.volumeDriver}
                    </span>
                  </div>
                  {camp.stageGateNote && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900">
                      {camp.stageGateNote}
                    </div>
                  )}
                </div>

                {/* Card Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalSourceId(camp.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Reallocate Budget
                  </button>
                  <button
                    type="button"
                    onClick={() => actions.toggleCampaignStatus(camp.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      camp.status === 'Active'
                        ? 'border-slate-200 bg-white text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700'
                        : 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                    }`}
                  >
                    {camp.status === 'Active' ? (
                      <>
                        <PauseCircle className="h-3.5 w-3.5" /> Pause
                      </>
                    ) : (
                      <>
                        <PlayCircle className="h-3.5 w-3.5" /> Resume
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Middle Grid: Budget & Yield + Live Signal Diagnostic */}
              <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 lg:grid-cols-12">
                {/* Budget & Yield */}
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 lg:col-span-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Budget Allocated vs. Spent</span>
                    <span className="font-bold text-slate-900">
                      {formatINR(camp.budgetSpent)} / {formatINR(camp.budgetAllocated)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-slate-800 transition-all"
                      style={{ width: `${spendPct}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div>
                      <div className="text-slate-500">Unspent</div>
                      <div className="font-bold text-slate-800">{formatINR(camp.unspentBudget)}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Cash Collected</div>
                      <div className="font-bold text-teal-700">{formatINR(camp.cashCollected)}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Cash ROI</div>
                      <div className="font-bold text-slate-900">{camp.roiMultiple.toFixed(1)}×</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200/80 pt-2">
                    <span className="text-[11px] text-slate-500">Log Spend:</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => actions.logCampaignSpend(camp.id, -1000)}
                        className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        -₹1K
                      </button>
                      <button
                        type="button"
                        onClick={() => actions.logCampaignSpend(camp.id, 2000)}
                        className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100"
                      >
                        <Plus className="h-3 w-3" /> ₹2K
                      </button>
                    </div>
                  </div>
                </div>

                {/* Interactive Leading Signal Controls */}
                <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Critical Variable: {camp.criticalVariable}
                        </span>
                        <div className="text-sm font-bold text-slate-900">
                          {evalRes.metricLabel}: {evalRes.metricValue}
                        </div>
                      </div>
                      {evalRes.lowConfidence && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          <AlertTriangle className="h-3 w-3" />
                          Low Sample Size
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      <span className="font-medium text-slate-700">{evalRes.confidenceNote}.</span>{' '}
                      {evalRes.recommendation}
                    </p>
                  </div>

                  {/* Interactive Metric Steppers */}
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {controls.map((ctrl) => (
                      <div
                        key={ctrl.key}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                      >
                        <div>
                          <div className="text-[10px] font-medium text-slate-500">{ctrl.label}</div>
                          <div className="font-bold text-slate-900">
                            {camp.signals?.[ctrl.key] ?? 0}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              actions.updateCampaignSignal(camp.id, ctrl.key, -ctrl.step)
                            }
                            className="h-6 w-6 rounded border border-slate-200 bg-white font-bold text-slate-600 hover:bg-slate-100"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              actions.updateCampaignSignal(camp.id, ctrl.key, ctrl.step)
                            }
                            className="h-6 rounded border border-slate-200 bg-white px-1.5 font-bold text-teal-700 hover:bg-teal-50"
                          >
                            +{ctrl.step}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Rule Threshold Reference Footer */}
              <div className="mt-3 grid gap-2 rounded-xl bg-slate-50 p-3 text-[11px] sm:grid-cols-3">
                <div className="text-teal-800">
                  <strong className="font-bold">SCALE:</strong> {camp.rulesText.scale}
                </div>
                <div className="text-amber-800">
                  <strong className="font-bold">CHANGE:</strong> {camp.rulesText.change}
                </div>
                <div className="text-rose-800">
                  <strong className="font-bold">STOP:</strong> {camp.rulesText.stop}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <ReallocateModal
        isOpen={Boolean(modalSourceId)}
        onClose={() => setModalSourceId(null)}
        initialSourceId={modalSourceId}
        campaignStats={campaignStats}
        budgetReserve={kpis.budgetReserve}
        onConfirm={actions.reallocateBudget}
      />
    </div>
  );
}
