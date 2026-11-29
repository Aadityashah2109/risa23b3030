import { EVENT_META, INITIAL_ASSUMPTIONS, INITIAL_THRESHOLDS } from '../data/seedData.js';
import { formatINR } from './formatters.js';

export function evaluateCampaignRule(campaign, thresholds = INITIAL_THRESHOLDS) {
  const s = campaign.signals || {};

  switch (campaign.id) {
    case 'bet-1': {
      const intros = Number(s.introsMade) || 0;
      const meetings = Number(s.meetingsBooked) || 0;
      const rate = intros > 0 ? (meetings / intros) * 100 : 0;
      const minN = thresholds.bet1MinSampleIntros;

      if (intros === 0) {
        return {
          status: 'INSUFFICIENT DATA',
          metricLabel: 'Intro → Meeting',
          metricValue: '0.0% (0/0)',
          numericValue: 0,
          lowConfidence: true,
          confidenceNote: `0 of ${minN} intros logged — insufficient data.`,
          recommendation: 'Log warm intros and meetings within 7 days.',
        };
      }

      const lowConfidence = intros < minN;
      const confidenceNote = lowConfidence
        ? `Low sample size: ${intros}/${minN} intros (needs ${minN}+ intros for full confidence)`
        : `Confidence threshold met (${intros}/${minN}+ intros)`;

      if (rate >= thresholds.bet1ScalePct) {
        return {
          status: 'SCALE',
          metricLabel: 'Intro → Meeting',
          metricValue: `${rate.toFixed(1)}% (${meetings}/${intros})`,
          numericValue: rate,
          lowConfidence,
          confidenceNote,
          recommendation: lowConfidence
            ? 'Trending SCALE (30%+); book remaining intros to reach 20-intro confidence while adding roundtables.'
            : 'Add Founders & Brands Connect roundtables and expand alumni introducers.',
        };
      }
      if (rate >= thresholds.bet1ChangeMinPct) {
        return {
          status: 'CHANGE',
          metricLabel: 'Intro → Meeting',
          metricValue: `${rate.toFixed(1)}% (${meetings}/${intros})`,
          numericValue: rate,
          lowConfidence,
          confidenceNote,
          recommendation: 'Refine target list and founder pitch deck before expanding roundtables.',
        };
      }
      if (intros >= minN) {
        return {
          status: 'STOP',
          metricLabel: 'Intro → Meeting',
          metricValue: `${rate.toFixed(1)}% (${meetings}/${intros})`,
          numericValue: rate,
          lowConfidence: false,
          confidenceNote,
          recommendation: 'Below 15% after 20+ intros — pause and reallocate unspent budget to #2 / #4.',
        };
      }
      return {
        status: 'CHANGE',
        metricLabel: 'Intro → Meeting',
        metricValue: `${rate.toFixed(1)}% (${meetings}/${intros})`,
        numericValue: rate,
        lowConfidence: true,
        confidenceNote: `${confidenceNote}; below 15% stop threshold is gated at ${minN} intros.`,
        recommendation: 'Refine warm intro pitch immediately; stop if still <15% at 20 intros.',
      };
    }

    case 'bet-2': {
      const visits = Number(s.pageVisits) || 0;
      const starts = Number(s.formStarts) || 0;
      const leads = Number(s.leadsGenerated) || 0;
      const rate = visits > 0 ? (leads / visits) * 100 : 0;

      if (visits < 50) {
        return {
          status: 'INSUFFICIENT DATA',
          metricLabel: 'Visitor → Lead',
          metricValue: `${rate.toFixed(1)}% (${leads}/${visits})`,
          numericValue: rate,
          lowConfidence: true,
          confidenceNote: `Only ${visits} visits logged (need 50+ visits to evaluate).`,
          recommendation: 'Route initial partner traffic to landing page.',
        };
      }
      if (rate >= thresholds.bet2ScalePct) {
        return {
          status: 'SCALE',
          metricLabel: 'Visitor → Lead',
          metricValue: `${rate.toFixed(1)}% (${leads}/${visits})`,
          numericValue: rate,
          lowConfidence: false,
          confidenceNote: `${starts} form starts (${((starts / visits) * 100).toFixed(1)}% start rate)`,
          recommendation: 'Drive more qualified traffic to industry landing pages.',
        };
      }
      if (rate >= thresholds.bet2ChangeMinPct) {
        return {
          status: 'CHANGE',
          metricLabel: 'Visitor → Lead',
          metricValue: `${rate.toFixed(1)}% (${leads}/${visits})`,
          numericValue: rate,
          lowConfidence: false,
          confidenceNote: `${starts} form starts → ${leads} completed leads`,
          recommendation: 'Rewrite industry pitch & shorten sponsor interest form to cross 5%.',
        };
      }
      return {
        status: 'STOP',
        metricLabel: 'Visitor → Lead',
        metricValue: `${rate.toFixed(1)}% (${leads}/${visits})`,
        numericValue: rate,
        lowConfidence: false,
        confidenceNote: `Conversion below ${thresholds.bet2ChangeMinPct}% threshold`,
        recommendation: 'Rebuild landing page value proposition and sponsorship tiers.',
      };
    }

    case 'bet-3': {
      const contacted = Number(s.dormantContacted) || 0;
      const replies = Number(s.repliesReceived) || 0;
      const addons = Number(s.addonsSold) || 0;
      const replyRate = contacted > 0 ? (replies / contacted) * 100 : 0;

      if (contacted < 5) {
        return {
          status: 'INSUFFICIENT DATA',
          metricLabel: 'Reply & Add-on Uptake',
          metricValue: `${replyRate.toFixed(1)}% (${replies}/${contacted})`,
          numericValue: replyRate,
          lowConfidence: true,
          confidenceNote: `Only ${contacted} leads contacted so far.`,
          recommendation: 'Contact initial dormant & signed-unpaid cohort.',
        };
      }
      if (replyRate >= thresholds.bet3ScaleReplyPct && addons >= thresholds.bet3ScaleMinAddons) {
        return {
          status: 'SCALE',
          metricLabel: 'Reply & Add-on Uptake',
          metricValue: `${replyRate.toFixed(1)}% · ${addons} add-ons`,
          numericValue: replyRate,
          lowConfidence: false,
          confidenceNote: `${replies} replies from ${contacted} leads + ${addons} add-ons sold`,
          recommendation: 'Reply & payment conversion improving — extend add-ons & advance sprints to more leads.',
        };
      }
      if (replyRate < thresholds.bet3StopReplyPct && contacted >= thresholds.bet3StopMinContacted) {
        return {
          status: 'STOP',
          metricLabel: 'Reply & Add-on Uptake',
          metricValue: `${replyRate.toFixed(1)}% · ${addons} add-ons`,
          numericValue: replyRate,
          lowConfidence: false,
          confidenceNote: `Low reply rate after ${contacted} contacts`,
          recommendation: 'Repeated unresponsive/low-fit leads — close them and focus on payment collection.',
        };
      }
      return {
        status: 'CHANGE',
        metricLabel: 'Reply & Add-on Uptake',
        metricValue: `${replyRate.toFixed(1)}% · ${addons} add-ons`,
        numericValue: replyRate,
        lowConfidence: false,
        confidenceNote: `${replies}/${contacted} replies, ${addons} add-ons sold`,
        recommendation: 'Conversion flat — test workshop/content add-on bundles and follow-up cadence.',
      };
    }

    case 'bet-4': {
      const partners = Number(s.activePartners) || 0;
      const links = Number(s.referralLinksActivated) || 0;
      const leads = Number(s.qualifiedLeads) || 0;
      const leadsPerPartner = partners > 0 ? leads / partners : 0;

      if (partners === 0) {
        return {
          status: 'INSUFFICIENT DATA',
          metricLabel: 'Leads / Partner',
          metricValue: '0.0 / partner',
          numericValue: 0,
          lowConfidence: true,
          confidenceNote: 'No active referral partners logged yet.',
          recommendation: 'Onboard initial creators, student scouts, and E-cell leads.',
        };
      }
      if (leadsPerPartner >= thresholds.bet4ScaleLeadsPerPartner) {
        return {
          status: 'SCALE',
          metricLabel: 'Leads / Partner',
          metricValue: `${leadsPerPartner.toFixed(2)} (${leads}/${partners})`,
          numericValue: leadsPerPartner,
          lowConfidence: false,
          confidenceNote: `${links} referral links activated`,
          recommendation: 'Recruit more creators/E-cells and lift performance-linked incentives.',
        };
      }
      if (leadsPerPartner >= thresholds.bet4ChangeMinLeadsPerPartner) {
        return {
          status: 'CHANGE',
          metricLabel: 'Leads / Partner',
          metricValue: `${leadsPerPartner.toFixed(2)} (${leads}/${partners})`,
          numericValue: leadsPerPartner,
          lowConfidence: false,
          confidenceNote: `${links} links activated · need ${thresholds.bet4ScaleLeadsPerPartner}+ leads/partner to SCALE`,
          recommendation: 'Tighten partner brief and industry targeting; pay incentives on qualified leads only.',
        };
      }
      return {
        status: 'STOP',
        metricLabel: 'Leads / Partner',
        metricValue: `${leadsPerPartner.toFixed(2)} (${leads}/${partners})`,
        numericValue: leadsPerPartner,
        lowConfidence: false,
        confidenceNote: `Below 1 qualified lead per active partner`,
        recommendation: 'Drop underperforming partners and pause flat incentives immediately.',
      };
    }

    case 'bet-5': {
      const pitches = Number(s.pitchesSent) || 0;
      const decks = Number(s.deckRequests) || 0;
      const serious = Number(s.seriousNegotiations) || 0;

      if (pitches === 0) {
        return {
          status: 'INSUFFICIENT DATA',
          metricLabel: 'Serious Negotiations',
          metricValue: '0 / 5 pitches',
          numericValue: 0,
          lowConfidence: true,
          confidenceNote: 'No flagship pitches sent yet.',
          recommendation: 'Send up to 5 targeted flagship pitches.',
        };
      }
      if (serious >= thresholds.bet5ScaleMinSerious) {
        return {
          status: 'SCALE',
          metricLabel: 'Serious Negotiations',
          metricValue: `${serious} / ${pitches} pitches`,
          numericValue: serious,
          lowConfidence: false,
          confidenceNote: `${decks} deck requests converted to ${serious} budget-holder negotiations`,
          recommendation: 'Add selective flagship pitches & allocate executive closing bandwidth.',
        };
      }
      if (pitches >= thresholds.bet5PitchCap && serious === 0) {
        return {
          status: 'STOP',
          metricLabel: 'Serious Negotiations',
          metricValue: `${serious} / ${pitches} pitches`,
          numericValue: serious,
          lowConfidence: false,
          confidenceNote: `Hit ${thresholds.bet5PitchCap}-pitch cap with 0 serious negotiations (${decks} deck requests stalled)`,
          recommendation: `STOP Flagship expansion & redeploy unspent budget (${formatINR(Math.max(0, campaign.budgetAllocated - campaign.budgetSpent))}) to Bets #1, #2, #4 or Reserve.`,
        };
      }
      if (serious >= thresholds.bet5ChangeMinSerious) {
        return {
          status: 'CHANGE',
          metricLabel: 'Serious Negotiations',
          metricValue: `${serious} / ${pitches} pitches`,
          numericValue: serious,
          lowConfidence: false,
          confidenceNote: `${decks} deck requests · ${serious} serious negotiation(s)`,
          recommendation: 'Repackage flagship benefits into modular FounderX / Hackathon tiers.',
        };
      }
      return {
        status: 'CHANGE',
        metricLabel: 'Serious Negotiations',
        metricValue: `${serious} / ${pitches} pitches`,
        numericValue: serious,
        lowConfidence: true,
        confidenceNote: `${pitches} of ${thresholds.bet5PitchCap} pitch cap used`,
        recommendation: 'Repackage flagship pitch before reaching the 5-pitch stop gate.',
      };
    }

    default:
      return {
        status: 'INSUFFICIENT DATA',
        metricLabel: 'Signal',
        metricValue: '—',
        numericValue: 0,
        lowConfidence: true,
        confidenceNote: '',
        recommendation: '',
      };
  }
}

