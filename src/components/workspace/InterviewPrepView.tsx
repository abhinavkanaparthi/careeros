import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, MessageSquareText, Send, AlertCircle, HelpCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { InterviewEvaluation, InterviewQuestion, StudentProfile } from '../../types/career';
import { evaluateInterviewAnswer, generateInterviewQuestions } from '../../services/api';

interface InterviewPrepViewProps {
  profile: StudentProfile;
  onSessionCompleted: () => void;
}

const FOCUS_TYPES = ['Mixed', 'Technical', 'Behavioral', 'System Design'] as const;

export const InterviewPrepView: React.FC<InterviewPrepViewProps> = ({ profile, onSessionCompleted }) => {
  const [focusType, setFocusType] = useState<(typeof FOCUS_TYPES)[number]>('Mixed');
  const [questions, setQuestions] = useState<InterviewQuestion[]>([
    {
      id: 'q-default-1',
      type: 'Behavioral',
      question:
        'Tell me about a technical project where you ran into an unexpected blocker. How did you isolate and solve it?',
      focusArea: 'Debugging & Ownership',
      hint: 'Use concise STAR framing: context, root cause diagnosis, action you took, and verifiable outcome.',
    },
    {
      id: 'q-default-2',
      type: 'Technical',
      question: `For a ${profile.targetRole || 'Software Engineering'} role, how do you decide between validating user input on the client versus the server?`,
      focusArea: 'Web Architecture & Security',
      hint: 'Explain UX responsiveness on the client vs trust boundaries and data integrity on the server.',
    },
  ]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeQuestion = questions[activeIndex] || questions[0];

  const handleGenerateQuestions = async () => {
    setIsGenerating(true);
    setError(null);
    setEvaluation(null);
    setAnswer('');
    try {
      const res = await generateInterviewQuestions(profile, focusType);
      if (res.questions?.length) {
        setQuestions(res.questions);
        setActiveIndex(0);
        setShowHint(false);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || !activeQuestion) return;
    setIsEvaluating(true);
    setError(null);
    try {
      const res = await evaluateInterviewAnswer(profile, activeQuestion.question, answer);
      if (res.evaluation) {
        setEvaluation(res.evaluation);
        onSessionCompleted();
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-medium">
              Simulation Lab
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-[11px] text-slate-400">STAR Framing &amp; Technical Critique</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Interview Prep &amp; Answer Evaluation
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Practice realistic {profile.targetRole || 'engineering'} rounds and receive actionable feedback on clarity, structure, and trade-offs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/80 border border-white/10">
            {FOCUS_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFocusType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  focusType === type
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleGenerateQuestions}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold disabled:opacity-50 transition-all shadow-lg shadow-blue-500/25 whitespace-nowrap"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquareText className="w-4 h-4" />}
            <span>{isGenerating ? 'Generating Set...' : 'New Question Set'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-950/40 text-red-200 text-sm flex items-start gap-3 backdrop-blur-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Question Queue */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl p-5 h-fit shadow-lg space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <h2 className="font-display text-sm font-semibold text-white">
              Practice Prompts
            </h2>
            <span className="text-xs font-mono text-cyan-400">
              {questions.length} Questions
            </span>
          </div>

          <div className="divide-y divide-white/5 space-y-1">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setShowHint(false);
                  setEvaluation(null);
                }}
                className={`w-full py-3 first:pt-1 last:pb-1 text-left transition-all rounded-lg px-2 ${
                  idx === activeIndex
                    ? 'bg-blue-600/10 border-l-2 border-cyan-400 pl-3'
                    : 'hover:bg-white/[0.03]'
                }`}
              >
                <p className="text-[11px] font-mono text-cyan-400/90">
                  0{idx + 1} · {q.type} · {q.focusArea}
                </p>
                <p className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                  idx === activeIndex ? 'text-white font-medium' : 'text-slate-400'
                }`}>
                  {q.question}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Active Practice Pane */}
        <div className="lg:col-span-8 space-y-5">
          {activeQuestion && (
            <div className="p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg space-y-5">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-medium">
                  {activeQuestion.type} · {activeQuestion.focusArea}
                </p>
                <h2 className="font-display text-xl font-bold text-white mt-1.5 leading-snug">
                  {activeQuestion.question}
                </h2>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-300 transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{showHint ? 'Hide interview coaching hint' : 'Reveal coaching hint & STAR structure'}</span>
                  {showHint ? <ChevronUp className="w-3.5 h-3.5 ml-1" /> : <ChevronDown className="w-3.5 h-3.5 ml-1" />}
                </button>
                {showHint && (
                  <p className="mt-2 p-3.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-slate-300 leading-relaxed font-mono">
                    {activeQuestion.hint}
                  </p>
                )}
              </div>

              <form onSubmit={handleEvaluate} className="space-y-3">
                <label className="block text-xs font-semibold text-slate-300">
                  Draft Your Response
                </label>
                <textarea
                  rows={6}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Structure your answer: Situation & Context, Technical Action taken, Trade-offs considered, and Measurable Outcome..."
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-sans"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isEvaluating || !answer.trim()}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold disabled:opacity-50 transition-all shadow-lg shadow-blue-500/25"
                  >
                    {isEvaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{isEvaluating ? 'Reviewing Response...' : 'Evaluate My Answer'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {evaluation && (
            <div className="p-6 rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-[#0B1528] to-[#060B18] backdrop-blur-xl shadow-xl shadow-cyan-950/20 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display text-lg font-bold text-white">
                  Interviewer Critique &amp; Rubric Feedback
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-white/5">
                {evaluation.clarityFeedback}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-950/20">
                  <h4 className="text-xs font-semibold text-emerald-400 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Demonstrated Strengths</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {evaluation.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-950/20">
                  <h4 className="text-xs font-semibold text-amber-400 mb-2 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Areas to Tighten</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {evaluation.improvements.map((imp, i) => (
                      <li key={i}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                  Exemplary Senior Framing
                </p>
                <p className="text-xs text-slate-200 leading-relaxed font-mono">
                  {evaluation.strongerFraming}
                </p>
              </div>

              <div className="pt-2 text-xs text-slate-400 border-t border-white/10">
                <span className="font-semibold text-slate-200">Likely Follow-Up Probe:</span>{' '}
                <span className="text-cyan-300">{evaluation.followUpQuestion}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
