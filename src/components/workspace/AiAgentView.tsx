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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">AI Career Agent</h1>
          <p className="text-sm text-slate-300 mt-1">
            Ask CareerNova AI anything—grounded in your active target (<span className="text-cyan-300 font-medium">{workspace.profile.targetRole}</span>), roadmap, and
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
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 whitespace-nowrap self-start transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5 text-slate-400" />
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
            className="px-3 py-1.5 rounded-xl border border-white/10 bg-[#081024]/85 hover:border-cyan-400/40 text-xs text-slate-300 hover:text-white transition-all text-left shadow-sm"
          >
            {prompt}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/40 bg-red-950/40 text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      {/* Conversation Surface */}
      <div className="rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-xl flex flex-col h-[540px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {workspace.agentMessages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} gap-2`}>
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-md ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-950/50'
                    : 'bg-[#0B1530] border border-white/10 text-slate-200'
                }`}
              >
                {msg.content}
              </div>

              {msg.role === 'assistant' && msg.proposedTasks && msg.proposedTasks.length > 0 && (
                <div className="max-w-2xl w-full p-4 rounded-xl border border-cyan-400/30 bg-[#091530]/90 space-y-2.5">
                  <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    Proposed Roadmap Updates (Confirm to add):
                  </p>
                  {msg.proposedTasks.map((task, tIdx) => {
                    const taskKey = `${msg.id}-${tIdx}`;
                    const isAdded = addedKeys[taskKey];
                    return (
                      <div
                        key={taskKey}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-white/10 bg-white/5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white">{task.title}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {task.category} · <span className="tabular-nums font-mono">{task.estimatedHours}h</span> · {task.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={isAdded}
                          onClick={() => {
                            onConfirmProposedTask(task);
                            setAddedKeys((prev) => ({ ...prev, [taskKey]: true }));
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 whitespace-nowrap transition-all ${
                            isAdded
                              ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                              : 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white shadow-sm'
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
              <div className="rounded-2xl px-4 py-3 bg-[#0B1530] border border-white/10 text-sm text-cyan-300 inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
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
          className="p-4 border-t border-white/10 flex gap-3 bg-[#060B18]/60"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CareerNova AI anything about your next step..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60 transition-all shadow-md shadow-cyan-500/20 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
