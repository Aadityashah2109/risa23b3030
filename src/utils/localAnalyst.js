import { EVENT_META, HISTORICAL_2025, INDUSTRIES } from '../data/seedData.js';
import { computeDashboardAnalytics } from './analytics.js';
import { formatINR } from './formatters.js';

/**
 * Deterministic query tools over the single-source-of-truth state.
 * Used both by the client-side fallback engine and by /api/analyst.js tool calling.
 */
export function executeQueryTool(toolName, args = {}, state) {
  const analytics = computeDashboardAnalytics(state);
  const {
    kpis,
    funnelStages,
    conversionBottleneck,
    expectedWeek4Prospects,
    prospectPaceGap,
    campaignStats,
    scenarios,
  } = analytics;
  const { deals = [], tasks = [], assumptions, thresholds } = state;

  switch (toolName) {
    case 'get_funnel_kpis':
      return {
        sourceType: 'LIVE_2026_DATA_AND_PLANNING_ASSUMPTIONS',
        event: EVENT_META.eventName,
        week: `Week ${EVENT_META.currentWeek} of ${EVENT_META.totalWeeks}`,
        paymentDeadline: EVENT_META.paymentDeadlineLabel,
        northStar: {
          cashCollected: kpis.cashCollected,
          baseTarget: EVENT_META.baseTarget,
          stretchTarget: EVENT_META.stretchTarget,
          baseGap: kpis.baseGap,
          stretchGap: kpis.stretchGap,
          signedContractValue: kpis.signedContractValue,
          outstandingPayments: kpis.outstandingPayments,
        },
        kpis: {
          prospects: kpis.prospectsCount,
          conversations: kpis.conversationsCount,
          proposals: kpis.proposalsCount,
          signedPartnerships: kpis.signedCount,
          payingSponsors: kpis.payingCount,
          cashCollected: kpis.cashCollected,
          outstandingPayments: kpis.outstandingPayments,
          avgSignedDealValue: Math.round(kpis.avgSignedDealValue),
          avgRealizedCashDeal: Math.round(kpis.avgRealizedCashDeal),
          campaignConversionPct: Number(kpis.campaignConversionPct.toFixed(1)),
          costPerQualifiedSponsor: Math.round(kpis.costPerQualifiedSponsor),
          budgetUtilizationPct: Number(kpis.budgetUtilizationPct.toFixed(1)),
          totalAllocated: kpis.totalAllocatedWithReserve,
          budgetReserve: kpis.budgetReserve,
          totalSpent: kpis.totalSpent,
        },
        funnelStages,
        conversionBottleneck,
        paceCheck: {
          expectedWeek4Prospects,
          actualProspects: kpis.prospectsCount,
          prospectPaceGap,
        },
      };

    case 'get_campaign_rules_audit':
      return {
        sourceType: 'LIVE_2026_DATA_AND_THRESHOLDS',
        thresholds,
        campaigns: campaignStats.map((c) => ({
          id: c.id,
          number: c.number,
          name: c.name,
          shortName: c.shortName,
          status: c.status,
          iceScore: c.ice.score,
          budgetAllocated: c.budgetAllocated,
          budgetSpent: c.budgetSpent,
          unspentBudget: c.unspentBudget,
          cashCollected: c.cashCollected,
          signedValue: c.signedValue,
          outstandingPayments: c.outstandingPayments,
          roiMultiple: Number(c.roiMultiple.toFixed(2)),
          signals: c.signals,
          ruleStatus: c.evaluation.status,
          metricLabel: c.evaluation.metricLabel,
          metricValue: c.evaluation.metricValue,
          lowConfidence: c.evaluation.lowConfidence,
          confidenceNote: c.evaluation.confidenceNote,
          recommendation: c.evaluation.recommendation,
        })),
      };

    case 'get_deals_breakdown': {
      const stageFilter = args?.stage;
      const campaignFilter = args?.campaignId;
      const industryFilter = args?.industry;
      const filtered = deals.filter((d) => {
        if (stageFilter && d.stage !== stageFilter) return false;
        if (campaignFilter && d.campaignId !== campaignFilter) return false;
        if (industryFilter && d.industry.toLowerCase() !== industryFilter.toLowerCase()) return false;
        return true;
      });
      const signedUnpaidDeals = deals
        .filter((d) => ['Signed', 'Paid'].includes(d.stage) && d.dealValue - (d.paidAmount || 0) > 0)
        .map((d) => ({
          id: d.id,
          brandName: d.brandName,
          campaignId: d.campaignId,
          industry: d.industry,
          stage: d.stage,
          dealValue: d.dealValue,
          paidAmount: d.paidAmount || 0,
          unpaidBalance: d.dealValue - (d.paidAmount || 0),
          owner: d.owner,
          notes: d.notes,
        }));
      return {
        sourceType: 'LIVE_2026_PIPELINE_DATA',
        totalMatchingDeals: filtered.length,
        deals: filtered,
        signedUnpaidDeals,
        totalSignedUnpaid: kpis.outstandingPayments,
      };
    }

    case 'get_tasks_and_deadlines':
      return {
        sourceType: 'LIVE_2026_TASKS_AND_AUDIT_LOG',
        openTasksCount: tasks.filter((t) => t.status !== 'Done').length,
        tasks,
        recentAuditLog: (state.auditLog || []).slice(0, 8),
      };

    case 'get_historical_2025_data':
      return {
        sourceType: 'HISTORICAL_2025_SYNTHETIC_DATASET',
        ...HISTORICAL_2025,
      };

    case 'get_projections_and_assumptions':
      return {
        sourceType: '2026_MANAGEMENT_ASSUMPTIONS_NOT_FACTS',
        assumptions,
        scenarios,
        paymentDeadlineLabel: EVENT_META.paymentDeadlineLabel,
      };

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

function buildPendingActions(analytics, state) {
  const actions = [];
  const bet5 = analytics.campaignStats.find((c) => c.id === 'bet-5');
  const bet4 = analytics.campaignStats.find((c) => c.id === 'bet-4');
  const bet2 = analytics.campaignStats.find((c) => c.id === 'bet-2');
  const bet1 = analytics.campaignStats.find((c) => c.id === 'bet-1');

  if (bet5 && bet5.evaluation.status === 'STOP' && (bet5.status === 'Active' || bet5.unspentBudget > 0)) {
    const unspent = bet5.unspentBudget;
    const toInbound = Math.round(unspent * 0.5);
    const toCreator = unspent - toInbound;
    actions.push({
      id: 'act-redeploy-bet5',
      type: 'REDEPLOY_BUDGET',
      title: `Pause Flagship (Bet 5) & Redeploy ${formatINR(unspent)} Unspent`,
      description: `Bet 5 hit ${bet5.signals.pitchesSent}/${state.thresholds.bet5PitchCap} pitches with 0 serious negotiations (STOP rule). Pause Bet 5 and move ${formatINR(toInbound)} to Inbound (Bet 2) + ${formatINR(toCreator)} to Creator Referrals (Bet 4), plus log execution task.`,
      impactLabel: `Frees ${formatINR(unspent)} from 0% traction channel`,
      payload: {
        fromCampaignId: 'bet-5',
        pauseSource: true,
        transfers: [
          { toCampaignId: 'bet-2', amount: toInbound },
          { toCampaignId: 'bet-4', amount: toCreator },
        ],
        createTask: {
          title: `Redeploy ${formatINR(unspent)} from Flagship to Inbound & Creator Referrals`,
          owner: 'Riya Kapoor',
          deadline: 'Week 5',
          campaignId: 'bet-2',
          priority: 'High',
        },
      },
    });
  }

  if (analytics.kpis.outstandingPayments > 0) {
    const unpaidDeals = state.deals.filter(
      (d) => ['Signed', 'Paid'].includes(d.stage) && d.dealValue - (d.paidAmount || 0) > 0
    );
    const names = unpaidDeals
      .map((d) => `${d.brandName} (${formatINR(d.dealValue - (d.paidAmount || 0))})`)
      .join(', ');
    actions.push({
      id: 'act-payment-sprint',
      type: 'CREATE_TASK',
      title: `Launch Cash Collection Sprint for ${formatINR(analytics.kpis.outstandingPayments)} Signed-Unpaid`,
      description: `Create a high-priority follow-up task before ${EVENT_META.paymentDeadlineLabel} covering: ${names}.`,
      impactLabel: `Unlocks up to ${formatINR(analytics.kpis.outstandingPayments)} verified cash`,
      payload: {
        title: `Cash sprint: collect ${formatINR(analytics.kpis.outstandingPayments)} unpaid from ${unpaidDeals.map((d) => d.brandName).join(', ')}`,
        owner: 'Kabir Shah',
        deadline: EVENT_META.paymentDeadlineLabel,
        campaignId: 'bet-3',
        priority: 'High',
      },
    });
  }

  if (bet4 && bet4.evaluation.status === 'STOP') {
    actions.push({
      id: 'act-bet4-stop',
      type: 'PAUSE_AND_TASK',
      title: 'Pause Creator Incentives & Audit Low-Fit Partners (Bet 4)',
      description: `Bet 4 dropped to ${bet4.evaluation.metricValue} leads/partner (<${state.thresholds.bet4ChangeMinLeadsPerPartner} STOP threshold). Pause Bet 4 incentives and create an audit task.`,
      impactLabel: 'Stops incentive bleed on unqualified leads',
      payload: {
        campaignId: 'bet-4',
        newStatus: 'Paused',
        task: {
          title: 'Audit & drop Creator Referral partners yielding <1 qualified lead/partner',
          owner: 'Nisha Rao',
          deadline: 'Week 5',
          campaignId: 'bet-4',
          priority: 'High',
        },
      },
    });
  } else if (bet4 && bet4.evaluation.status === 'CHANGE') {
    actions.push({
      id: 'act-bet4-change',
      type: 'CREATE_TASK',
      title: 'Fix Creator Referral Brief to Cross 3+ Leads/Partner (Bet 4)',
      description: `Bet 4 is at ${bet4.evaluation.metricValue} leads/partner (CHANGE band). Add task to tighten partner targeting brief so qualified leads reach ≥${state.thresholds.bet4ScaleLeadsPerPartner}/partner.`,
      impactLabel: 'Moves Bet 4 from CHANGE → SCALE',
      payload: {
        title: 'Refine Creator & E-cell referral brief and qualification rubric (Bet 4)',
        owner: 'Nisha Rao',
        deadline: 'Week 5',
        campaignId: 'bet-4',
        priority: 'Medium',
      },
    });
  }

  if (bet1 && bet1.evaluation.lowConfidence) {
    const needed = Math.max(0, state.thresholds.bet1MinSampleIntros - (bet1.signals.introsMade || 0));
    if (needed > 0) {
      actions.push({
        id: 'act-bet1-sample',
        type: 'CREATE_TASK',
        title: `Book ${needed} Warm Founder Intros to Hit 20-Intro Confidence Gate`,
        description: `Bet 1 shows ${bet1.evaluation.metricValue} (SCALE rate), but ${bet1.signals.introsMade}/${state.thresholds.bet1MinSampleIntros} intros is below full statistical confidence.`,
        impactLabel: `Validates Bet 1 SCALE signal at N≥${state.thresholds.bet1MinSampleIntros}`,
        payload: {
          title: `Source ${needed} additional warm founder intros via Founders Connect (reach N=${state.thresholds.bet1MinSampleIntros})`,
          owner: 'Riya Kapoor',
          deadline: 'Week 5',
          campaignId: 'bet-1',
          priority: 'High',
        },
      });
    }
  }

  if (bet2 && bet2.evaluation.status === 'CHANGE') {
    actions.push({
      id: 'act-bet2-cro',
      type: 'CREATE_TASK',
      title: 'Optimize Inbound Industry Page & Shorten Form (Bet 2)',
      description: `Bet 2 is at ${bet2.evaluation.metricValue} (CHANGE band: 2–5%). Rewrite industry pitch copy & trim form friction to exceed ${state.thresholds.bet2ScalePct}%.`,
      impactLabel: 'Targets 5%+ visitor-to-lead SCALE threshold',
      payload: {
        title: 'Rewrite Inbound industry deck hooks & reduce sponsor form fields (target 5%+)',
        owner: 'Kabir Shah',
        deadline: 'Week 5',
        campaignId: 'bet-2',
        priority: 'Medium',
      },
    });
  }

  return actions;
}

function detectBetMention(text) {
  const t = text.toLowerCase();
  if (t.includes('bet 1') || t.includes('bet-1') || t.includes('business') || t.includes('founder network') || t.includes('warm intro')) return 'bet-1';
  if (t.includes('bet 2') || t.includes('bet-2') || t.includes('inbound') || t.includes('landing page')) return 'bet-2';
  if (t.includes('bet 3') || t.includes('bet-3') || t.includes('reactivation') || t.includes('add-on') || t.includes('pipeline & revenue')) return 'bet-3';
  if (t.includes('bet 4') || t.includes('bet-4') || t.includes('creator') || t.includes('referral') || t.includes('partner')) return 'bet-4';
  if (t.includes('bet 5') || t.includes('bet-5') || t.includes('flagship') || t.includes('experiential')) return 'bet-5';
  return null;
}

function isUnsupportedQuestion(q) {
  const unanswerablePatterns = [
    'marketing budget of',
    "brand's budget",
    'sponsor budget',
    'internal budget',
    'company revenue',
    'valuation',
    'headcount',
    'competitor',
    'weather',
    'ticket price',
    'attendee registration',
    'footfall actual',
    'post-event roi',
    'instagram ctr',
    'click-through',
    'cpc',
    'cpm',
    'roas on meta',
    'ad spend on instagram',
    'bank balance',
    'utr number',
    'email address',
    'phone number',
    'contact email',
    'did beardo pay',
    'cash received in 2025',
    '2025 cash collected',
    'profit margin',
    'venue rent',
    'stage cost',
  ];

  if (unanswerablePatterns.some((kw) => q.includes(kw))) return true;

  // Catch "what is <brand>'s budget / revenue / team size" while allowing "acquisition budget"
  const asksAboutExternalBrandMetric =
    (q.includes('budget') || q.includes('revenue') || q.includes('profit') || q.includes('ctr') || q.includes('phone') || q.includes('email')) &&
    !q.includes('acquisition') &&
    !q.includes('campaign') &&
    !q.includes('reallocate') &&
    !q.includes('redeploy') &&
    !q.includes('reserve') &&
    !q.includes('1.4') &&
    !q.includes('cold email') &&
    !q.includes('brand discovery email');

  return asksAboutExternalBrandMetric;
}

function inferFollowUpContext(q, history = []) {
  const isFollowUp =
    q.length < 75 &&
    (q.includes('it') ||
      q.includes('that') ||
      q.includes('this') ||
      q.includes('them') ||
      q.includes('they') ||
      q.startsWith('why') ||
      q.startsWith('how much') ||
      q.startsWith('what about') ||
      q.startsWith('which deals') ||
      q.startsWith('who owns') ||
      q.startsWith('what should we do') ||
      q.startsWith('and ') ||
      q.startsWith('can we'));

  if (!isFollowUp || !Array.isArray(history) || history.length === 0) {
    return { isFollowUp: false, priorBetId: null, priorTopic: null };
  }

  const recentText = history
    .slice(-4)
    .map((m) => m.text || '')
    .join('\n')
    .toLowerCase();

  const priorBetId = detectBetMention(recentText);
  let priorTopic = null;
  if (recentText.includes('signed contracts vs') || recentText.includes('unpaid')) priorTopic = 'signed_cash_gap';
  else if (recentText.includes('bottleneck') || recentText.includes('conversion variance')) priorTopic = 'bottleneck';
  else if (recentText.includes('2025')) priorTopic = 'historical_2025';
  else if (recentText.includes('task')) priorTopic = 'tasks';
  else if (recentText.includes('scale / change / stop') || priorBetId) priorTopic = 'bet_audit';

  return { isFollowUp: true, priorBetId, priorTopic };
}

function formatSingleBetDeepDive(camp, state, analytics) {
  const betDeals = state.deals.filter((d) => d.campaignId === camp.id);
  const betTasks = state.tasks.filter((t) => t.campaignId === camp.id);
  const allActions = buildPendingActions(analytics, state);
  const matchingActions = allActions.filter((a) => {
    if (camp.id === 'bet-5' && a.id === 'act-redeploy-bet5') return true;
    if (camp.id === 'bet-4' && (a.id === 'act-bet4-stop' || a.id === 'act-bet4-change')) return true;
    if (camp.id === 'bet-1' && a.id === 'act-bet1-sample') return true;
    if (camp.id === 'bet-2' && a.id === 'act-bet2-cro') return true;
    if (camp.id === 'bet-3' && a.id === 'act-payment-sprint') return true;
    return false;
  });

  const dealLines = betDeals.length
    ? betDeals.map(
        (d) =>
          `- **${d.brandName}** (${d.industry}) — Stage: **${d.stage}** | Contract: ${formatINR(d.dealValue)} | Paid: ${formatINR(d.paidAmount || 0)} | Owner: ${d.owner}`
      )
    : ['- No deals currently linked to this strategy.'];

  return {
    text: [
      `### Bet ${camp.number}: ${camp.name} — Live Deep Dive`,
      `- **[DATA] Status & Rule Evaluation:** \`${camp.evaluation.status}\` (${camp.status}) · Signal: **${camp.evaluation.metricValue}**`,
      `- **[DATA] Confidence / Diagnostic:** ${camp.evaluation.confidenceNote}`,
      `- **[DATA] Budget & Yield:** Allocated **${formatINR(camp.budgetAllocated)}** · Spent **${formatINR(camp.budgetSpent)}** · Unspent **${formatINR(camp.unspentBudget)}** · Cash Collected **${formatINR(camp.cashCollected)}** (${camp.roiMultiple.toFixed(1)}× ROI)`,
      `- **[ASSUMPTION] Strategy Guardrail:** ICE **${camp.ice.score.toFixed(1)}** · Target ${camp.targetContribution} (${camp.baseSignedTarget} base deals) · ${camp.evaluation.recommendation}`,
      ``,
      `**Deals in Bet ${camp.number} (${betDeals.length}) [DATA]:**`,
      ...dealLines,
      ...(betTasks.length
        ? [
            ``,
            `**Linked Tasks (${betTasks.length}) [DATA]:**`,
            ...betTasks.map((t) => `- [${t.status}] ${t.title} (${t.owner}, ${t.deadline})`),
          ]
        : []),
    ].join('\n'),
    actions: matchingActions,
    mode: 'deterministic',
  };
}

/**
 * Deterministic client-side fallback analyst.
 * Supports multi-turn follow-ups via `history`, computes everything from live state tools,
 * separates DATA vs ASSUMPTION, and explicitly flags unanswerable questions.
 */
export function runLocalAnalyst(query, state, history = []) {
  const q = (query || '').toLowerCase().trim();
  const analytics = computeDashboardAnalytics(state);
  const {
    kpis,
    funnelStages,
    conversionBottleneck,
    expectedWeek4Prospects,
    prospectPaceGap,
    campaignStats,
    scenarios,
  } = analytics;
  const allActions = buildPendingActions(analytics, state);

  // 1. Strict uncertainty check: missing / unanswerable fields
  if (isUnsupportedQuestion(q)) {
    const mentions2025Cash = q.includes('2025') || q.includes('beardo');
    return {
      text: [
        `### Data Availability Check`,
        `**The data can't answer this.** That field is not recorded in the CampusX 2026 Growth Center database or the CampusFest 2025 historical dataset.`,
        ...(mentions2025Cash
          ? [
              `- **[DATA - 2025 Caveat]:** CampusFest 2025 records \`confirmed_value_inr\` (e.g., Beardo ₹2,00,000 confirmed) and \`support_type\` (cash vs. in_kind), **not bank-receipt cash collected** or payment settlement dates.`,
            ]
          : []),
        ``,
        `**What the database CAN answer [DATA]:**`,
        `- **2026 Live Deals (${state.deals.length}):** Brand, Industry, Bet (1–5), Stage, Contract Value (₹), Cash Paid (₹), Owner, and Notes — *not* the sponsor's internal marketing budget, valuation, ad CTR/CPC, or post-event ROI.`,
        `- **2026 Acquisition Budget:** Internal ₹1,40,000 budget across Bets 1–5 + Reserve (currently ${formatINR(kpis.totalSpent)} spent).`,
        `- **Tasks & Thresholds:** Live open/done tasks, owners, deadlines, and editable Scale/Change/Stop thresholds.`,
      ].join('\n'),
      actions: [],
      mode: 'deterministic',
    };
  }

  // 2. Check for specific Bet mention (direct or follow-up!)
  const directBetId = detectBetMention(q);
  const followUp = inferFollowUpContext(q, history);
  const targetBetId = directBetId || (followUp.isFollowUp ? followUp.priorBetId : null);

  if (
    targetBetId &&
    !q.includes('all 5') &&
    !q.includes('all bets') &&
    !q.includes('weekly growth review') &&
    !q.includes('audit scale')
  ) {
    const camp = campaignStats.find((c) => c.id === targetBetId);
    if (camp) {
      return formatSingleBetDeepDive(camp, state, analytics);
    }
  }

  // 3. Check if user asks about a specific brand in 2026 deals or 2025 top examples
  const matchedDeal = state.deals.find((d) => q.includes(d.brandName.toLowerCase().split(' ')[0]));
  if (matchedDeal && !q.includes('signed vs')) {
    const camp = campaignStats.find((c) => c.id === matchedDeal.campaignId);
    const unpaid = Math.max(0, matchedDeal.dealValue - (matchedDeal.paidAmount || 0));
    return {
      text: [
        `### Sponsor Record: ${matchedDeal.brandName} [DATA]`,
        `- **Industry & Owner:** ${matchedDeal.industry} · Owner: **${matchedDeal.owner}**`,
        `- **Strategy:** Bet ${camp?.number} (${camp?.shortName})`,
        `- **Stage:** **${matchedDeal.stage}**`,
        `- **Contract Value:** ${formatINR(matchedDeal.dealValue)} · **Cash Paid:** ${formatINR(matchedDeal.paidAmount || 0)} · **Unpaid Balance:** ${formatINR(unpaid)}`,
        `- **Notes:** ${matchedDeal.notes || 'None recorded.'}`,
        ``,
        `*(Note: Internal brand marketing budgets or external ROI are not stored in this table.)*`,
      ].join('\n'),
      actions: unpaid > 0 ? allActions.filter((a) => a.id === 'act-payment-sprint') : [],
      mode: 'deterministic',
    };
  }

  // 4. Industry or Owner breakdown queries
  const mentionedIndustry = INDUSTRIES.find((ind) => q.includes(ind.toLowerCase()));
  if (q.includes('industry') || q.includes('industries') || mentionedIndustry) {
    const rows = INDUSTRIES.map((ind) => {
      const list = state.deals.filter((d) => d.industry === ind);
      const signedVal = list
        .filter((d) => ['Signed', 'Paid'].includes(d.stage))
        .reduce((s, d) => s + d.dealValue, 0);
      const cash = list.reduce((s, d) => s + (d.paidAmount || 0), 0);
      return `- **${ind}:** ${list.length} deals · Signed Value ${formatINR(signedVal)} · **Cash Paid ${formatINR(cash)}**`;
    });
    return {
      text: [
        `### 2026 Pipeline Breakdown by Industry [DATA]`,
        ...rows,
      ].join('\n'),
      actions: [],
      mode: 'deterministic',
    };
  }

  if (q.includes('owner') || q.includes('riya') || q.includes('kabir') || q.includes('nisha')) {
    const owners = [...new Set(state.deals.map((d) => d.owner))];
    const rows = owners.map((own) => {
      const list = state.deals.filter((d) => d.owner === own);
      const cash = list.reduce((s, d) => s + (d.paidAmount || 0), 0);
      const unpaid = list
        .filter((d) => ['Signed', 'Paid'].includes(d.stage))
        .reduce((s, d) => s + Math.max(0, d.dealValue - (d.paidAmount || 0)), 0);
      const openTasks = state.tasks.filter((t) => t.owner === own && t.status !== 'Done').length;
      return `- **${own}:** ${list.length} deals · Cash Collected **${formatINR(cash)}** · Unpaid **${formatINR(unpaid)}** · Open Tasks: **${openTasks}**`;
    });
    return {
      text: [
        `### 2026 Performance by Deal Owner [DATA]`,
        ...rows,
      ].join('\n'),
      actions: [],
      mode: 'deterministic',
    };
  }

  // 5. Tasks & Audit Log queries
  if (q.includes('task') || q.includes('action item') || q.includes('audit') || (followUp.isFollowUp && followUp.priorTopic === 'tasks')) {
    const openTasks = state.tasks.filter((t) => t.status !== 'Done');
    return {
      text: [
        `### Live Execution Tasks & Audit Summary [DATA]`,
        `- **Open / In-Progress Tasks:** ${openTasks.length} of ${state.tasks.length} total`,
        ...state.tasks.map(
          (t) => `- **[${t.status}]** ${t.title} — *${t.owner}* (${t.deadline}, ${t.campaignId.toUpperCase()})`
        ),
        ``,
        `**Recent Audit Log:**`,
        ...(state.auditLog || []).slice(0, 4).map((l) => `- \`${l.timestamp}\` **${l.action}:** ${l.detail}`),
      ].join('\n'),
      actions: allActions.slice(0, 2),
      mode: 'deterministic',
    };
  }

  // 6. Signed vs Cash Gap Audit (direct or follow-up)
  if (
    (q.includes('signed') && (q.includes('cash') || q.includes('paid') || q.includes('gap') || q.includes('unpaid'))) ||
    q.includes('who owes') ||
    q.includes('outstanding') ||
    (followUp.isFollowUp && followUp.priorTopic === 'signed_cash_gap')
  ) {
    const unpaidDeals = state.deals.filter(
      (d) => ['Signed', 'Paid'].includes(d.stage) && d.dealValue - (d.paidAmount || 0) > 0
    );
    const dealLines = unpaidDeals.length
      ? unpaidDeals.map(
          (d) =>
            `- **${d.brandName}** (${d.industry}, Bet ${d.campaignId.replace('bet-', '')}): Signed ${formatINR(d.dealValue)} · Paid ${formatINR(d.paidAmount || 0)} · **Unpaid ${formatINR(d.dealValue - (d.paidAmount || 0))}**`
        )
      : ['- No unpaid balances remaining on signed deals!'];

    return {
      text: [
        `### Audit: Signed Contracts vs. Verified Cash Collected`,
        `Per the North-Star rule, **only cash received before CampusX opens counts toward targets** (${EVENT_META.paymentDeadlineLabel}).`,
        ``,
        `- **[DATA] Verified Cash Collected:** **${formatINR(kpis.cashCollected)}** (${formatINR(kpis.cashCollected, true)}) across ${kpis.payingCount} paying sponsors — **${((kpis.cashCollected / EVENT_META.baseTarget) * 100).toFixed(1)}%** of ₹20.0L Base Target (${formatINR(kpis.baseGap)} remaining).`,
        `- **[DATA] Signed Contract Value (Total):** **${formatINR(kpis.signedContractValue)}** (${kpis.signedCount} signed deals).`,
        `- **[DATA] Signed but Unpaid (At-Risk):** **${formatINR(kpis.outstandingPayments)}** (${(100 - kpis.signedToPaidValueRate).toFixed(1)}% uncollected).`,
        `- **[ASSUMPTION] Target Realization:** Base assumes **${state.assumptions.baseRealizationPct}%** realization (${state.assumptions.downsideRealizationPct}% Downside = ₹16.8L; ${state.assumptions.stretchRealizationPct}% Stretch = ₹32.4L). Live cash realization is **${kpis.signedToPaidValueRate.toFixed(1)}%**, which is **${(kpis.signedToPaidValueRate - state.assumptions.baseRealizationPct).toFixed(1)} pts** vs. Base assumption.`,
        `- **[DATA - 2025 Baseline]:** CampusFest 2025 reported ₹22.4L *confirmed* value (incl. ₹2.4L in-kind), NOT verified cash receipts.`,
        ``,
        `**Unpaid / Partially Paid Signed Deals [DATA]:**`,
        ...dealLines,
      ].join('\n'),
      actions: allActions.filter((a) => a.id === 'act-payment-sprint'),
      mode: 'deterministic',
    };
  }

  // 7. Scale / Change / Stop Audit
  if (
    q.includes('scale') ||
    q.includes('change') ||
    q.includes('stop') ||
    q.includes('rule') ||
    q.includes('bet') ||
    q.includes('budget') ||
    q.includes('redeploy') ||
    q.includes('reallocate')
  ) {
    const betLines = campaignStats.map((c) => {
      const confTag = c.evaluation.lowConfidence ? ` ⚠️ *${c.evaluation.confidenceNote}*` : '';
      return `- **Bet ${c.number} — ${c.shortName}:** \`${c.evaluation.status}\` | Signal: **${c.evaluation.metricValue}** | Spend: ${formatINR(c.budgetSpent)}/${formatINR(c.budgetAllocated)} | Cash: ${formatINR(c.cashCollected)}${confTag}\n  → *Action:* ${c.evaluation.recommendation}`;
    });

    const relevantActions = allActions.filter((a) =>
      ['act-redeploy-bet5', 'act-bet4-stop', 'act-bet4-change', 'act-bet1-sample', 'act-bet2-cro'].includes(a.id)
    );

    return {
      text: [
        `### Scale / Change / Stop Threshold Audit (Live Signals)`,
        `Evaluated against your live Week ${EVENT_META.currentWeek} thresholds:`,
        ``,
        ...betLines,
        ``,
        `- **[DATA] Acquisition Budget:** ${formatINR(kpis.totalSpent)} spent of ${formatINR(kpis.totalAllocatedWithReserve)} (${kpis.budgetUtilizationPct.toFixed(1)}% utilized; Reserve: ${formatINR(kpis.budgetReserve)}).`,
        `- **[ASSUMPTION] Thresholds:** All Scale/Change/Stop cutoffs are management guardrails, editable in Campaign Controls.`,
      ].join('\n'),
      actions: relevantActions.slice(0, 3),
      mode: 'deterministic',
    };
  }

  // 8. Biggest Funnel Bottleneck (direct or follow-up)
  if (
    q.includes('bottleneck') ||
    q.includes('funnel') ||
    q.includes('drop') ||
    q.includes('gap') ||
    q.includes('stage') ||
    (followUp.isFollowUp && followUp.priorTopic === 'bottleneck')
  ) {
    const stageLines = funnelStages.map(
      (s) =>
        `- **${s.stage}:** **${s.actualRate}%** (${s.actualCount}/${s.fromCount}) vs. [ASSUMPTION] **${s.targetLabel}** target (${s.gapPct >= 0 ? `+${s.gapPct}%` : `${s.gapPct}%`} variance)`
    );

    return {
      text: [
        `### Funnel Bottleneck & Target Gap Diagnosis`,
        `**1. Biggest Conversion Bottleneck [DATA vs. ASSUMPTION]:**`,
        `- **${conversionBottleneck.stage}** has the worst conversion variance: **${conversionBottleneck.actualRate}%** live vs. **${conversionBottleneck.targetLabel}** planning assumption (**${conversionBottleneck.gapPct}%** gap).`,
        `- Specifically, ${formatINR(kpis.outstandingPayments)} of signed value is still unpaid before the ${EVENT_META.paymentDeadlineLabel} cutoff.`,
        ``,
        `**2. Biggest Volume Pace Gap to ₹20.0L Base / ₹32.4L Stretch:**`,
        `- **[DATA] Top-of-Funnel Volume:** Only **${kpis.prospectsCount} Prospects** logged vs. **${state.assumptions.baseFunnelTargets.prospects}** Base target (**${expectedWeek4Prospects}** expected by Week ${EVENT_META.currentWeek} linear pace → **${prospectPaceGap} prospect deficit**).`,
        `- **Root Cause [DATA]:** 2025 showed 96% close rate on relationship/inbound *opportunities*, meaning lead volume—not closing pitch—is the true scaling constraint, while ₹45K (32% of budget) sits in Flagship (0 serious negotiations).`,
        ``,
        `**Stage-by-Stage Comparison:**`,
        ...stageLines,
      ].join('\n'),
      actions: allActions.slice(0, 2),
      mode: 'deterministic',
    };
  }

  // 9. Historical 2025 comparison
  if (
    q.includes('2025') ||
    q.includes('historical') ||
    q.includes('baseline') ||
    q.includes('cold email') ||
    q.includes('linkedin') ||
    (followUp.isFollowUp && followUp.priorTopic === 'historical_2025')
  ) {
    return {
      text: [
        `### CampusFest 2025 Historical Evidence vs. 2026 Assumptions`,
        `- **[DATA - 2025]:** ${HISTORICAL_2025.brandsResearched} researched → ${HISTORICAL_2025.qualifiedBrands} qualified → ${HISTORICAL_2025.opportunities} opportunities → **${HISTORICAL_2025.confirmedPartnerships} confirmed (${HISTORICAL_2025.overallCloseRatePct}%)** totaling **${formatINR(HISTORICAL_2025.confirmedValue, true)} confirmed value** (avg ${formatINR(HISTORICAL_2025.avgDealValue)}/deal, median ${HISTORICAL_2025.medianDaysToConfirm} days to confirm).`,
        `- **[DATA - 2025 Channel Split]:** Warm Intros (8/9, ₹7.85L), Creator Referrals (9/9, ₹7.85L), Partner Interest Form (7/7, ₹6.70L). **Brand Discovery Email (0/11), LinkedIn (0/12), Past Revival (0/10) = 0 of 33.**`,
        `- **[DATA Caveat]:** ₹22.4L in 2025 is *confirmed value* (including ₹2.4L in-kind), NOT verified cash collected.`,
        `- **[ASSUMPTION - 2026]:** Base ₹20.0L (20 paying × ₹1.0L at 83.3% realization), Downside ₹16.8L (70% realization), and Stretch ₹32.4L (27 paying × ₹1.2L at 90% realization) are management planning assumptions.`,
      ].join('\n'),
      actions: [],
      mode: 'deterministic',
    };
  }

  // 10. Projection / Scenario questions
  if (q.includes('downside') || q.includes('stretch') || q.includes('forecast') || q.includes('projection') || q.includes('scenario')) {
    return {
      text: [
        `### Cash Projection Scenarios (Downside / Base / Stretch)`,
        `- **[DATA] Current Verified Cash:** ${formatINR(kpis.cashCollected)} (+ ${formatINR(kpis.outstandingPayments)} Signed Unpaid + ${formatINR(analytics.openPipelineValue)} Open Pipeline).`,
        `- **[ASSUMPTION] Downside (${scenarios.downside.realizationPct}% realization):** Model target **${formatINR(scenarios.downside.targetCash, true)}** · Pipeline projection **${formatINR(scenarios.downside.projectedTotalCash, true)}**.`,
        `- **[ASSUMPTION] Base (${scenarios.base.realizationPct}% realization):** Model target **${formatINR(scenarios.base.targetCash, true)}** · Pipeline projection **${formatINR(scenarios.base.projectedTotalCash, true)}**.`,
        `- **[ASSUMPTION] Stretch (${scenarios.stretch.realizationPct}% realization):** Model target **${formatINR(scenarios.stretch.targetCash, true)}** · Pipeline projection **${formatINR(scenarios.stretch.projectedTotalCash, true)}**.`,
      ].join('\n'),
      actions: allActions.slice(0, 2),
      mode: 'deterministic',
    };
  }

  // 11. Default: Weekly Growth Review (Executive Summary)
  const scaleList = campaignStats.filter((c) => c.evaluation.status === 'SCALE').map((c) => `Bet ${c.number} (${c.shortName})`);
  const changeList = campaignStats.filter((c) => c.evaluation.status === 'CHANGE').map((c) => `Bet ${c.number} (${c.shortName})`);
  const stopList = campaignStats.filter((c) => c.evaluation.status === 'STOP').map((c) => `Bet ${c.number} (${c.shortName})`);

  return {
    text: [
      `### Week ${EVENT_META.currentWeek} Executive Growth Review`,
      `- **[DATA] North-Star Progress:** **${formatINR(kpis.cashCollected)}** verified cash collected (**${((kpis.cashCollected / EVENT_META.baseTarget) * 100).toFixed(1)}%** of ₹20.0L Base; gap: **${formatINR(kpis.baseGap)}**). **${formatINR(kpis.outstandingPayments)}** sits in Signed-Unpaid contracts.`,
      `- **[DATA] Biggest Funnel Gap:** **${conversionBottleneck.stage}** (${conversionBottleneck.actualRate}% vs. [ASSUMPTION] ${conversionBottleneck.targetLabel}) and top-of-funnel volume (**${kpis.prospectsCount}** prospects vs. **${expectedWeek4Prospects}** Week-4 pace).`,
      `- **[DATA] Bet Rule Signals:**`,
      `  - **SCALE:** ${scaleList.length ? scaleList.join(', ') : 'None'} ${campaignStats.find((c) => c.id === 'bet-1')?.evaluation.lowConfidence ? '*(Bet 1 has <20 intros — low sample confidence)*' : ''}`,
      `  - **CHANGE:** ${changeList.length ? changeList.join(', ') : 'None'}`,
      `  - **STOP:** ${stopList.length ? stopList.join(', ') : 'None'}`,
      `- **[ASSUMPTION] Scenario Targets:** Downside ₹16.8L (70%) · Base ₹20.0L (83.3%) · Stretch ₹32.4L (90%).`,
      ``,
      `Review the recommended actions below and click **Confirm & Execute** to apply changes to the database.`,
    ].join('\n'),
    actions: allActions.slice(0, 3),
    mode: 'deterministic',
  };
}
