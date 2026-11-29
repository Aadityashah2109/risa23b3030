import { GoogleGenAI, Type } from '@google/genai';
import { executeQueryTool, runLocalAnalyst } from '../src/utils/localAnalyst.js';

const SYSTEM_INSTRUCTION = `You are the Embedded AI Growth Analyst for CampusX (Bengaluru) Sponsorship Growth Center.
You MUST query live metrics and historical 2025 data exclusively using the provided database tools — never guess or do mental math when a tool provides exact figures.

STRICT ANALYTICAL GUARDRAILS:
1. Identify the funnel stage with the biggest gap to the ₹20.0L Base / ₹32.4L Stretch target (check both stage-to-stage conversion variance AND top-of-funnel volume pace).
2. Evaluate each of the 5 bets against its exact Scale / Change / Stop threshold and explicitly state when sample size is insufficient (e.g., Bet 1 having < 20 intros).
3. Strictly separate Cash Collected (paid cash received before opening) from Signed (Unpaid) contracts, and strictly label every claim as [DATA] (live 2026 metrics or 2025 historical CSV records) vs [ASSUMPTION] (2026 planning targets, realization rates, or ICE estimates). Note that CampusFest 2025 ₹22.4L is confirmed contractual value, NOT verified cash received.
4. Honest Uncertainty: If the user asks for any metric or field that does not exist in the database (such as a brand's internal marketing budget, ad CTR/CPC, weather, or post-event ROI), state clearly: "The data can't answer this." and explain what IS tracked.
5. Human-in-the-Loop Action Confirmation: NEVER claim you mutated data directly. Whenever recommending an operational change (e.g. pausing Flagship & redeploying unspent budget, creating a payment collection sprint task, or auditing creator partners), call the \`propose_growth_action\` tool so the UI renders an interactive [Confirm & Execute] / [Dismiss] Action Card.`;

const FUNCTION_DECLARATIONS = [
  {
    name: 'get_funnel_kpis',
    description:
      'Returns live 2026 North-Star cash progress, all 10 KPIs, cumulative funnel counts, stage-to-stage conversion rates vs 2026 planning assumptions, bottleneck stage, and Week-4 pace deficit.',
    parameters: { type: Type.OBJECT, properties: {} },
  },
  {
    name: 'get_campaign_rules_audit',
    description:
      'Returns all 5 strategic bets with ICE score, budget allocated/spent/unspent, cash collected, leading signals, editable thresholds, and computed SCALE/CHANGE/STOP/INSUFFICIENT DATA status.',
    parameters: { type: Type.OBJECT, properties: {} },
  },
  {
    name: 'get_deals_breakdown',
    description:
      'Returns live 2026 Bengaluru sponsor deals, optionally filtered by stage or campaignId, plus the exact list of Signed-Unpaid / partially paid deals.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        stage: {
          type: Type.STRING,
          description: 'Optional stage filter: Prospect, Conversation, Proposal, Signed, or Paid',
        },
        campaignId: {
          type: Type.STRING,
          description: 'Optional bet filter: bet-1, bet-2, bet-3, bet-4, or bet-5',
        },
      },
    },
  },
  {
    name: 'get_tasks_and_deadlines',
    description: 'Returns current execution tasks (owner, deadline, priority, status) and recent audit log entries.',
    parameters: { type: Type.OBJECT, properties: {} },
  },
  {
    name: 'get_historical_2025_data',
    description:
      'Returns read-only CampusFest 2025 synthetic baseline metrics: 180 researched, 60 qualified, 58 opps, 24 confirmed, ₹22.4L confirmed value, channel breakdown, industry/owner stats, and median days to confirm.',
    parameters: { type: Type.OBJECT, properties: {} },
  },
  {
    name: 'get_projections_and_assumptions',
    description:
      'Returns editable 2026 planning assumptions (overlap haircut, deal sizes, realization rates) and Downside (70% = ₹16.8L) / Base (83.3% = ₹20.0L) / Stretch (90% = ₹32.4L) projections.',
    parameters: { type: Type.OBJECT, properties: {} },
  },
  {
    name: 'propose_growth_action',
    description:
      'Stages a structured Action Card for user confirmation in the UI. Supported actionType values: REDEPLOY_BUDGET, CREATE_TASK, PAUSE_AND_TASK.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        actionType: {
          type: Type.STRING,
          description: 'One of: REDEPLOY_BUDGET, CREATE_TASK, PAUSE_AND_TASK',
        },
        title: { type: Type.STRING, description: 'Short action card title' },
        description: { type: Type.STRING, description: 'Clear data-backed rationale' },
        impactLabel: { type: Type.STRING, description: 'Expected impact badge text' },
        fromCampaignId: { type: Type.STRING, description: 'For REDEPLOY_BUDGET: source bet id e.g. bet-5' },
        toCampaignId: { type: Type.STRING, description: 'For REDEPLOY_BUDGET or CREATE_TASK: target bet id' },
        amount: { type: Type.NUMBER, description: 'For REDEPLOY_BUDGET: INR amount to transfer' },
        secondaryToCampaignId: { type: Type.STRING, description: 'Optional second destination bet id' },
        secondaryAmount: { type: Type.NUMBER, description: 'Optional second transfer INR amount' },
        taskTitle: { type: Type.STRING, description: 'Task title to create on confirmation' },
        taskOwner: { type: Type.STRING, description: 'Task owner e.g. Riya Kapoor, Kabir Shah, Nisha Rao' },
        taskDeadline: { type: Type.STRING, description: 'Task deadline e.g. Week 5 or T-14 Days' },
        taskPriority: { type: Type.STRING, description: 'High, Medium, or Low' },
        campaignIdToPause: { type: Type.STRING, description: 'For PAUSE_AND_TASK: campaign id to pause' },
      },
      required: ['actionType', 'title', 'description'],
    },
  },
];

