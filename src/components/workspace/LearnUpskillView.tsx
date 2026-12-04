import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ExternalLink, Loader2, AlertCircle, Sparkles, Calendar, Code2 } from 'lucide-react';
import { LearningModule, SkillGapReport, StudentProfile, StudySchedulePlan } from '../../types/career';
import { analyzeSkillGaps, generateLearningModule, generateStudySchedule } from '../../services/api';
import { formatProfileField, hasRequiredProfileForAi } from '../../utils/careerMetrics';

interface LearnUpskillViewProps {
  profile: StudentProfile;
  learningHistory: LearningModule[];
  skillGapReport: SkillGapReport | null;
  studySchedule: StudySchedulePlan | null;
  onSaveModule: (mod: LearningModule) => void;
  onMarkModuleComplete: (moduleId: string) => void;
  onSaveSkillGapReport: (report: SkillGapReport) => void;
  onSaveStudySchedule: (schedule: StudySchedulePlan) => void;
}

const SUGGESTED_TOPICS = [
  'REST API Error Handling & Validation',
  'SQL Indexing & Query Optimization',
  'React State & Custom Hooks Patterns',
  'System Design Fundamentals: Caching & Queues',
  'Git Rebase, Branching & PR Reviews',
  'Graph Traversal (BFS / DFS) for Interviews',
];

const EXPLANATION_LANGUAGES = ['English', 'Hindi', 'Telugu', 'Tamil', 'Spanish', 'French', 'German'];

