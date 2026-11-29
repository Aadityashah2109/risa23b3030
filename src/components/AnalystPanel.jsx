import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  Send,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { runLocalAnalyst } from '../utils/localAnalyst';

const QUICK_PROMPTS = [
  'Run Weekly Growth Review',
  'Find Biggest Funnel Bottleneck',
  'Audit Scale / Change / Stop Rules',
  'Audit Signed vs. Cash Gap',
];

function renderFormattedLine(line, idx) {
  if (line.startsWith('### ')) {
    return (
      <h4 key={idx} className="mt-2 mb-1 text-xs font-bold uppercase tracking-wide text-slate-900">
        {line.slice(4)}
      </h4>
    );
  }
  if (!line.trim()) {
    return <div key={idx} className="h-1.5" />;
  }

  // Highlight [DATA], [ASSUMPTION], SCALE, CHANGE, STOP, bold **...**, and `...`
  const renderInline = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[DATA[^\]]*\]|\[ASSUMPTION[^\]]*\])/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        const inner = part.slice(1, -1);
        const pillClass =
          inner === 'SCALE'
            ? 'bg-teal-100 text-teal-800 border-teal-200'
            : inner === 'CHANGE'
            ? 'bg-amber-100 text-amber-800 border-amber-200'
            : inner === 'STOP'
            ? 'bg-rose-100 text-rose-800 border-rose-200'
            : 'bg-slate-200 text-slate-800 border-slate-300';
        return (
          <span
            key={i}
            className={`inline-block rounded border px-1.5 py-0.2 text-[10px] font-bold ${pillClass}`}
          >
            {inner}
          </span>
        );
      }
      if (part.startsWith('[DATA')) {
        return (
          <span
            key={i}
            className="inline-block rounded bg-teal-50 px-1.5 py-0.2 text-[10px] font-bold text-teal-800 ring-1 ring-teal-200"
          >
            {part}
          </span>
        );
      }
      if (part.startsWith('[ASSUMPTION')) {
        return (
          <span
            key={i}
            className="inline-block rounded bg-amber-50 px-1.5 py-0.2 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200"
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  if (line.trim().startsWith('- ') || line.trim().startsWith('→ ')) {
    const isSub = line.startsWith('  ');
    return (
      <div
        key={idx}
        className={`flex items-start gap-1.5 text-xs leading-relaxed text-slate-700 ${
          isSub ? 'pl-4' : ''
        }`}
      >
        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
        <span>{renderInline(line.trim().replace(/^[-→]\s*/, ''))}</span>
      </div>
    );
  }

  return (
    <p key={idx} className="text-xs leading-relaxed text-slate-700">
      {renderInline(line)}
    </p>
  );
}

export default function AnalystPanel({
  state,
  onExecuteAction,
  isOpenMobile,
  onCloseMobile,
}) {
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'assistant',
      engine: 'deterministic-tool-engine',
      text: [
        '### AI Growth Analyst Ready',
        'I query your live CampusX 2026 store and CampusFest 2025 baseline via code-backed tools — separating **[DATA]** from **[ASSUMPTION]** and **Cash Collected** from **Signed Unpaid**.',
        '- Click a quick diagnostic chip below or ask a question (including edge cases or changed metrics).',
        '- Any recommended budget shift or task requires your **Confirm & Execute** approval.',
      ].join('\n'),
      actions: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionStates, setActionStates] = useState({}); // { [msgId_actionId]: 'confirmed' | 'dismissed' }
  const [engineLabel, setEngineLabel] = useState('Tool Engine Ready');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendQuery = async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    let replyData = null;

    try {
      const res = await fetch('/api/analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          state,
        }),
      });

      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          replyData = await res.json();
        }
      }
    } catch {
      // Fallback handled below
    }

      if (!replyData || !replyData.text) {
        replyData = runLocalAnalyst(trimmed, state, messages);
      }

    setEngineLabel(
      replyData.engine?.startsWith('gemini')
        ? `Live AI (${replyData.engine}) · Tool-Calling`
        : 'Deterministic Tool Engine'
    );

    const assistantMsg = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      text: replyData.text,
      actions: Array.isArray(replyData.actions) ? replyData.actions : [],
      engine: replyData.engine || 'deterministic',
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setLoading(false);
  };

  const handleConfirmAction = (msgId, action) => {
    const key = `${msgId}_${action.id}`;
    if (actionStates[key]) return;
    onExecuteAction(action);
    setActionStates((prev) => ({ ...prev, [key]: 'confirmed' }));
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-${Date.now()}`,
        role: 'assistant',
        engine: 'system-confirmation',
        text: `### Execution Confirmed\nApplied **${action.title}** to the live Growth Center store and logged to the Audit Log. All KPIs, charts, and rule badges have updated.`,
        actions: [],
      },
    ]);
  };

  const handleDismissAction = (msgId, action) => {
    const key = `${msgId}_${action.id}`;
    setActionStates((prev) => ({ ...prev, [key]: 'dismissed' }));
  };

  return (
    <aside
      className={`${
        isOpenMobile ? 'fixed inset-0 z-50 flex' : 'hidden'
      } lg:sticky lg:top-[109px] lg:flex lg:h-[calc(100vh-109px)] lg:flex-col lg:border-l lg:border-slate-200 lg:bg-white`}
    >
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <div className="relative z-10 ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-2xl lg:max-w-none lg:shadow-none">
        {/* Panel Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight">Embedded AI Growth Analyst</h2>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                <Sparkles className="h-3 w-3 text-teal-400" />
                <span>{engineLabel}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close AI Analyst"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[95%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-xs font-medium text-white'
                    : 'border border-slate-200 bg-white'
                }`}
              >
                {msg.role === 'user' ? (
                  <p>{msg.text}</p>
                ) : (
                  <div className="space-y-1">
                    {msg.text.split('\n').map((line, idx) => renderFormattedLine(line, idx))}
                  </div>
                )}
              </div>

              {/* Human-in-the-Loop Action Cards */}
              {Array.isArray(msg.actions) && msg.actions.length > 0 && (
                <div className="mt-2 w-full space-y-2">
                  {msg.actions.map((action) => {
                    const key = `${msg.id}_${action.id}`;
                    const status = actionStates[key];
                    return (
                      <div
                        key={action.id}
                        className="rounded-xl border border-teal-200 bg-white p-3 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <Zap className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                            <span>{action.title}</span>
                          </div>
                          {action.impactLabel && (
                            <span className="shrink-0 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800">
                              {action.impactLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                          {action.description}
                        </p>

                        <div className="mt-2.5 flex items-center gap-2">
                          {status === 'confirmed' ? (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Confirmed &amp; Executed
                            </span>
                          ) : status === 'dismissed' ? (
                            <span className="text-[11px] font-medium text-slate-400">
                              Dismissed
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleConfirmAction(msg.id, action)}
                                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-teal-700"
                              >
                                <Check className="h-3 w-3" />
                                Confirm &amp; Execute
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDismissAction(msg.id, action)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                              >
                                Dismiss
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
              <span className="h-2 w-2 animate-ping rounded-full bg-teal-500" />
              Querying live Growth Center tools...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick-Prompt Chips & Input */}
        <div className="border-t border-slate-200 bg-white p-3">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => sendQuery(chip)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about bottlenecks, thresholds, 2025 data..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white transition hover:bg-slate-800 disabled:opacity-40"
              aria-label="Send query"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
