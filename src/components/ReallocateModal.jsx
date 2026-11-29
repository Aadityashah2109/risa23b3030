import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function ReallocateModal({
  isOpen,
  onClose,
  initialSourceId,
  campaignStats,
  budgetReserve,
  onConfirm,
}) {
  const [fromId, setFromId] = useState(initialSourceId || 'bet-5');
  const [toId, setToId] = useState('bet-2');
  const [amount, setAmount] = useState(0);
  const [pauseSource, setPauseSource] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const src = initialSourceId || 'bet-5';
    setFromId(src);
    const srcCamp = campaignStats.find((c) => c.id === src);
    const maxAvail = src === 'reserve' ? budgetReserve : srcCamp?.unspentBudget || 0;
    setAmount(maxAvail);
    setPauseSource(srcCamp?.evaluation?.status === 'STOP');
    if (src === 'bet-2') setToId('bet-4');
    else setToId('bet-2');
  }, [isOpen, initialSourceId, campaignStats, budgetReserve]);

  if (!isOpen) return null;

  const sourceCampaign = campaignStats.find((c) => c.id === fromId);
  const maxAvailable =
    fromId === 'reserve' ? budgetReserve : sourceCampaign?.unspentBudget || 0;

  const handleSourceChange = (nextFrom) => {
    setFromId(nextFrom);
    const camp = campaignStats.find((c) => c.id === nextFrom);
    const max = nextFrom === 'reserve' ? budgetReserve : camp?.unspentBudget || 0;
    setAmount(max);
    setPauseSource(camp?.evaluation?.status === 'STOP');
    if (nextFrom === toId) {
      setToId(nextFrom === 'bet-1' ? 'bet-2' : 'bet-1');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numeric = Math.min(maxAvailable, Math.max(0, Math.round(Number(amount) || 0)));
    if (numeric <= 0 || fromId === toId) return;
    onConfirm({
      fromCampaignId: fromId,
      toCampaignId: toId,
      amount: numeric,
      pauseSource: fromId !== 'reserve' && pauseSource,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Reallocate Unspent Acquisition Budget
            </h2>
            <p className="text-xs text-slate-500">
              Total budget remains capped at ₹1,40,000 across all 5 bets + reserve.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs">
          <div>
            <label className="block font-semibold text-slate-700">From (Source Unspent Pool)</label>
            <select
              value={fromId}
              onChange={(e) => handleSourceChange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-900"
            >
              {campaignStats.map((c) => (
                <option key={c.id} value={c.id}>
                  Bet {c.number}: {c.shortName} ({c.evaluation.status}) — Unspent: {formatINR(c.unspentBudget)}
                </option>
              ))}
              <option value="reserve">
                Reserve Pool — Available: {formatINR(budgetReserve)}
              </option>
            </select>
          </div>

          <div className="flex items-center justify-center text-slate-400">
            <ArrowRight className="h-4 w-4" />
          </div>

          <div>
            <label className="block font-semibold text-slate-700">To (Destination Strategy)</label>
            <select
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-900"
            >
              {campaignStats
                .filter((c) => c.id !== fromId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    Bet {c.number}: {c.shortName} ({c.evaluation.status}) — Current Alloc: {formatINR(c.budgetAllocated)}
                  </option>
                ))}
              {fromId !== 'reserve' && (
                <option value="reserve">
                  Unallocated Reserve Pool — Current: {formatINR(budgetReserve)}
                </option>
              )}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700">Amount to Transfer (₹)</label>
              <span className="text-slate-500">Max unspent: {formatINR(maxAvailable)}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={maxAvailable}
                step={500}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900 focus:border-teal-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setAmount(Math.round(maxAvailable * 0.5))}
                className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold text-slate-700 hover:bg-slate-100"
              >
                50%
              </button>
              <button
                type="button"
                onClick={() => setAmount(maxAvailable)}
                className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold text-slate-700 hover:bg-slate-100"
              >
                100%
              </button>
            </div>
          </div>

          {fromId !== 'reserve' && (
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={pauseSource}
                onChange={(e) => setPauseSource(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              Pause {sourceCampaign?.shortName} after moving unspent budget
            </label>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={maxAvailable <= 0 || Number(amount) <= 0 || fromId === toId}
              className="rounded-xl bg-teal-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Confirm Reallocation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
