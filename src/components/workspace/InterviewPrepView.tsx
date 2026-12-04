import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, MessageSquareText, Send, AlertCircle } from 'lucide-react';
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
      question: `For a ${profile.targetRole} role, how do you decide between validating user input on the client versus the server?`,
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Interview Prep</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Practice realistic {profile.targetRole} rounds and receive structured critique without fabricated metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {FOCUS_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFocusType(type)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  focusType === type
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquareText className="w-4 h-4" />}
            <span>{isGenerating ? 'Generating Set...' : 'New Question Set'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Question Queue */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3">
            Practice Prompts ({questions.length})
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setShowHint(false);
                  setEvaluation(null);
                }}
                className={`w-full py-3 first:pt-1 last:pb-1 text-left transition-colors ${
                  idx === activeIndex
                    ? 'text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  0{idx + 1} · {q.type} · {q.focusArea}
                </p>
                <p className="text-sm mt-1 line-clamp-2">{q.question}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Active Practice Pane */}
        <div className="lg:col-span-8 space-y-5">
          {activeQuestion && (
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-5">
              <div>
                <p className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  {activeQuestion.type} · {activeQuestion.focusArea}
                </p>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white mt-1.5 leading-snug">
                  {activeQuestion.question}
                </h2>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  {showHint ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span>{showHint ? 'Hide coaching hint' : 'Reveal coaching hint'}</span>
                </button>
                {showHint && (
                  <p className="mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                    {activeQuestion.hint}
                  </p>
                )}
              </div>

              <form onSubmit={handleEvaluate} className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Draft Your Response
                </label>
                <textarea
                  rows={6}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Write out how you would explain this in an interview (Situation, Action, technical trade-offs, and outcome)..."
                  className="w-full px-3.5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isEvaluating || !answer.trim()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
                  >
                    {isEvaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{isEvaluating ? 'Reviewing Response...' : 'Evaluate My Answer'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {evaluation && (
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Interviewer Feedback
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {evaluation.clarityFeedback}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-2">What Worked Well</h4>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-4">
                    {evaluation.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2">Areas to Tighten</h4>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-4">
                    {evaluation.improvements.map((imp, i) => (
                      <li key={i}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Stronger Framing Example</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{evaluation.strongerFraming}</p>
              </div>

              <div className="pt-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Likely Follow-Up Question:</span>{' '}
                {evaluation.followUpQuestion}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
