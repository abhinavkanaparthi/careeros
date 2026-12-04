import React, { useRef, useState } from 'react';
import { Check, Loader2, Plus, Send, Trash2, AlertCircle } from 'lucide-react';
import { AgentMessage, CareerWorkspaceState, ProposedRoadmapTask } from '../../types/career';
import { sendAgentMessage } from '../../services/api';

interface AiAgentViewProps {
  workspace: CareerWorkspaceState;
  onUpdateMessages: (messages: AgentMessage[]) => void;
  onConfirmProposedTask: (task: ProposedRoadmapTask) => void;
}

const STARTER_PROMPTS = [
  'What should I focus on this week based on my roadmap?',
  'Review my current project and suggest one high-signal feature to add.',
  'Propose 2 concrete tasks I should add to my 30-day learning plan.',
  'Help me explain my student projects during a 15-minute recruiter screen.',
];

export const AiAgentView: React.FC<AiAgentViewProps> = ({
  workspace,
  onUpdateMessages,
  onConfirmProposedTask,
}) => {
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedKeys, setAddedKeys] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || isSending) return;

    const userMsg: AgentMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...workspace.agentMessages, userMsg];
    onUpdateMessages(nextMessages);
    if (!promptText) setInput('');
    setIsSending(true);
    setError(null);

    try {
      const res = await sendAgentMessage(text, nextMessages, workspace);
      const assistantMsg: AgentMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toISOString(),
        proposedTasks: res.proposedTasks || [],
      };
      onUpdateMessages([...nextMessages, assistantMsg]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">AI Career Agent</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Ask CareerNova AI anything—grounded in your active target ({workspace.profile.targetRole}), roadmap, and
            projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdateMessages([
              {
                id: 'reset-msg',
                role: 'assistant',
                content:
                  'Conversation cleared. Ask me anything about your roadmap, skill priorities, portfolio projects, or interview prep.',
                timestamp: new Date().toISOString(),
              },
            ])
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap self-start"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Thread</span>
        </button>
      </div>

      {/* Starter Prompt Buttons */}
      <div className="flex flex-wrap gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isSending}
            onClick={() => handleSend(prompt)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] text-xs text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors text-left"
          >
            {prompt}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Conversation Surface */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {workspace.agentMessages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} gap-2`}>
              <div
                className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                {msg.content}
              </div>

              {msg.role === 'assistant' && msg.proposedTasks && msg.proposedTasks.length > 0 && (
                <div className="max-w-2xl w-full p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 space-y-2.5">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Proposed Roadmap Updates (Confirm to add):
                  </p>
                  {msg.proposedTasks.map((task, tIdx) => {
                    const taskKey = `${msg.id}-${tIdx}`;
                    const isAdded = addedKeys[taskKey];
                    return (
                      <div
                        key={taskKey}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{task.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {task.category} · <span className="tabular-nums">{task.estimatedHours}h</span> · {task.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={isAdded}
                          onClick={() => {
                            onConfirmProposedTask(task);
                            setAddedKeys((prev) => ({ ...prev, [taskKey]: true }));
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 whitespace-nowrap transition-colors ${
                            isAdded
                              ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          <span>{isAdded ? 'Added to Roadmap' : 'Add to Roadmap'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {isSending && (
            <div className="flex justify-start">
              <div className="rounded-xl px-4 py-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400" />
                <span>CareerNova AI is thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CareerNova AI anything about your next step..."
            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