function convertProposedAction(args) {
  const id = `act-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (args.actionType === 'REDEPLOY_BUDGET') {
    const transfers = [];
    if (args.toCampaignId && Number(args.amount) > 0) {
      transfers.push({ toCampaignId: args.toCampaignId, amount: Math.round(Number(args.amount)) });
    }
    if (args.secondaryToCampaignId && Number(args.secondaryAmount) > 0) {
      transfers.push({
        toCampaignId: args.secondaryToCampaignId,
        amount: Math.round(Number(args.secondaryAmount)),
      });
    }
    return {
      id,
      type: 'REDEPLOY_BUDGET',
      title: args.title,
      description: args.description,
      impactLabel: args.impactLabel || 'Budget Reallocation',
      payload: {
        fromCampaignId: args.fromCampaignId || 'bet-5',
        pauseSource: true,
        transfers,
        createTask: args.taskTitle
          ? {
              title: args.taskTitle,
              owner: args.taskOwner || 'Riya Kapoor',
              deadline: args.taskDeadline || 'Week 5',
              campaignId: args.toCampaignId || 'bet-2',
              priority: args.taskPriority || 'High',
            }
          : null,
      },
    };
  }

  if (args.actionType === 'PAUSE_AND_TASK') {
    return {
      id,
      type: 'PAUSE_AND_TASK',
      title: args.title,
      description: args.description,
      impactLabel: args.impactLabel || 'Campaign Control',
      payload: {
        campaignId: args.campaignIdToPause || args.fromCampaignId || 'bet-5',
        newStatus: 'Paused',
        task: args.taskTitle
          ? {
              title: args.taskTitle,
              owner: args.taskOwner || 'Riya Kapoor',
              deadline: args.taskDeadline || 'Week 5',
              campaignId: args.campaignIdToPause || 'bet-5',
              priority: args.taskPriority || 'High',
            }
          : null,
      },
    };
  }

  return {
    id,
    type: 'CREATE_TASK',
    title: args.title,
    description: args.description,
    impactLabel: args.impactLabel || 'Execution Task',
    payload: {
      title: args.taskTitle || args.title,
      owner: args.taskOwner || 'Kabir Shah',
      deadline: args.taskDeadline || 'Week 5',
      campaignId: args.toCampaignId || 'bet-3',
      priority: args.taskPriority || 'High',
    },
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, history = [], state } = req.body || {};
    if (!message || !state) {
      return res.status(400).json({ error: 'Missing message or state payload' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const local = runLocalAnalyst(message, state, history);
      return res.status(200).json({ ...local, engine: 'deterministic-fallback' });
    }

    const ai = new GoogleGenAI({ apiKey });
    // Ensure Gemini contents always start with a 'user' turn and exclude synthetic welcome/system cards
    const cleanHistory = history
      .filter((m) => m.id !== 'welcome' && m.engine !== 'system-confirmation' && m.text)
      .slice(-6)
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));
    while (cleanHistory.length > 0 && cleanHistory[0].role !== 'user') {
      cleanHistory.shift();
    }

    const contents = [
      ...cleanHistory,
      { role: 'user', parts: [{ text: message }] },
    ];

    const collectedActions = [];
    let finalText = '';
    const modelsToTry = ['gemini-3.8-flash', 'gemini-2.5-flash'];
    let usedModel = modelsToTry[0];

    for (const candidateModel of modelsToTry) {
      try {
        usedModel = candidateModel;
        const turnContents = structuredClone(contents);
        collectedActions.length = 0;
        finalText = '';

        for (let step = 0; step < 5; step += 1) {
          const response = await ai.models.generateContent({
            model: candidateModel,
            contents: turnContents,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              tools: [{ functionDeclarations: FUNCTION_DECLARATIONS }],
              temperature: 0.2,
            },
          });

          const functionCalls = response.functionCalls;
          if (functionCalls && functionCalls.length > 0) {
            const modelContent = response.candidates?.[0]?.content;
            if (modelContent) {
              turnContents.push(modelContent);
            }

            const toolResponseParts = functionCalls.map((fc) => {
              if (fc.name === 'propose_growth_action') {
                const actionCard = convertProposedAction(fc.args || {});
                collectedActions.push(actionCard);
                return {
                  functionResponse: {
                    name: fc.name,
                    response: {
                      result: {
                        status: 'STAGED_FOR_USER_CONFIRMATION',
                        actionId: actionCard.id,
                        note: 'Action card rendered in UI. Do not claim it has been executed yet.',
                      },
                    },
                  },
                };
              }

              const result = executeQueryTool(fc.name, fc.args || {}, state);
              return {
                functionResponse: {
                  name: fc.name,
                  response: { result },
                },
              };
            });

            turnContents.push({ role: 'user', parts: toolResponseParts });
            continue;
          }

          finalText = response.text || '';
          break;
        }

        if (finalText) break;
      } catch (modelErr) {
        console.warn(`Model ${candidateModel} failed, trying fallback:`, modelErr?.message);
      }
    }

    if (!finalText) {
      const local = runLocalAnalyst(message, state, history);
      return res.status(200).json({ ...local, engine: 'deterministic-fallback' });
    }

    return res.status(200).json({
      text: finalText,
      actions: collectedActions,
      engine: usedModel,
    });
  } catch (err) {
    console.error('Analyst API error:', err);
    try {
      const { message, state, history = [] } = req.body || {};
      if (message && state) {
        const local = runLocalAnalyst(message, state, history);
        return res.status(200).json({ ...local, engine: 'deterministic-fallback' });
      }
    } catch {
      // ignore secondary error
    }
    return res.status(500).json({ error: 'Analyst processing error' });
  }
}
