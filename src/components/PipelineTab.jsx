import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  Plus,
  Search,
} from 'lucide-react';
import { INDUSTRIES, STAGES } from '../data/seedData';
import { formatINR } from '../utils/formatters';

function getStageBadgeClass(stage) {
  switch (stage) {
    case 'Paid':
      return 'border-teal-200 bg-teal-50 text-teal-800';
    case 'Signed':
      return 'border-amber-200 bg-amber-50 text-amber-800';
    case 'Proposal':
      return 'border-indigo-200 bg-indigo-50 text-indigo-800';
    case 'Conversation':
      return 'border-sky-200 bg-sky-50 text-sky-800';
    default:
      return 'border-slate-200 bg-slate-100 text-slate-700';
  }
}

export default function PipelineTab({ state, analytics, actions }) {
  const [strategyFilter, setStrategyFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [paymentInputs, setPaymentInputs] = useState({});

  const [brandName, setBrandName] = useState('');
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [campaignId, setCampaignId] = useState('bet-1');
  const [dealValue, setDealValue] = useState('100000');
  const [stage, setStage] = useState('Prospect');
  const [owner, setOwner] = useState('Riya Kapoor');
  const [notes, setNotes] = useState('');

  const campaignMap = useMemo(() => {
    const map = {};
    state.campaigns.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [state.campaigns]);

  const filteredDeals = useMemo(() => {
    return state.deals.filter((d) => {
      if (strategyFilter !== 'all' && d.campaignId !== strategyFilter) return false;
      if (industryFilter !== 'all' && d.industry !== industryFilter) return false;
      if (stageFilter !== 'all' && d.stage !== stageFilter) return false;
      if (
        searchQuery.trim() &&
        !d.brandName.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.deals, strategyFilter, industryFilter, stageFilter, searchQuery]);

  const handleAddDeal = (e) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    actions.addDeal({
      brandName,
      industry,
      campaignId,
      dealValue: Number(dealValue) || 100000,
      stage,
      owner,
      notes,
    });
    setBrandName('');
    setNotes('');
    setShowAddForm(false);
  };

  const handleRecordPayment = (deal) => {
    const remaining = Math.max(0, deal.dealValue - (deal.paidAmount || 0));
    const entered = Number(paymentInputs[deal.id]);
    const amount = Number.isFinite(entered) && entered > 0 ? entered : remaining;
    if (amount <= 0) return;
    actions.recordDealPayment(deal.id, amount);
    setPaymentInputs((prev) => ({ ...prev, [deal.id]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Clean Header & Filters */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Sponsor Deal Pipeline ({filteredDeals.length} of {state.deals.length})
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Cash Paid:{' '}
              <strong className="text-teal-700">{formatINR(analytics.kpis.cashCollected)}</strong> ·
              Signed Unpaid:{' '}
              <strong className="text-amber-700">{formatINR(analytics.kpis.outstandingPayments)}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            {showAddForm ? 'Close Form' : 'Add Sponsor Lead'}
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddDeal}
            className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-6"
          >
            <div className="sm:col-span-2">
              <label className="font-medium text-slate-700">Brand Name *</label>
              <input
                type="text"
                required
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g., Blinkit Bengaluru"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Industry</label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-medium text-slate-700">Strategy</label>
              <select
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              >
                {state.campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    Bet {c.number}: {c.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-medium text-slate-700">Deal Value (₹)</label>
              <input
                type="number"
                min={10000}
                step={5000}
                required
                value={dealValue}
                onChange={(e) => setDealValue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Initial Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="font-medium text-slate-700">Owner</label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="font-medium text-slate-700">Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Deliverables or context..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
              >
                Save Lead
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4 text-xs">
          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sponsor brand..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={strategyFilter}
            onChange={(e) => setStrategyFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-slate-700"
          >
            <option value="all">All Strategies</option>
            {state.campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                Bet {c.number}: {c.shortName}
              </option>
            ))}
          </select>

          <select
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-slate-700"
          >
            <option value="all">All Industries</option>
            {INDUSTRIES.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-slate-700"
          >
            <option value="all">All Stages</option>
            {STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Airy Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Sponsor</th>
                <th className="px-4 py-3.5">Strategy</th>
                <th className="px-4 py-3.5">Stage</th>
                <th className="px-4 py-3.5 text-right">Value</th>
                <th className="px-4 py-3.5 text-right">Paid</th>
                <th className="px-5 py-3.5">Next Step</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDeals.map((deal) => {
                const camp = campaignMap[deal.campaignId];
                const unpaid = Math.max(0, deal.dealValue - (deal.paidAmount || 0));
                const stageIdx = STAGES.indexOf(deal.stage);
                const canAdvance = stageIdx >= 0 && stageIdx < STAGES.length - 1;
                const showPaymentControl = deal.stage === 'Signed' || deal.stage === 'Paid';

                return (
                  <tr key={deal.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4 align-middle" title={deal.notes || ''}>
                      <div className="font-semibold text-slate-900">{deal.brandName}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {deal.industry} · {deal.owner}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-middle text-slate-600">
                      Bet {camp?.number} · {camp?.shortName}
                    </td>

                    <td className="px-4 py-4 align-middle">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStageBadgeClass(
                          deal.stage
                        )}`}
                      >
                        {deal.stage}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right align-middle font-semibold text-slate-900">
                      {formatINR(deal.dealValue)}
                    </td>

                    <td className="px-4 py-4 text-right align-middle">
                      <span className="font-semibold text-teal-700">
                        {formatINR(deal.paidAmount || 0)}
                      </span>
                      {unpaid > 0 && ['Signed', 'Paid'].includes(deal.stage) && (
                        <div className="text-[10px] font-medium text-amber-700">
                          {formatINR(unpaid)} due
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4 align-middle">
                      <div className="flex flex-wrap items-center gap-2">
                        {canAdvance && (
                          <button
                            type="button"
                            onClick={() => actions.advanceDealStage(deal.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
                          >
                            → {STAGES[stageIdx + 1]}
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}

                        {showPaymentControl && unpaid > 0 && (
                          <div className="flex items-center gap-1.5">
                            <div className="relative">
                              <IndianRupee className="pointer-events-none absolute left-2 top-1.5 h-3 w-3 text-slate-400" />
                              <input
                                type="number"
                                min={1000}
                                max={unpaid}
                                step={5000}
                                value={paymentInputs[deal.id] ?? ''}
                                onChange={(e) =>
                                  setPaymentInputs((prev) => ({
                                    ...prev,
                                    [deal.id]: e.target.value,
                                  }))
                                }
                                placeholder={String(unpaid)}
                                className="w-24 rounded-lg border border-amber-200 bg-amber-50/40 py-1 pl-6 pr-2 text-[11px] font-semibold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRecordPayment(deal)}
                              className="rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700"
                            >
                              Record Payment
                            </button>
                          </div>
                        )}

                        {showPaymentControl && unpaid === 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Paid
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredDeals.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-xs text-slate-500">
                    No sponsor deals match the active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