export function computeDashboardAnalytics(state) {
  const {
    campaigns = [],
    deals = [],
    assumptions = INITIAL_ASSUMPTIONS,
    thresholds = INITIAL_THRESHOLDS,
    budgetReserve = 0,
  } = state;

  // Stage counts (cumulative progression through funnel)
  const prospectsCount = deals.length;
  const conversationsCount = deals.filter((d) =>
    ['Conversation', 'Proposal', 'Signed', 'Paid'].includes(d.stage)
  ).length;
  const proposalsCount = deals.filter((d) =>
    ['Proposal', 'Signed', 'Paid'].includes(d.stage)
  ).length;
  const signedDeals = deals.filter((d) => ['Signed', 'Paid'].includes(d.stage));
  const signedCount = signedDeals.length;
  const payingDeals = deals.filter((d) => (Number(d.paidAmount) || 0) > 0);
  const payingCount = payingDeals.length;

  // Cash vs Signed Contract separation (North-Star: ONLY paid cash counts)
  const cashCollected = deals.reduce((sum, d) => sum + (Number(d.paidAmount) || 0), 0);
  const signedContractValue = signedDeals.reduce(
    (sum, d) => sum + (Number(d.dealValue) || 0),
    0
  );
  const outstandingPayments = signedDeals.reduce(
    (sum, d) => sum + Math.max(0, (Number(d.dealValue) || 0) - (Number(d.paidAmount) || 0)),
    0
  );

  // Deal values & conversion
  const avgSignedDealValue = signedCount > 0 ? signedContractValue / signedCount : 0;
  const avgRealizedCashDeal = payingCount > 0 ? cashCollected / payingCount : 0;
  const campaignConversionPct = prospectsCount > 0 ? (signedCount / prospectsCount) * 100 : 0;

  // Budget & Efficiency
  const totalAllocatedToCampaigns = campaigns.reduce(
    (sum, c) => sum + (Number(c.budgetAllocated) || 0),
    0
  );
  const totalAllocatedWithReserve = totalAllocatedToCampaigns + (Number(budgetReserve) || 0);
  const totalSpent = campaigns.reduce((sum, c) => sum + (Number(c.budgetSpent) || 0), 0);
  const budgetUtilizationPct =
    totalAllocatedWithReserve > 0 ? (totalSpent / totalAllocatedWithReserve) * 100 : 0;
  const costPerQualifiedSponsor =
    conversationsCount > 0 ? totalSpent / conversationsCount : 0;
  const costPerSignedSponsor = signedCount > 0 ? totalSpent / signedCount : 0;

  // Stage-to-Stage Conversion Rates vs 2026 Planning Assumptions
  const prospectToConvRate =
    prospectsCount > 0 ? (conversationsCount / prospectsCount) * 100 : 0;
  const convToPropRate =
    conversationsCount > 0 ? (proposalsCount / conversationsCount) * 100 : 0;
  const propToSignedRate = proposalsCount > 0 ? (signedCount / proposalsCount) * 100 : 0;
  const signedToPaidValueRate =
    signedContractValue > 0 ? (cashCollected / signedContractValue) * 100 : 0;
  const signedToPaidCountRate = signedCount > 0 ? (payingCount / signedCount) * 100 : 0;

  const funnelStages = [
    {
      key: 'prospectToConv',
      stage: 'Prospect → Conv',
      actualCount: conversationsCount,
      fromCount: prospectsCount,
      actualRate: Number(prospectToConvRate.toFixed(1)),
      targetRate: assumptions.prospectToConvTarget,
      targetLabel: `${assumptions.prospectToConvTarget}%`,
      gapPct: Number((prospectToConvRate - assumptions.prospectToConvTarget).toFixed(1)),
      baseVolumeTarget: assumptions.baseFunnelTargets.conversations,
    },
    {
      key: 'convToProp',
      stage: 'Conv → Proposal',
      actualCount: proposalsCount,
      fromCount: conversationsCount,
      actualRate: Number(convToPropRate.toFixed(1)),
      targetRate: assumptions.convToPropBaseTarget,
      targetLabel: `${assumptions.convToPropBaseTarget}–${assumptions.convToPropStretchTarget}%`,
      gapPct: Number((convToPropRate - assumptions.convToPropBaseTarget).toFixed(1)),
      baseVolumeTarget: assumptions.baseFunnelTargets.proposals,
    },
    {
      key: 'propToSigned',
      stage: 'Proposal → Signed',
      actualCount: signedCount,
      fromCount: proposalsCount,
      actualRate: Number(propToSignedRate.toFixed(1)),
      targetRate: assumptions.propToSignedBaseTarget,
      targetLabel: `${assumptions.propToSignedStretchTarget}–${assumptions.propToSignedBaseTarget}%`,
      gapPct: Number((propToSignedRate - assumptions.propToSignedBaseTarget).toFixed(1)),
      baseVolumeTarget: assumptions.baseFunnelTargets.signed,
    },
    {
      key: 'signedToPaid',
      stage: 'Signed → Paid (Cash)',
      actualCount: payingCount,
      fromCount: signedCount,
      actualRate: Number(signedToPaidValueRate.toFixed(1)),
      targetRate: assumptions.baseRealizationPct,
      targetLabel: `${assumptions.baseRealizationPct.toFixed(0)}–${assumptions.stretchRealizationPct}%`,
      gapPct: Number((signedToPaidValueRate - assumptions.baseRealizationPct).toFixed(1)),
      baseVolumeTarget: assumptions.baseFunnelTargets.paying,
    },
  ];

  // Find bottleneck stage (worst conversion gap vs assumption, plus volume pace gap)
  const conversionBottleneck = [...funnelStages].sort((a, b) => a.gapPct - b.gapPct)[0];

  const weekFraction = EVENT_META.currentWeek / EVENT_META.totalWeeks; // 4/12 = 33.3%
  const expectedWeek4Prospects = Math.round(
    assumptions.baseFunnelTargets.prospects * weekFraction
  ); // 80
  const prospectPaceGap = prospectsCount - expectedWeek4Prospects;

  // Per-campaign enriched stats
  const campaignStats = campaigns.map((c) => {
    const campDeals = deals.filter((d) => d.campaignId === c.id);
    const campSigned = campDeals.filter((d) => ['Signed', 'Paid'].includes(d.stage));
    const campSignedValue = campSigned.reduce(
      (sum, d) => sum + (Number(d.dealValue) || 0),
      0
    );
    const campCash = campDeals.reduce((sum, d) => sum + (Number(d.paidAmount) || 0), 0);
    const campOutstanding = Math.max(0, campSignedValue - campCash);
    const campQualified = campDeals.filter((d) =>
      ['Conversation', 'Proposal', 'Signed', 'Paid'].includes(d.stage)
    ).length;
    const roiMultiple = c.budgetSpent > 0 ? campCash / c.budgetSpent : 0;
    const evaluation = evaluateCampaignRule(c, thresholds);

    return {
      ...c,
      dealCount: campDeals.length,
      qualifiedCount: campQualified,
      signedCount: campSigned.length,
      signedValue: campSignedValue,
      cashCollected: campCash,
      outstandingPayments: campOutstanding,
      unspentBudget: Math.max(0, (Number(c.budgetAllocated) || 0) - (Number(c.budgetSpent) || 0)),
      roiMultiple,
      evaluation,
    };
  });

  // Scenario Projections (Downside 70%, Base 83.3%, Stretch 90%)
  const openPipelineValue = deals
    .filter((d) => ['Prospect', 'Conversation', 'Proposal'].includes(d.stage))
    .reduce((sum, d) => sum + (Number(d.dealValue) || 0), 0);

  const scenarios = {
    downside: {
      key: 'downside',
      label: 'Downside (70% Realization)',
      realizationPct: assumptions.downsideRealizationPct,
      signedDealsTarget: assumptions.baseFunnelTargets.signed,
      avgDeal: assumptions.baseAvgDealSize,
      targetCash: Math.round(
        assumptions.baseFunnelTargets.signed *
          assumptions.baseAvgDealSize *
          (assumptions.downsideRealizationPct / 100)
      ), // ₹16.8L
      projectedTotalCash: Math.round(
        cashCollected +
          outstandingPayments * (assumptions.downsideRealizationPct / 100) +
          openPipelineValue * 0.25 * (assumptions.downsideRealizationPct / 100)
      ),
    },
    base: {
      key: 'base',
      label: 'Base Case (83.3% Realization)',
      realizationPct: assumptions.baseRealizationPct,
      signedDealsTarget: assumptions.baseFunnelTargets.signed,
      avgDeal: assumptions.baseAvgDealSize,
      targetCash: assumptions.baseFunnelTargets.cash, // ₹20.0L
      projectedTotalCash: Math.round(
        cashCollected +
          outstandingPayments * (assumptions.baseRealizationPct / 100) +
          openPipelineValue * 0.35 * (assumptions.baseRealizationPct / 100)
      ),
    },
    stretch: {
      key: 'stretch',
      label: 'Stretch Case (90% Realization)',
      realizationPct: assumptions.stretchRealizationPct,
      signedDealsTarget: assumptions.stretchFunnelTargets.signed,
      avgDeal: assumptions.stretchAvgDealSize,
      targetCash: assumptions.stretchFunnelTargets.cash, // ₹32.4L
      projectedTotalCash: Math.round(
        cashCollected +
          outstandingPayments * (assumptions.stretchRealizationPct / 100) +
          openPipelineValue * 0.45 * (assumptions.stretchRealizationPct / 100)
      ),
    },
  };

  return {
    kpis: {
      prospectsCount,
      conversationsCount,
      proposalsCount,
      signedCount,
      payingCount,
      cashCollected,
      signedContractValue,
      outstandingPayments,
      avgSignedDealValue,
      avgRealizedCashDeal,
      campaignConversionPct,
      costPerQualifiedSponsor,
      costPerSignedSponsor,
      budgetUtilizationPct,
      totalAllocatedToCampaigns,
      totalAllocatedWithReserve,
      budgetReserve,
      totalSpent,
      baseGap: Math.max(0, EVENT_META.baseTarget - cashCollected),
      stretchGap: Math.max(0, EVENT_META.stretchTarget - cashCollected),
      signedToPaidValueRate,
      signedToPaidCountRate,
    },
    funnelStages,
    conversionBottleneck,
    expectedWeek4Prospects,
    prospectPaceGap,
    campaignStats,
    scenarios,
    openPipelineValue,
  };
}
