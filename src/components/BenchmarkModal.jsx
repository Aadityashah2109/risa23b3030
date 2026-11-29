import { AlertTriangle, CheckCircle2, X, XCircle } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EVENT_META, HISTORICAL_2025 } from '../data/seedData';
import { formatINR } from '../utils/formatters';

export default function BenchmarkModal({ isOpen, onClose, assumptions }) {
  if (!isOpen) return null;

  const chartData = HISTORICAL_2025.channels.map((ch) => ({
    name: ch.name.replace('Brand Discovery ', '').replace('Past Conversation ', ''),
    Opportunities: ch.opportunities,
    Confirmed: ch.confirmed,
  }));

  const splitEntries = [
    { name: 'Bet 1: Business & Founder Network', deals: assumptions.channelDealSplitBase['bet-1'] },
    { name: 'Bet 2: Inbound & Industry Engine', deals: assumptions.channelDealSplitBase['bet-2'] },
    { name: 'Bet 3: Pipeline & Revenue Opt.', deals: assumptions.channelDealSplitBase['bet-3'] },
    { name: 'Bet 4: Creator & Campus Referrals', deals: assumptions.channelDealSplitBase['bet-4'] },
    { name: 'Bet 5: Flagship & Experiential', deals: assumptions.channelDealSplitBase['bet-5'] },
  ];
  const totalBaseDeals = splitEntries.reduce((s, e) => s + e.deals, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Read-Only Historical Evidence vs. 2026 Assumptions
            </span>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              CampusFest 2025 Baseline &amp; Bengaluru Market Justification
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Evidence vs Assumption Warning */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">
                Strict Evidence Separation: Confirmed Value ≠ Verified Cash Received
              </p>
              <p className="mt-1 leading-relaxed text-amber-800">
                {HISTORICAL_2025.disclaimer} Meanwhile, 2026 payment realization (70% downside / 83.3% base / 90% stretch) and ₹1.0–1.2L realized deal sizes are management planning assumptions.
              </p>
            </div>
          </div>

          {/* 2025 Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-medium text-slate-500">Researched</div>
              <div className="mt-1 text-xl font-bold text-slate-900">
                {HISTORICAL_2025.brandsResearched}
              </div>
              <div className="text-[11px] text-slate-500">2025 brands</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-medium text-slate-500">Qualified</div>
              <div className="mt-1 text-xl font-bold text-slate-900">
                {HISTORICAL_2025.qualifiedBrands}
              </div>
              <div className="text-[11px] text-slate-500">33.3% of researched</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-medium text-slate-500">Opportunities</div>
              <div className="mt-1 text-xl font-bold text-slate-900">
                {HISTORICAL_2025.opportunities}
              </div>
              <div className="text-[11px] text-slate-500">
                {HISTORICAL_2025.confirmedPartnerships} confirmed ({HISTORICAL_2025.overallCloseRatePct}%)
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="text-[11px] font-medium text-amber-800">Confirmed Value</div>
              <div className="mt-1 text-xl font-bold text-amber-900">
                {formatINR(HISTORICAL_2025.confirmedValue, true)}
              </div>
              <div className="text-[11px] text-amber-700">Avg ₹93,333/deal (incl. in-kind)</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-medium text-slate-500">Median Close Speed</div>
              <div className="mt-1 text-xl font-bold text-slate-900">
                {HISTORICAL_2025.medianDaysToConfirm} days
              </div>
              <div className="text-[11px] text-slate-500">Range: 5–13 days</div>
            </div>
          </div>

          {/* 2025 Channel Breakdown */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                2025 Opportunities vs. Confirmed by Channel
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                24/25 relationship &amp; inbound opps closed vs. 0/33 cold email, LinkedIn &amp; revival.
              </p>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ left: 16, right: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      tick={{ fontSize: 11, fill: '#334155' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="Opportunities" fill="#cbd5e1" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="Confirmed" fill="#0d9488" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                Channel Decision Matrix (Why Cold Outreach is Excluded)
              </h3>
              <div className="mt-3 space-y-2">
                {HISTORICAL_2025.channels.map((ch) => (
                  <div
                    key={ch.name}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      {ch.confirmed > 0 ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                      <div>
                        <div className="font-semibold text-slate-800">{ch.name}</div>
                        <div className="text-[11px] text-slate-500">{ch.status}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900">
                        {ch.confirmed} of {ch.opportunities}
                      </div>
                      <div className="text-[11px] font-medium text-slate-600">
                        {formatINR(ch.value, true)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2026 Base Deal Split & Bengaluru Evidence */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                2026 Base-Case Deal Split ({totalBaseDeals} Signed Deals, Non-Overlapping)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                100% 2025 close rates occurred on already-created opps; lead volume is the true 2026 lever (with {assumptions.overlapHaircutPct}% cross-channel overlap haircut).
              </p>
              <div className="mt-3 space-y-1.5">
                {splitEntries.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs"
                  >
                    <span className="font-medium text-slate-700">{item.name}</span>
                    <span className="font-bold text-slate-900">{item.deals} deals</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                Why Bengaluru? (External Research Evidence)
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {EVENT_META.bengaluruEvidence.map((ev) => (
                  <div key={ev.label} className="rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                    <div className="text-base font-extrabold text-slate-900">{ev.metric}</div>
                    <div className="text-xs font-semibold text-slate-700">{ev.label}</div>
                    <div className="mt-0.5 text-[10px] text-slate-500">{ev.source}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