export const LearnUpskillView: React.FC<LearnUpskillViewProps> = ({
  profile,
  learningHistory,
  skillGapReport,
  studySchedule,
  onSaveModule,
  onMarkModuleComplete,
  onSaveSkillGapReport,
  onSaveStudySchedule,
}) => {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [explanationLanguage, setExplanationLanguage] = useState(profile.preferredLanguage || 'English');
  const [activeModule, setActiveModule] = useState<LearningModule | null>(learningHistory[0] || null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzingGaps, setIsAnalyzingGaps] = useState(false);
  const [isPlanningSchedule, setIsPlanningSchedule] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const profileReady = hasRequiredProfileForAi(profile);

  const handleGenerate = async (chosenTopic?: string) => {
    const queryTopic = (chosenTopic ?? topic).trim();
    if (!queryTopic) return;
    if (!profileReady) {
      setError('Complete your student profile (name, education, dream career, skills) before generating AI modules.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setSelectedAnswers({});
    try {
      const res = await generateLearningModule(queryTopic, difficulty, profile, explanationLanguage);
      if (res.module) {
        onSaveModule(res.module);
        setActiveModule(res.module);
        if (!chosenTopic) setTopic('');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeGaps = async () => {
    if (!profileReady) {
      setError('Complete your student profile before running a personalized skill gap analysis.');
      return;
    }
    setIsAnalyzingGaps(true);
    setError(null);
    try {
      const res = await analyzeSkillGaps(profile);
      if (res.report) {
        onSaveSkillGapReport(res.report);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsAnalyzingGaps(false);
    }
  };

  const handleBuildSchedule = async () => {
    if (!profileReady) {
      setError('Complete your student profile before generating a personalized study schedule.');
      return;
    }
    setIsPlanningSchedule(true);
    setError(null);
    try {
      const completedTopics = learningHistory.filter((m) => m.completed).map((m) => m.topic);
      const res = await generateStudySchedule(profile, completedTopics);
      if (res.schedule) {
        onSaveStudySchedule(res.schedule);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsPlanningSchedule(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Personalized Learning Engine
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Daily study schedules calibrated to <span className="text-cyan-300 font-medium">{formatProfileField(profile.dailyLearningTime)}</span>, skill gap analysis for{' '}
            <span className="text-cyan-300 font-medium">{formatProfileField(profile.targetRole)}</span>, coding challenges, and multi-language guides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleBuildSchedule}
            disabled={isPlanningSchedule || !profileReady}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isPlanningSchedule ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4 text-cyan-400" />}
            <span>{isPlanningSchedule ? 'Building Schedule...' : 'Generate Weekly Study Plan'}</span>
          </button>

          <button
            type="button"
            onClick={handleAnalyzeGaps}
            disabled={isAnalyzingGaps || !profileReady}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 transition-all shadow-md shadow-blue-900/30 whitespace-nowrap"
          >
            {isAnalyzingGaps ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-cyan-200" />}
            <span>{isAnalyzingGaps ? 'Analyzing Skill Gaps...' : 'Analyze Priority Skill Gaps'}</span>
          </button>
        </div>
      </div>

      {/* Personalized Daily & Weekly Study Schedule */}
      {studySchedule && (
        <section className="p-6 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-white">
              Daily Study Routine ({formatProfileField(profile.dailyLearningTime)})
            </h2>
            <span className="text-[11px] font-mono text-cyan-300 px-2.5 py-0.5 rounded-full bg-cyan-950/40 border border-cyan-500/30">
              Personalized Pace
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {studySchedule.dailyRoutineSummary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {studySchedule.dailyBlocks.map((block, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-colors"
              >
                <p className="text-xs font-mono text-cyan-300 font-semibold">
                  {block.slot} · {block.duration}
                </p>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{block.focus}</p>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-white/10">
            <p className="text-xs font-semibold text-cyan-300 mb-1.5">Weekly Study Goals</p>
            <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
              {studySchedule.weeklyGoals.map((goal, idx) => (
                <li key={idx}>{goal}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Skill Gap Report Card */}
      {skillGapReport && (
        <section className="p-6 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-white">Priority Skill Gaps</h2>
            <span className="text-xs text-slate-400">
              Recommended Languages: <span className="text-cyan-300">{skillGapReport.recommendedLanguages.join(' · ')}</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {skillGapReport.learningPathSummary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {skillGapReport.priorityGaps.map((gap, i) => (
              <div
                key={i}
                className="p-4 rounded-xl border border-white/10 bg-white/5 hover:border-cyan-400/30 flex flex-col justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-mono text-cyan-300 tabular-nums">~{gap.estimatedWeeks}w focus</span>
                  </div>
                  <p className="font-display text-sm font-bold text-white mt-1">{gap.skill}</p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{gap.whyNeeded}</p>
                </div>
                <button
                  type="button"
                  disabled={isLoading || !profileReady}
                  onClick={() => handleGenerate(gap.skill)}
                  className="text-left text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Study {gap.skill} →
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Topic Generator Bar */}
      <div className="p-6 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-xl space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleGenerate();
          }}
          className="flex flex-col md:flex-row gap-3"
        >
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a technical skill or concept to master..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Lesson difficulty"
            className="px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0A1228] text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <select
            value={explanationLanguage}
            onChange={(e) => setExplanationLanguage(e.target.value)}
            aria-label="Explanation Language"
            className="px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0A1228] text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          >
            {EXPLANATION_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={isLoading || !topic.trim() || !profileReady}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60 transition-all shadow-md shadow-cyan-500/20 whitespace-nowrap shrink-0"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
            <span>{isLoading ? 'Creating Guide...' : 'Generate Lesson'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Suggested:</span>
          {SUGGESTED_TOPICS.map((item) => (
            <button
              key={item}
              type="button"
              disabled={isLoading || !profileReady}
              onClick={() => handleGenerate(item)}
              className="px-2.5 py-1 rounded-lg border border-white/10 bg-white/5 text-xs text-slate-300 hover:text-white hover:border-white/20 hover:bg-white/10 disabled:opacity-50 transition-colors"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/40 bg-red-950/40 text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl p-6 shadow-xl h-fit">
          <h2 className="font-display text-base font-bold text-white mb-3">
            Saved Lessons ({learningHistory.length})
          </h2>
          {learningHistory.length === 0 ? (
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate your first lesson above to build your personal study library.
            </p>
          ) : (
            <div className="divide-y divide-white/10">
              {learningHistory.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    setActiveModule(mod);
                    setSelectedAnswers({});
                  }}
                  className={`w-full py-3 first:pt-1 last:pb-1 text-left transition-colors ${
                    activeModule?.id === mod.id
                      ? 'text-cyan-300 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <p className="text-sm truncate">{mod.topic}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {mod.difficulty} ·{' '}
                    <span className={mod.completed ? 'text-emerald-400 font-medium' : ''}>
                      {mod.completed ? 'Completed' : 'In Study'}
                    </span>
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          {!activeModule ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-white/15 bg-[#081024]/85 backdrop-blur-xl shadow-xl">
              <BookOpen className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-white">Pick a suggested topic or enter your own</p>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                Each module includes core concepts, a coding challenge, a practical exercise, and a 3-question check quiz.
              </p>
            </div>
          ) : (
            <div className="p-6 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-xl space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <p className="text-xs font-mono text-cyan-300 font-semibold uppercase tracking-wider">{activeModule.difficulty} Module</p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
                    {activeModule.topic}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onMarkModuleComplete(activeModule.id);
                    setActiveModule({ ...activeModule, completed: true });
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activeModule.completed
                      ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 shadow-sm'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 shadow-md shadow-blue-900/30'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>{activeModule.completed ? 'Completed' : 'Mark Completed'}</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{activeModule.summary}</p>

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-white">Core Concepts</h3>
                <div className="divide-y divide-white/10 border border-white/10 rounded-xl overflow-hidden bg-white/5">
                  {activeModule.coreConcepts.map((concept, idx) => (
                    <div key={idx} className="p-4">
                      <p className="text-sm font-bold text-cyan-300">
                        0{idx + 1}. {concept.title}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                        {concept.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {activeModule.codingChallenge && (
                <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-1 inline-flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Coding Challenge</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-mono">{activeModule.codingChallenge}</p>
                </div>
              )}

              <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-1">Practical Exercise</h3>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{activeModule.handsOnExercise}</p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-white mb-2">
                  Recommended Free Documentation &amp; Guides
                </h3>
                <div className="space-y-2">
                  {activeModule.recommendedResources.map((res, idx) => (
                    <a
                      key={idx}
                      href={`https://www.google.com/search?q=${encodeURIComponent(res.searchQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-cyan-400/40 transition-all text-xs sm:text-sm group"
                    >
                      <span>
                        <span className="font-semibold text-white group-hover:text-cyan-300 transition-colors">{res.title}</span>
                        <span className="text-xs text-slate-400 ml-2">· {res.type}</span>
                      </span>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors shrink-0" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-4">
                <h3 className="font-display text-base font-bold text-white">
                  Knowledge Check Quiz
                </h3>
                {activeModule.quizQuestions.map((q, qIdx) => {
                  const chosen = selectedAnswers[qIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={qIdx}
                      className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-3"
                    >
                      <p className="text-sm font-semibold text-white">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isCorrect = oIdx === q.correctIndex;
                          const isPicked = chosen === oIdx;
                          let style =
                            'border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400/50 hover:text-white';
                          if (answered) {
                            if (isCorrect) {
                              style = 'border-emerald-500/60 bg-emerald-950/50 text-emerald-200';
                            } else if (isPicked) {
                              style = 'border-red-500/60 bg-red-950/50 text-red-200';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className="text-xs text-slate-300 leading-relaxed pt-1">
                          <span className="font-semibold text-cyan-300">Explanation:</span> {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
