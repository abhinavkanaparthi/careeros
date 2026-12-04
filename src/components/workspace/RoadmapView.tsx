import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Download,
  Loader2,
  Plus,
  RefreshCw,
  AlertCircle,
  X,
  Pencil,
  Award,
  Sparkles,
} from 'lucide-react';
import { RoadmapAssessment, RoadmapPhase, RoadmapTask, StudentProfile } from '../../types/career';
import { regenerateRoadmap } from '../../services/api';
import { exportRoadmapPdf } from '../../utils/pdfExport';
import { formatProfileField, hasRequiredProfileForAi } from '../../utils/careerMetrics';

interface RoadmapViewProps {
  profile: StudentProfile;
  roadmap: RoadmapPhase[];
  roadmapAssessment: RoadmapAssessment | null;
  onCycleTaskStatus: (phaseId: string, taskId: string) => void;
  onReplaceRoadmap: (roadmap: RoadmapPhase[], assessment?: RoadmapAssessment | null) => void;
  onAddCustomTask: (phaseId: string, task: RoadmapTask) => void;
  onUpdateProfileAndSync?: (updatedProfile: StudentProfile) => Promise<void>;
}

const CATEGORIES = ['All', 'Fundamentals', 'Project', 'Interview', 'Portfolio'] as const;

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  profile,
  roadmap,
  roadmapAssessment,
  onCycleTaskStatus,
  onReplaceRoadmap,
  onAddCustomTask,
  onUpdateProfileAndSync,
}) => {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [focusNote, setFocusNote] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showAddTask, setShowAddTask] = useState(false);
  const [targetPhaseId, setTargetPhaseId] = useState(roadmap[0]?.id || 'phase-1');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<RoadmapTask['category']>('Fundamentals');
  const [newHours, setNewHours] = useState(4);

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(profile.targetRole);
  const [skillsDraft, setSkillsDraft] = useState(profile.currentSkills.join(', '));

  const allTasks = roadmap.flatMap((p) => p.tasks);
  const completedCount = allTasks.filter((t) => t.status === 'completed').length;
  const profileReady = hasRequiredProfileForAi(profile);

  const handleRegenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileReady) {
      setError('Complete your student name, education stage, dream career, and at least one technical skill first.');
      return;
    }
    setIsRegenerating(true);
    setError(null);
    try {
      const result = await regenerateRoadmap(profile, focusNote);
      if (result.roadmap?.length) {
        onReplaceRoadmap(result.roadmap, result.roadmapAssessment || roadmapAssessment);
        setFocusNote('');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleSaveInlineGoalAndUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextSkills = skillsDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const updatedProfile: StudentProfile = {
      ...profile,
      targetRole: goalDraft.trim() || profile.targetRole,
      currentSkills: nextSkills.length > 0 ? nextSkills : profile.currentSkills,
    };
    setEditingGoal(false);
    if (onUpdateProfileAndSync) {
      setIsRegenerating(true);
      setError(null);
      try {
        await onUpdateProfileAndSync(updatedProfile);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsRegenerating(false);
      }
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || roadmap.length === 0) return;
    onAddCustomTask(targetPhaseId || roadmap[0].id, {
      id: `custom-task-${Date.now()}`,
      title: newTitle.trim(),
      description: newDescription.trim() || 'Custom learning milestone added to your roadmap.',
      category: newCategory,
      estimatedHours: Math.max(1, Number(newHours) || 2),
      status: 'todo',
    });
    setNewTitle('');
    setNewDescription('');
    setShowAddTask(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Adaptive Career Roadmap</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
            Target: <span className="font-medium text-slate-800 dark:text-slate-200">{formatProfileField(profile.targetRole)}</span> ·{' '}
            {completedCount} of {allTasks.length} tasks completed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setGoalDraft(profile.targetRole);
              setSkillsDraft(profile.currentSkills.join(', '));
              setEditingGoal((v) => !v);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Pencil className="w-4 h-4" />
            <span>Edit Career Goal / Skills</span>
          </button>

          {roadmap.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowAddTask((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                {showAddTask ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{showAddTask ? 'Close Form' : 'Add Custom Task'}</span>
              </button>

              <button
                type="button"
                onClick={() => exportRoadmapPdf(profile, roadmap)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Export PDF</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inline Goal & Skills Auto-Update Form */}
      {editingGoal && (
        <form
          onSubmit={handleSaveInlineGoalAndUpdate}
          className="p-5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-[#0D1526] space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Update Dream Career or Skills &amp; Auto-Adapt Roadmap
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Dream Career</label>
              <input
                type="text"
                required
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Technical Skills (comma-separated)
              </label>
              <input
                type="text"
                required
                value={skillsDraft}
                onChange={(e) => setSkillsDraft(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isRegenerating}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              Save &amp; Regenerate Roadmap
            </button>
          </div>
        </form>
      )}

      {/* Skill Assessment & Certifications Card */}
      {roadmapAssessment && (
        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Current Skill Assessment &amp; Target Requirements
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {roadmapAssessment.currentSkillSummary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1.5">Required Skills for Role</p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {roadmapAssessment.requiredTargetSkills.join(' · ') || 'Not generated yet'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-amber-700 dark:text-amber-400 mb-1.5">Identified Skill Gaps</p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {roadmapAssessment.identifiedSkillGaps.join(' · ') || 'None identified'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-blue-600 dark:text-cyan-400 mb-1.5 inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>Recommended Certifications</span>
              </p>
              <ul className="space-y-1 text-slate-600 dark:text-slate-400 list-disc pl-4">
                {roadmapAssessment.recommendedCertifications.map((cert, i) => (
                  <li key={i}>{cert}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {showAddTask && (
        <form
          onSubmit={handleCreateTask}
          className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Add Custom Roadmap Task</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={targetPhaseId}
              onChange={(e) => setTargetPhaseId(e.target.value)}
              aria-label="Roadmap Horizon"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            >
              {roadmap.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.phaseTitle}
                </option>
              ))}
            </select>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as RoadmapTask['category'])}
              aria-label="Task Category"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            >
              <option value="Fundamentals">Fundamentals</option>
              <option value="Project">Project</option>
              <option value="Interview">Interview</option>
              <option value="Portfolio">Portfolio</option>
            </select>
            <input
              type="number"
              min={1}
              max={60}
              value={newHours}
              onChange={(e) => setNewHours(Number(e.target.value))}
              placeholder="Hours"
              aria-label="Estimated hours"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm tabular-nums"
            />
          </div>
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Task title (e.g., Implement JWT authentication in Express API)"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
          <input
            type="text"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Optional details or success criteria"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Adapt & Filter Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          role="tablist"
          aria-label="Filter roadmap tasks by category"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                filter === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <form onSubmit={handleRegenerate} className="flex flex-col sm:flex-row gap-2 flex-1 max-w-xl">
          <input
            type="text"
            value={focusNote}
            onChange={(e) => setFocusNote(e.target.value)}
            placeholder="Adjustment prompt (e.g., Focus on PyTorch & ML math foundations)"
            className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isRegenerating || !profileReady}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isRegenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            <span>{isRegenerating ? 'Adapting...' : roadmap.length > 0 ? 'Adapt Roadmap' : 'Generate Roadmap'}</span>
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Empty State or Phases */}
      {roadmap.length === 0 ? (
        <div className="p-12 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526] space-y-3">
          <Sparkles className="w-8 h-8 text-blue-500 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Your Adaptive Roadmap Awaits
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            Click &quot;Generate Roadmap&quot; above once your student profile is ready to build a tailored 30-day,
            3-month, and 6-month plan for {formatProfileField(profile.targetRole)}.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {roadmap.map((phase) => {
            const visibleTasks = filter === 'All' ? phase.tasks : phase.tasks.filter((t) => t.category === filter);
            const phaseDone = phase.tasks.filter((t) => t.status === 'completed').length;

            return (
              <section
                key={phase.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] overflow-hidden"
              >
                <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono">{phase.timeframe}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {phaseDone}/{phase.tasks.length} completed
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                      {phase.phaseTitle}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{phase.objective}</p>
                  </div>
                </div>

                {visibleTasks.length === 0 ? (
                  <p className="px-6 py-6 text-sm text-slate-500 dark:text-slate-400">
                    No tasks match the &quot;{filter}&quot; filter in this horizon.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {visibleTasks.map((task) => (
                      <div
                        key={task.id}
                        className="px-6 py-4 flex items-start gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => onCycleTaskStatus(phase.id, task.id)}
                          aria-label={`Toggle completion status for ${task.title}`}
                          className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {task.status === 'completed' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          ) : task.status === 'in_progress' ? (
                            <Clock className="w-5 h-5 text-amber-500" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3
                              className={`text-sm font-semibold ${
                                task.status === 'completed'
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {task.title}
                            </h3>
                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                              {task.category} · {task.estimatedHours}h ·{' '}
                              {task.status === 'completed'
                                ? 'Done'
                                : task.status === 'in_progress'
                                  ? 'In Progress'
                                  : 'To Do'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                            {task.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
