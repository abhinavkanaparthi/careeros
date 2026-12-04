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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Adaptive Career Roadmap</h1>
          <p className="text-sm text-slate-300 mt-1 tabular-nums">
            Target Role: <span className="font-semibold text-cyan-300">{formatProfileField(profile.targetRole)}</span> ·{' '}
            <span className="font-mono text-cyan-400">{completedCount}</span> of <span className="font-mono text-slate-300">{allTasks.length}</span> tasks completed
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <Pencil className="w-4 h-4 text-cyan-400" />
            <span>Edit Career Goal / Skills</span>
          </button>

          {roadmap.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowAddTask((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                {showAddTask ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4 text-cyan-400" />}
                <span>{showAddTask ? 'Close Form' : 'Add Custom Task'}</span>
              </button>

              <button
                type="button"
                onClick={() => exportRoadmapPdf(profile, roadmap)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:from-blue-500 hover:to-indigo-500 transition-all shadow-md shadow-blue-900/30 whitespace-nowrap"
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
          className="p-6 rounded-2xl border border-cyan-400/40 bg-[#091530]/95 backdrop-blur-xl shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">
              Update Dream Career or Skills &amp; Auto-Adapt Roadmap
            </h2>
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Dream Career</label>
              <input
                type="text"
                required
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Technical Skills (comma-separated)
              </label>
              <input
                type="text"
                required
                value={skillsDraft}
                onChange={(e) => setSkillsDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isRegenerating}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white text-xs font-semibold hover:opacity-95 shadow-md shadow-cyan-500/20 disabled:opacity-60"
            >
              Save &amp; Regenerate Roadmap
            </button>
          </div>
        </form>
      )}

      {/* Skill Assessment & Certifications Card */}
      {roadmapAssessment && (
        <section className="p-6 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">
              Current Skill Assessment &amp; Target Requirements
            </h2>
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 px-2.5 py-0.5 rounded-full bg-cyan-950/40 border border-cyan-500/30">
              Verified Analysis
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {roadmapAssessment.currentSkillSummary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-white/10 text-xs">
            <div>
              <p className="font-semibold text-cyan-300 mb-1.5">Required Skills for Role</p>
              <p className="text-slate-300 leading-relaxed">
                {roadmapAssessment.requiredTargetSkills.join(' · ') || 'Not generated yet'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-amber-400 mb-1.5">Identified Skill Gaps</p>
              <p className="text-slate-300 leading-relaxed">
                {roadmapAssessment.identifiedSkillGaps.join(' · ') || 'None identified'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-violet-300 mb-1.5 inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-violet-400" />
                <span>Recommended Certifications</span>
              </p>
              <ul className="space-y-1 text-slate-300 list-disc pl-4">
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
          className="p-6 rounded-2xl border border-cyan-400/30 bg-[#091530]/95 backdrop-blur-xl shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">Add Custom Roadmap Task</h2>
            <button type="button" onClick={() => setShowAddTask(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={targetPhaseId}
              onChange={(e) => setTargetPhaseId(e.target.value)}
              aria-label="Roadmap Horizon"
              className="px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0A1228] text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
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
              className="px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0A1228] text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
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
              className="px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Task title (e.g., Implement JWT authentication in Express API)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <input
            type="text"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Optional details or success criteria"
            className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowAddTask(false)}
              className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white text-xs font-semibold hover:opacity-95 shadow-md shadow-cyan-500/20"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Adapt & Filter Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10"
          role="tablist"
          aria-label="Filter roadmap tasks by category"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filter === cat
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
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
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <button
            type="submit"
            disabled={isRegenerating || !profileReady}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:opacity-95 disabled:opacity-60 transition-all shadow-md shadow-cyan-500/20 whitespace-nowrap shrink-0"
          >
            {isRegenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            <span>{isRegenerating ? 'Adapting...' : roadmap.length > 0 ? 'Adapt Roadmap' : 'Generate Roadmap'}</span>
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/40 bg-red-950/40 text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      {/* Empty State or Phases */}
      {roadmap.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-white/15 bg-[#081024]/85 backdrop-blur-xl shadow-xl space-y-3">
          <Sparkles className="w-8 h-8 text-cyan-400 mx-auto" />
          <h2 className="font-display text-lg font-bold text-white">
            Your Adaptive Roadmap Awaits
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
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
                className="rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-xl overflow-hidden"
              >
                <div className="px-6 py-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono text-cyan-300 font-semibold">{phase.timeframe}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-mono text-slate-300">
                        {phaseDone} / {phase.tasks.length} completed
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-white mt-1">
                      {phase.phaseTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">{phase.objective}</p>
                  </div>
                </div>

                {visibleTasks.length === 0 ? (
                  <p className="px-6 py-6 text-sm text-slate-400">
                    No tasks match the &quot;{filter}&quot; filter in this horizon.
                  </p>
                ) : (
                  <div className="divide-y divide-white/10">
                    {visibleTasks.map((task) => (
                      <div
                        key={task.id}
                        className="px-6 py-4 flex items-start gap-4 hover:bg-white/5 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => onCycleTaskStatus(phase.id, task.id)}
                          aria-label={`Toggle completion status for ${task.title}`}
                          className="mt-0.5 shrink-0 text-slate-500 hover:text-cyan-400 transition-colors"
                        >
                          {task.status === 'completed' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : task.status === 'in_progress' ? (
                            <Clock className="w-5 h-5 text-amber-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-600" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3
                              className={`text-sm font-semibold ${
                                task.status === 'completed'
                                  ? 'line-through text-slate-500'
                                  : 'text-white'
                              }`}
                            >
                              {task.title}
                            </h3>
                            <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                              {task.category} · {task.estimatedHours}h ·{' '}
                              <span className={task.status === 'completed' ? 'text-emerald-400 font-semibold' : task.status === 'in_progress' ? 'text-amber-400 font-semibold' : ''}>
                                {task.status === 'completed'
                                  ? 'Done'
                                  : task.status === 'in_progress'
                                    ? 'In Progress'
                                    : 'To Do'}
                              </span>
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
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
