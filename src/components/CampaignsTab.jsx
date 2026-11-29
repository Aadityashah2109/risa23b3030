import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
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
  const [expandedRules, setExpandedRules] = useState({});

  const { kpis, campaignStats } = analytics;

  const toggleRules = (id) => {
    setExpandedRules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-7">
      {/* Clean Budget Header */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              5 Strategic Bets &amp; Rule Controls
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Adjust leading signals or spend to test Scale, Change, and Stop thresholds live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={actions.applyIceRebalancePreset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
              title="Flagship ₹30K (stage-gated), Inbound ₹25K, Business ₹30K, Creator ₹30K, Pipeline ₹15K, Reserve ₹10K"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Apply ICE Rebalance
            </button>
            <button
              type="button"
              onClick={() => setShowThresholds((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Sliders className="h-3.5 w-3.5" />
              {showThresholds ? 'Hide Thresholds' : 'Edit Thresholds'}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
          <div>
            <div className="text-[11px] font-medium text-slate-400">Total Cap</div>
            <div className="mt-0.5 text-lg font-bold text-slate-900">
              {formatINR(kpis.totalAllocatedWithReserve)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">In Active Bets</div>
            <div className="mt-0.5 text-lg font-bold text-slate-900">
              {formatINR(kpis.totalAllocatedToCampaigns)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Reserve Pool</div>
            <div className="mt-0.5 text-lg font-bold text-teal-700">
              {formatINR(kpis.budgetReserve)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Spent</div>
            <div className="mt-0.5 text-lg font-bold text-slate-900">
              {formatINR(kpis.totalSpent)}{' '}
              <span className="text-xs font-normal text-slate-400">
                ({kpis.budgetUtilizationPct.toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>

        {showThresholds && (
          <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-5">
            <label className="block">
              <span className="font-medium text-slate-600">Bet 1 Scale %</span>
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
              <span className="font-medium text-slate-600">Bet 1 Min Intros</span>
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
              <span className="font-medium text-slate-600">Bet 2 Scale %</span>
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
              <span className="font-medium text-slate-600">Bet 4 Scale /Partner</span>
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
              <span className="font-medium text-slate-600">Bet 5 Pitch Cap</span>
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

      {/* Spacious Strategy Cards */}
      <div className="space-y-5">
        {campaignStats.map((camp) => {
          const evalRes = camp.evaluation;
          const controls = SIGNAL_CONTROLS[camp.id] || [];
          const spendPct =
            camp.budgetAllocated > 0
              ? Math.min(100, (camp.budgetSpent / camp.budgetAllocated) * 100)
              : 0;
          const rulesOpen = Boolean(expandedRules[camp.id]);

          return (
            <article
              key={camp.id}
              className={`rounded-2xl border bg-white p-6 shadow-sm transition ${
                camp.status === 'Paused'
                  ? 'border-slate-200 opacity-75'
                  : evalRes.status === 'STOP'
                  ? 'border-rose-200'
                  : 'border-slate-200/90'
              }`}
            >
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Bet {camp.number}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{camp.name}</h3>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getStatusPillClasses(
                        evalRes.status
                      )}`}
                    >
                      {evalRes.status}
                    </span>
                    {evalRes.lowConfidence && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                        <AlertTriangle className="h-3 w-3" />
                        Low Sample ({camp.signals.introsMade}/{state.thresholds.bet1MinSampleIntros})
                      </span>
                    )}
                    {camp.status === 'Paused' && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        Paused
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    ICE {camp.ice.score.toFixed(1)} · Target {camp.targetContribution} ({camp.baseSignedTarget} deals) · {camp.timeline}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalSourceId(camp.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Reallocate
                  </button>
                  <button
                    type="button"
                    onClick={() => actions.toggleCampaignStatus(camp.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {camp.status === 'Active' ? (
                      <>
                        <PauseCircle className="h-3.5 w-3.5 text-slate-500" /> Pause
                      </>
                    ) : (
                      <>
                        <PlayCircle className="h-3.5 w-3.5 text-teal-600" /> Resume
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Clean 2-Column Body */}
              <div className="mt-5 grid gap-6 border-t border-slate-100 pt-5 lg:grid-cols-12">
                {/* Budget & Cash */}
                <div className="space-y-3 lg:col-span-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Budget Spent</span>
                    <span className="font-semibold text-slate-900">
                      {formatINR(camp.budgetSpent)} / {formatINR(camp.budgetAllocated)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-slate-800 transition-all"
                      style={{ width: `${spendPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-slate-500">
                      Cash: <strong className="text-teal-700">{formatINR(camp.cashCollected)}</strong>{' '}
                      <span className="text-slate-400">({camp.roiMultiple.toFixed(1)}×)</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => actions.logCampaignSpend(camp.id, -1000)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                      >
                        -₹1K
                      </button>
                      <button
                        type="button"
                        onClick={() => actions.logCampaignSpend(camp.id, 2000)}
                        className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Plus className="h-3 w-3" /> ₹2K
                      </button>
                    </div>
                  </div>
                </div>

                {/* Leading Signals */}
                <div className="space-y-3 lg:col-span-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800">
                      {evalRes.metricLabel}: <span className="text-slate-900">{evalRes.metricValue}</span>
                    </span>
                    <span className="text-[11px] text-slate-500">{evalRes.recommendation}</span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {controls.map((ctrl) => (
                      <div
                        key={ctrl.key}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div>
                          <div className="text-[10px] font-medium text-slate-500">{ctrl.label}</div>
                          <div className="text-sm font-bold text-slate-900">
                            {camp.signals?.[ctrl.key] ?? 0}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              actions.updateCampaignSignal(camp.id, ctrl.key, -ctrl.step)
                            }
                            className="h-7 w-7 rounded-lg border border-slate-200 bg-white font-semibold text-slate-600 hover:bg-slate-100"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              actions.updateCampaignSignal(camp.id, ctrl.key, ctrl.step)
                            }
                            className="h-7 rounded-lg border border-slate-200 bg-white px-2 font-semibold text-teal-700 hover:bg-teal-50"
                          >
                            +{ctrl.step}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Progressive Disclosure for Rules */}
              <div className="mt-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => toggleRules(camp.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
                >
                  {rulesOpen ? (
                    <>
                      Hide Scale / Change / Stop rules <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      View Scale / Change / Stop rules &amp; concept <ChevronDown className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>

                {rulesOpen && (
                  <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs">
                    <p className="text-slate-600">{camp.concept}</p>
                    <div className="grid gap-2 pt-1 text-[11px] sm:grid-cols-3">
                      <div className="text-teal-800">
                        <strong>SCALE:</strong> {camp.rulesText.scale}
                      </div>
                      <div className="text-amber-800">
                        <strong>CHANGE:</strong> {camp.rulesText.change}
                      </div>
                      <div className="text-rose-800">
                        <strong>STOP:</strong> {camp.rulesText.stop}
                      </div>
                    </div>
                  </div>
                )}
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
