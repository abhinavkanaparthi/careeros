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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Personalized Learning Engine
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Daily study schedules calibrated to {formatProfileField(profile.dailyLearningTime)}, skill gap analysis for{' '}
            {formatProfileField(profile.targetRole)}, coding challenges, and multi-language guides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleBuildSchedule}
            disabled={isPlanningSchedule || !profileReady}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isPlanningSchedule ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4 text-cyan-500" />}
            <span>{isPlanningSchedule ? 'Building Schedule...' : 'Generate Weekly Study Plan'}</span>
          </button>

          <button
            type="button"
            onClick={handleAnalyzeGaps}
            disabled={isAnalyzingGaps || !profileReady}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isAnalyzingGaps ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-blue-500" />}
            <span>{isAnalyzingGaps ? 'Analyzing Skill Gaps...' : 'Analyze Priority Skill Gaps'}</span>
          </button>
        </div>
      </div>

      {/* Personalized Daily & Weekly Study Schedule */}
      {studySchedule && (
        <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Daily Study Routine ({formatProfileField(profile.dailyLearningTime)})
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {studySchedule.dailyRoutineSummary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {studySchedule.dailyBlocks.map((block, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
              >
                <p className="text-xs font-mono text-blue-600 dark:text-cyan-400">
                  {block.slot} · {block.duration}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">{block.focus}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">Weekly Study Goals</p>
            <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-400 space-y-1">
              {studySchedule.weeklyGoals.map((goal, idx) => (
                <li key={idx}>{goal}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Skill Gap Report Card */}
      {skillGapReport && (
        <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Priority Skill Gaps</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Recommended Languages: {skillGapReport.recommendedLanguages.join(' · ')}
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {skillGapReport.learningPathSummary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {skillGapReport.priorityGaps.map((gap, i) => (
              <div
                key={i}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">~{gap.estimatedWeeks}w focus</span>
                  </div>
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white mt-1">{gap.skill}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{gap.whyNeeded}</p>
                </div>
                <button
                  type="button"
                  disabled={isLoading || !profileReady}
                  onClick={() => handleGenerate(gap.skill)}
                  className="text-left text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Study {gap.skill} →
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Topic Generator Bar */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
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
            className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Lesson difficulty"
            className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <select
            value={explanationLanguage}
            onChange={(e) => setExplanationLanguage(e.target.value)}
            aria-label="Explanation Language"
            className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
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
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
            <span>{isLoading ? 'Creating Guide...' : 'Generate Lesson'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Suggested:</span>
          {SUGGESTED_TOPICS.map((item) => (
            <button
              key={item}
              type="button"
              disabled={isLoading || !profileReady}
              onClick={() => handleGenerate(item)}
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3">
            Saved Lessons ({learningHistory.length})
          </h2>
          {learningHistory.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Generate your first lesson above to build your personal study library.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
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
                      ? 'text-blue-600 dark:text-blue-400 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <p className="text-sm truncate">{mod.topic}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {mod.difficulty} · {mod.completed ? 'Completed' : 'In Study'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          {!activeModule ? (
            <div className="p-12 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526]">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-900 dark:text-white">Pick a suggested topic or enter your own</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Each module includes core concepts, a coding challenge, a practical exercise, and a 3-question check quiz.
              </p>
            </div>
          ) : (
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{activeModule.difficulty} Module</p>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
                    {activeModule.topic}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onMarkModuleComplete(activeModule.id);
                    setActiveModule({ ...activeModule, completed: true });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    activeModule.completed
                      ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{activeModule.completed ? 'Completed' : 'Mark Completed'}</span>
                </button>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{activeModule.summary}</p>

              <div className="space-y-3">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">Core Concepts</h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                  {activeModule.coreConcepts.map((concept, idx) => (
                    <div key={idx} className="p-4">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        0{idx + 1}. {concept.title}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {concept.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {activeModule.codingChallenge && (
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-1 inline-flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Coding Challenge</span>
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{activeModule.codingChallenge}</p>
                </div>
              )}

              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Practical Exercise</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{activeModule.handsOnExercise}</p>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2">
                  Recommended Free Documentation &amp; Guides
                </h3>
                <div className="space-y-2">
                  {activeModule.recommendedResources.map((res, idx) => (
                    <a
                      key={idx}
                      href={`https://www.google.com/search?q=${encodeURIComponent(res.searchQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors text-sm"
                    >
                      <span>
                        <span className="font-medium text-slate-900 dark:text-white">{res.title}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">· {res.type}</span>
                      </span>
                      <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Knowledge Check Quiz
                </h3>
                {activeModule.quizQuestions.map((q, qIdx) => {
                  const chosen = selectedAnswers[qIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={qIdx}
                      className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-3"
                    >
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isCorrect = oIdx === q.correctIndex;
                          const isPicked = chosen === oIdx;
                          let style =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-500';
                          if (answered) {
                            if (isCorrect) {
                              style = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200';
                            } else if (isPicked) {
                              style = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-colors ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">Explanation:</span> {q.explanation}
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
