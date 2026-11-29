import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  STORAGE_KEY,
  STAGES,
  TASK_STATUSES,
  createInitialState,
} from '../data/seedData';
import { computeDashboardAnalytics } from '../utils/analytics';
import { formatINR, getNowTimestamp, getTodayDate } from '../utils/formatters';

function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    return {
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : base.campaigns,
      deals: Array.isArray(parsed.deals) ? parsed.deals : base.deals,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : base.tasks,
      assumptions: parsed.assumptions ? { ...base.assumptions, ...parsed.assumptions } : base.assumptions,
      thresholds: parsed.thresholds ? { ...base.thresholds, ...parsed.thresholds } : base.thresholds,
      budgetReserve: typeof parsed.budgetReserve === 'number' ? parsed.budgetReserve : 0,
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : base.auditLog,
    };
  } catch {
    return createInitialState();
  }
}

export function useGrowthState() {
  const [state, setState] = useState(loadPersistedState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const analytics = useMemo(() => computeDashboardAnalytics(state), [state]);

  const appendLog = (prevLog, actor, action, detail) => [
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: getNowTimestamp(),
      actor,
      action,
      detail,
    },
    ...(prevLog || []).slice(0, 49),
  ];

  const updateCampaignSignal = useCallback((campaignId, key, value, isAbsolute = false) => {
    setState((prev) => {
      const campaigns = prev.campaigns.map((c) => {
        if (c.id !== campaignId) return c;
        const current = Number(c.signals?.[key]) || 0;
        const nextVal = Math.max(0, isAbsolute ? Number(value) || 0 : current + Number(value));
        return {
          ...c,
          signals: {
            ...c.signals,
            [key]: nextVal,
          },
        };
      });
      return {
        ...prev,
        campaigns,
        auditLog: appendLog(
          prev.auditLog,
          'Operator',
          `Signal Updated (${campaignId.toUpperCase()})`,
          `${key} updated`
        ),
      };
    });
  }, []);

  const logCampaignSpend = useCallback((campaignId, delta) => {
    setState((prev) => {
      let logDetail = '';
      const campaigns = prev.campaigns.map((c) => {
        if (c.id !== campaignId) return c;
        const nextSpent = Math.max(0, (Number(c.budgetSpent) || 0) + Number(delta));
        logDetail = `${c.shortName}: spend changed to ${formatINR(nextSpent)}`;
        return {
          ...c,
          budgetSpent: nextSpent,
        };
      });
      return {
        ...prev,
        campaigns,
        auditLog: logDetail
          ? appendLog(prev.auditLog, 'Operator', 'Spend Logged', logDetail)
          : prev.auditLog,
      };
    });
  }, []);

  const toggleCampaignStatus = useCallback((campaignId) => {
    setState((prev) => {
      let detail = '';
      const campaigns = prev.campaigns.map((c) => {
        if (c.id !== campaignId) return c;
        const nextStatus = c.status === 'Active' ? 'Paused' : 'Active';
        detail = `${c.shortName} set to ${nextStatus}`;
        return { ...c, status: nextStatus };
      });
      return {
        ...prev,
        campaigns,
        auditLog: detail
          ? appendLog(prev.auditLog, 'Operator', 'Campaign Status', detail)
          : prev.auditLog,
      };
    });
  }, []);

  const reallocateBudget = useCallback(
    ({ fromCampaignId, toCampaignId, amount, pauseSource = false }) => {
      const transferAmount = Math.max(0, Math.round(Number(amount) || 0));
      if (!transferAmount || fromCampaignId === toCampaignId) return;

      setState((prev) => {
        let actualMoved = transferAmount;
        let nextReserve = prev.budgetReserve || 0;

        if (fromCampaignId === 'reserve') {
          actualMoved = Math.min(transferAmount, nextReserve);
          nextReserve -= actualMoved;
        }

        const campaignsAfterDebit = prev.campaigns.map((c) => {
          if (c.id !== fromCampaignId) return c;
          const unspent = Math.max(0, c.budgetAllocated - c.budgetSpent);
          actualMoved = Math.min(transferAmount, unspent);
          return {
            ...c,
            budgetAllocated: c.budgetAllocated - actualMoved,
            status: pauseSource ? 'Paused' : c.status,
          };
        });

        if (toCampaignId === 'reserve') {
          nextReserve += actualMoved;
        }

        const campaignsFinal = campaignsAfterDebit.map((c) => {
          if (c.id !== toCampaignId) return c;
          return {
            ...c,
            budgetAllocated: c.budgetAllocated + actualMoved,
          };
        });

        return {
          ...prev,
          campaigns: campaignsFinal,
          budgetReserve: nextReserve,
          auditLog: appendLog(
            prev.auditLog,
            'Operator',
            'Budget Reallocated',
            `Moved ${formatINR(actualMoved)} from ${fromCampaignId.toUpperCase()} to ${toCampaignId.toUpperCase()}`
          ),
        };
      });
    },
    []
  );

  const applyIceRebalancePreset = useCallback(() => {
    setState((prev) => {
      // ICE-aligned budget: Business ₹30K, Inbound ₹25K, Pipeline ₹15K, Creator ₹30K, Flagship ₹30K (stage-gated), Reserve ₹10K = ₹1.40L
      const targetMap = {
        'bet-1': 30000,
        'bet-2': 25000,
        'bet-3': 15000,
        'bet-4': 30000,
        'bet-5': 30000,
      };
      const campaigns = prev.campaigns.map((c) => ({
        ...c,
        budgetAllocated: Math.max(c.budgetSpent, targetMap[c.id] ?? c.budgetAllocated),
        stageGateNote:
          c.id === 'bet-5'
            ? 'Stage-gated ₹30K: ₹15K Tranche 1 active, ₹15K gated on 2+ serious negotiations'
            : c.stageGateNote,
      }));
      return {
        ...prev,
        campaigns,
        budgetReserve: 10000,
        auditLog: appendLog(
          prev.auditLog,
          'Operator',
          'ICE-Aligned Rebalance Applied',
          'Flagship ₹30K (stage-gated), Inbound ₹25K, Business ₹30K, Creator ₹30K, Pipeline ₹15K, Reserve ₹10K (₹1.40L total).'
        ),
      };
    });
  }, []);

  const addDeal = useCallback((dealInput) => {
    setState((prev) => {
      const value = Math.max(0, Math.round(Number(dealInput.dealValue) || 0));
      const initialPaid =
        dealInput.stage === 'Paid'
          ? value
          : Math.min(value, Math.max(0, Math.round(Number(dealInput.paidAmount) || 0)));

      const newDeal = {
        id: `deal-${Date.now()}`,
        brandName: dealInput.brandName.trim(),
        industry: dealInput.industry,
        campaignId: dealInput.campaignId,
        dealValue: value,
        paidAmount: initialPaid,
        stage: dealInput.stage,
        owner: dealInput.owner?.trim() || 'Riya Kapoor',
        notes: dealInput.notes?.trim() || '',
        updatedAt: getTodayDate(),
      };

      return {
        ...prev,
        deals: [newDeal, ...prev.deals],
        auditLog: appendLog(
          prev.auditLog,
          'Operator',
          'Sponsor Lead Added',
          `${newDeal.brandName} (${newDeal.stage}, ${formatINR(newDeal.dealValue)}) under ${newDeal.campaignId.toUpperCase()}`
        ),
      };
    });
  }, []);

  const advanceDealStage = useCallback((dealId) => {
    setState((prev) => {
      let detail = '';
      const deals = prev.deals.map((d) => {
        if (d.id !== dealId) return d;
        const idx = STAGES.indexOf(d.stage);
        if (idx === -1 || idx >= STAGES.length - 1) return d;
        const nextStage = STAGES[idx + 1];
        const nextPaid = nextStage === 'Paid' ? Math.max(d.paidAmount || 0, d.dealValue) : d.paidAmount || 0;
        detail = `${d.brandName}: ${d.stage} → ${nextStage}`;
        return {
          ...d,
          stage: nextStage,
          paidAmount: nextPaid,
          updatedAt: getTodayDate(),
        };
      });
      return {
        ...prev,
        deals,
        auditLog: detail ? appendLog(prev.auditLog, 'Operator', 'Stage Advanced', detail) : prev.auditLog,
      };
    });
  }, []);

  const recordDealPayment = useCallback((dealId, paymentAmount) => {
    const addAmount = Math.max(0, Math.round(Number(paymentAmount) || 0));
    if (!addAmount) return;

    setState((prev) => {
      let detail = '';
      const deals = prev.deals.map((d) => {
        if (d.id !== dealId) return d;
        const nextPaid = Math.min(d.dealValue, (Number(d.paidAmount) || 0) + addAmount);
        const nextStage = nextPaid >= d.dealValue ? 'Paid' : d.stage === 'Paid' ? 'Paid' : 'Signed';
        detail = `${d.brandName}: +${formatINR(addAmount)} recorded (Total paid: ${formatINR(nextPaid)} / ${formatINR(d.dealValue)})`;
        return {
          ...d,
          paidAmount: nextPaid,
          stage: nextStage,
          updatedAt: getTodayDate(),
        };
      });
      return {
        ...prev,
        deals,
        auditLog: detail ? appendLog(prev.auditLog, 'Operator', 'Payment Recorded', detail) : prev.auditLog,
      };
    });
  }, []);

  const addTask = useCallback((taskInput) => {
    setState((prev) => {
      const task = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title: taskInput.title.trim(),
        owner: taskInput.owner || 'Riya Kapoor',
        deadline: taskInput.deadline || 'Week 5',
        campaignId: taskInput.campaignId || 'bet-1',
        priority: taskInput.priority || 'Medium',
        status: 'Open',
        source: taskInput.source || 'Manual',
      };
      return {
        ...prev,
        tasks: [task, ...prev.tasks],
        auditLog: appendLog(prev.auditLog, task.source === 'AI Analyst' ? 'AI Confirmed' : 'Operator', 'Task Created', task.title),
      };
    });
  }, []);

  const cycleTaskStatus = useCallback((taskId) => {
    setState((prev) => {
      let detail = '';
      const tasks = prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus = TASK_STATUSES[(TASK_STATUSES.indexOf(t.status) + 1) % TASK_STATUSES.length];
        detail = `${t.title} → ${nextStatus}`;
        return { ...t, status: nextStatus };
      });
      return {
        ...prev,
        tasks,
        auditLog: detail ? appendLog(prev.auditLog, 'Operator', 'Task Updated', detail) : prev.auditLog,
      };
    });
  }, []);

  const deleteTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const updateThresholds = useCallback((partial) => {
    setState((prev) => ({
      ...prev,
      thresholds: { ...prev.thresholds, ...partial },
      auditLog: appendLog(prev.auditLog, 'Operator', 'Thresholds Updated', 'Scale/Change/Stop cutoffs modified'),
    }));
  }, []);

  const updateAssumptions = useCallback((partial) => {
    setState((prev) => ({
      ...prev,
      assumptions: { ...prev.assumptions, ...partial },
      auditLog: appendLog(prev.auditLog, 'Operator', 'Assumptions Updated', '2026 planning assumptions modified'),
    }));
  }, []);

  const executeConfirmedAction = useCallback((action) => {
    if (!action) return;

    setState((prev) => {
      let nextCampaigns = [...prev.campaigns];
      let nextTasks = [...prev.tasks];
      let nextReserve = prev.budgetReserve || 0;
      let logSummary = action.title;

      if (action.type === 'REDEPLOY_BUDGET' && action.payload) {
        const { fromCampaignId, pauseSource, transfers = [], createTask } = action.payload;
        const source = nextCampaigns.find((c) => c.id === fromCampaignId);
        let available = source ? Math.max(0, source.budgetAllocated - source.budgetSpent) : 0;
        let totalMoved = 0;

        const appliedTransfers = transfers.map((tr) => {
          const amt = Math.min(available, Math.max(0, Math.round(Number(tr.amount) || 0)));
          available -= amt;
          totalMoved += amt;
          return { ...tr, amt };
        });

        nextCampaigns = nextCampaigns.map((c) => {
          if (c.id === fromCampaignId) {
            return {
              ...c,
              budgetAllocated: c.budgetAllocated - totalMoved,
              status: pauseSource ? 'Paused' : c.status,
            };
          }
          const add = appliedTransfers
            .filter((t) => t.toCampaignId === c.id)
            .reduce((s, t) => s + t.amt, 0);
          if (add > 0) {
            return { ...c, budgetAllocated: c.budgetAllocated + add };
          }
          return c;
        });

        const reserveAdd = appliedTransfers
          .filter((t) => t.toCampaignId === 'reserve')
          .reduce((s, t) => s + t.amt, 0);
        nextReserve += reserveAdd;

        if (createTask) {
          nextTasks = [
            {
              id: `task-${Date.now()}-ai`,
              title: createTask.title,
              owner: createTask.owner || 'Riya Kapoor',
              deadline: createTask.deadline || 'Week 5',
              campaignId: createTask.campaignId || 'bet-2',
              priority: createTask.priority || 'High',
              status: 'Open',
              source: 'AI Analyst',
            },
            ...nextTasks,
          ];
        }
        logSummary = `Confirmed AI Redeploy: ${formatINR(totalMoved)} from ${fromCampaignId.toUpperCase()}`;
      } else if (action.type === 'PAUSE_AND_TASK' && action.payload) {
        const { campaignId, newStatus = 'Paused', task } = action.payload;
        nextCampaigns = nextCampaigns.map((c) =>
          c.id === campaignId ? { ...c, status: newStatus } : c
        );
        if (task) {
          nextTasks = [
            {
              id: `task-${Date.now()}-ai`,
              title: task.title,
              owner: task.owner || 'Nisha Rao',
              deadline: task.deadline || 'Week 5',
              campaignId: task.campaignId || campaignId,
              priority: task.priority || 'High',
              status: 'Open',
              source: 'AI Analyst',
            },
            ...nextTasks,
          ];
        }
        logSummary = `Confirmed AI Pause (${campaignId.toUpperCase()}) + Task created`;
      } else if (action.type === 'CREATE_TASK' && action.payload) {
        const p = action.payload;
        nextTasks = [
          {
            id: `task-${Date.now()}-ai`,
            title: p.title,
            owner: p.owner || 'Kabir Shah',
            deadline: p.deadline || 'Week 5',
            campaignId: p.campaignId || 'bet-3',
            priority: p.priority || 'High',
            status: 'Open',
            source: 'AI Analyst',
          },
          ...nextTasks,
        ];
        logSummary = `Confirmed AI Task: ${p.title}`;
      }

      return {
        ...prev,
        campaigns: nextCampaigns,
        tasks: nextTasks,
        budgetReserve: nextReserve,
        auditLog: appendLog(prev.auditLog, 'AI Confirmed', action.title, logSummary),
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, []);

  return {
    state,
    analytics,
    actions: {
      updateCampaignSignal,
      logCampaignSpend,
      toggleCampaignStatus,
      reallocateBudget,
      applyIceRebalancePreset,
      addDeal,
      advanceDealStage,
      recordDealPayment,
      addTask,
      cycleTaskStatus,
      deleteTask,
      updateThresholds,
      updateAssumptions,
      executeConfirmedAction,
      resetDemoData,
    },
  };
}
