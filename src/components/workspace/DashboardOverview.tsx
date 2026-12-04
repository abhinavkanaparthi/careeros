import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  FolderKanban,
  Sparkles,
  BookOpen,
  Flame,
  CalendarCheck,
  AlertCircle,
} from 'lucide-react';
import { CareerWorkspaceState, RoadmapTask, WorkspaceSection } from '../../types/career';
import { computeDashboardMetrics, formatProfileField, hasRequiredProfileForAi } from '../../utils/careerMetrics';

interface DashboardOverviewProps {
  workspace: CareerWorkspaceState;
  onNavigate: (section: WorkspaceSection) => void;
  onCycleTaskStatus: (phaseId: string, taskId: string) => void;
  onOpenOnboarding?: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  workspace,
  onNavigate,
  onCycleTaskStatus,
  onOpenOnboarding,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const metrics = computeDashboardMetrics(workspace);
  const profileReady = hasRequiredProfileForAi(workspace.profile);

  const allTasks: { phaseId: string; phaseTitle: string; task: RoadmapTask }[] = workspace.roadmap.flatMap((phase) =>
    phase.tasks.map((task) => ({
      phaseId: phase.id,
      phaseTitle: phase.phaseTitle,
      task,
    }))
  );

  const remainingTasks = allTasks.filter((item) => item.task.status !== 'completed');
  const activeProjects = workspace.projects.filter((p) => p.status !== 'shipped');
  const weeklyGoals =
    workspace.studySchedule?.weeklyGoals?.length
      ? workspace.studySchedule.weeklyGoals
      : remainingTasks.slice(0, 3).map((t) => `${t.task.title} (${t.task.estimatedHours}h)`);

  const trackedOpps = Object.entries(workspace.opportunityApplications || {});
  const displayName = formatProfileField(workspace.profile.name);
  const displayAge = formatProfileField(workspace.profile.ageOrDob);
  const displayCollege = formatProfileField(workspace.profile.college);
  const displayBranch = formatProfileField(workspace.profile.branch);
  const displayEducation = formatProfileField(workspace.profile.educationStage);
  const displayYear = formatProfileField(workspace.profile.currentAcademicYear);
  const displayTarget = formatProfileField(workspace.profile.targetRole);
  const displayDailyTime = formatProfileField(workspace.profile.dailyLearningTime);

  return (
    <div className="space-y-8">
      {/* Missing profile completion callout when required info is missing */}
      {!profileReady && (
        <div className="p-5 rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Complete your student profile to unlock personalized AI guidance
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Some required details (name, education, dream career, or skills) are currently missing.
              </p>
            </div>
          </div>
          {onOpenOnboarding && (
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              Complete Onboarding
            </button>
          )}
        </div>
      )}

      {/* Personalized Welcome Header with Actual Profile Photo & Student Identity */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 p-6 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-xl relative overflow-hidden">
        {/* Subtle glow accent in card header */}
        <div className="pointer-events-none absolute -right-20 -top-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
        
        <div className="flex items-start sm:items-center gap-4 relative z-10">
          {workspace.profile.photoURL && !imgFailed ? (
            <img
              src={workspace.profile.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-400/30 shadow-lg shadow-cyan-500/10 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 via-blue-600/30 to-violet-600/20 border border-cyan-400/30 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/10">
              <span className="font-display text-lg font-bold text-cyan-200">
                {(workspace.profile.name || workspace.profile.email || 'CN').slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-cyan-400 mb-1">
              <span>{displayEducation}</span>
              <span className="text-slate-600">·</span>
              <span>{displayYear}</span>
              <span className="text-slate-600">·</span>
              <span>{displayCollege} ({displayBranch})</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {workspace.profile.name.trim() ? `Welcome back, ${displayName}` : 'Welcome to CareerNova AI'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 flex flex-wrap items-center gap-2">
              <span>Target Role: <strong className="text-cyan-200 font-semibold">{displayTarget}</strong></span>
              <span className="text-slate-600">·</span>
              <span>Age/DOB: <span className="tabular-nums font-mono text-slate-300">{displayAge}</span></span>
              <span className="text-slate-600">·</span>
              <span>Daily Pace: <span className="tabular-nums font-mono text-slate-300">{displayDailyTime}</span></span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <button
            type="button"
            onClick={() => onNavigate('agent')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:opacity-95 shadow-md shadow-cyan-500/20 transition-all whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-cyan-200" />
            <span>Ask AI Career Agent</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <span>View Full Roadmap</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* 4 Real Career Readiness Metrics (Zero Fake Numbers) with Glowing Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Roadmap Progress</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {metrics.completedTasks} <span className="text-sm font-normal text-slate-400">/ {metrics.totalTasks}</span>
            </p>
            <span className="font-mono text-xs font-bold text-cyan-400 tabular-nums">
              {metrics.roadmapCompletionPct}%
            </span>
          </div>
          <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${metrics.totalTasks > 0 ? metrics.completedTasks / metrics.totalTasks : 0})` }}
            />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Skill Coverage</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {metrics.skillCoveragePct}%
            </p>
            <span className="text-xs font-medium text-slate-400 tabular-nums">
              {workspace.profile.currentSkills.length} verified
            </span>
          </div>
          <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-teal-400 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${metrics.skillCoveragePct / 100})` }}
            />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-violet-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Project Milestones</span>
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {metrics.completedMilestones} <span className="text-sm font-normal text-slate-400">/ {metrics.totalMilestones}</span>
            </p>
            <span className="font-mono text-xs font-bold text-violet-300 tabular-nums">
              {metrics.shippedProjectsCount} shipped
            </span>
          </div>
          <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${metrics.projectMilestonePct / 100})` }}
            />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Study Streak & Ops</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <p className="font-mono text-2xl font-bold text-white tabular-nums inline-flex items-center gap-1.5">
              <span>{metrics.learningStreakDays}d</span>
            </p>
            <span className="text-xs font-medium text-slate-400 tabular-nums">
              {metrics.completedModules}/{metrics.totalModules} modules
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-3 tabular-nums">
            {metrics.appliedOpportunitiesCount} applied · {metrics.savedOpportunitiesCount} saved tracks
          </p>
        </div>
      </div>

      {/* Category Progress Chart + Weekly Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Skill & Domain Progress Breakdown
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Computed directly from your saved roadmap tasks across Fundamentals, Projects, Interview, and Portfolio
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              Open Roadmap →
            </button>
          </div>

          <div className="space-y-3.5 pt-1">
            {metrics.categoryBreakdown.map((item) => {
              const ratio = item.total > 0 ? item.completed / item.total : 0;
              const pct = Math.round(ratio * 100);
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="w-full text-left group"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
                      {item.category}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {item.completed} / {item.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 transition-transform duration-300 origin-left"
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-white inline-flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-cyan-400" />
              <span>Weekly Focus & Schedule</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              Study Planner →
            </button>
          </div>

          {weeklyGoals.length === 0 ? (
            <div className="py-5 text-xs text-slate-400">
              No weekly goals generated yet. Complete your roadmap or open Learn &amp; Upskill to create a personalized
              weekly plan.
            </div>
          ) : (
            <ul className="space-y-2.5 text-sm">
              {weeklyGoals.map((goal, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 leading-relaxed hover:border-white/20 transition-colors"
                >
                  {goal}
                </li>
              ))}
            </ul>
          )}

          {workspace.recommendations.length > 0 && (
            <div className="pt-3 border-t border-white/10">
              <p className="text-xs font-semibold text-cyan-300 mb-1">AI Career Fit Top Track</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {workspace.recommendations[0].roleTitle} — {workspace.recommendations[0].firstMilestone}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Daily Tasks + Active Project & Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl p-6 shadow-xl">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Daily Tasks &amp; Next Priorities
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                {remainingTasks.length} roadmap tasks remaining
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              Manage all →
            </button>
          </div>

          {allTasks.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-white/15 rounded-xl space-y-2">
              <p className="text-sm font-semibold text-white">No career roadmap generated yet.</p>
              <p className="text-xs text-slate-400">
                Complete your profile and generate an adaptive roadmap tailored to your dream career.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold hover:from-blue-500 hover:to-indigo-500 shadow-md"
              >
                Go to Career Roadmap
              </button>
            </div>
          ) : remainingTasks.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-emerald-500/30 bg-emerald-950/20 rounded-xl">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-white">
                All current roadmap tasks are completed.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="mt-3 text-xs font-semibold text-cyan-400 hover:underline"
              >
                Adapt next horizon in Career Roadmap →
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {remainingTasks.slice(0, 5).map(({ phaseId, phaseTitle, task }) => (
                <div key={task.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onCycleTaskStatus(phaseId, task.id)}
                    aria-label={`Update status for ${task.title}`}
                    className="mt-0.5 text-slate-400 hover:text-cyan-400 transition-colors shrink-0"
                  >
                    {task.status === 'in_progress' ? (
                      <Clock className="w-5 h-5 text-amber-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-500" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white">{task.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {phaseTitle} · {task.category} · <span className="tabular-nums font-mono">{task.estimatedHours}h</span> ·{' '}
                      <span className={task.status === 'in_progress' ? 'text-amber-400 font-semibold' : ''}>
                        {task.status === 'in_progress' ? 'In Progress' : 'To Do'}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Active Portfolio Project */}
          <div className="rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-lg font-bold text-white">
                Current Portfolio Build
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
              >
                Open studio →
              </button>
            </div>

            {workspace.projects.length === 0 ? (
              <div className="py-6 text-center">
                <FolderKanban className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-200">
                  No project blueprints saved yet
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold hover:from-blue-500 hover:to-indigo-500 shadow-md"
                >
                  Build or Log a Project
                </button>
              </div>
            ) : (
              (() => {
                const featured = activeProjects[0] || workspace.projects[0];
                const doneMs = featured.milestones.filter((m) => m.completed).length;
                const totalMs = featured.milestones.length;
                return (
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{featured.difficulty}</span>
                      <span>·</span>
                      <span className="text-cyan-300 font-medium">
                        {featured.status === 'shipped'
                          ? 'Shipped'
                          : featured.status === 'building'
                            ? 'In Progress'
                            : 'Planned'}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white mt-1">
                      {featured.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      {featured.problemStatement}
                    </p>
                    <p className="text-xs text-slate-400 mt-3">
                      Stack: <span className="text-slate-300">{featured.techStack.join(' · ')}</span>
                    </p>
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                      <span className="text-slate-400">Milestones completed</span>
                      <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                        {doneMs} / {totalMs}
                      </span>
                    </div>
                  </div>
                );
              })()
            )}
          </div>

          {/* Student Skills & Quick Shortcuts */}
          <div className="rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl p-6 shadow-xl">
            <h2 className="font-display text-base font-bold text-white mb-2">
              Verified Student Snapshot
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-2">
              Skills:{' '}
              {workspace.profile.currentSkills.length > 0
                ? workspace.profile.currentSkills.join(' · ')
                : 'Not provided'}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Tracked opportunities: <span className="tabular-nums font-mono text-cyan-300">{trackedOpps.length}</span> · Saved:{' '}
              <span className="tabular-nums font-mono text-cyan-300">{workspace.savedOpportunityIds.length}</span>
            </p>
            <div className="divide-y divide-white/10">
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className="w-full py-2.5 first:pt-0 flex items-center justify-between text-left hover:text-cyan-300 transition-colors group"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-200 group-hover:text-cyan-300">
                  <Compass className="w-4 h-4 text-cyan-400" />
                  <span>Compare Recommended Career Paths</span>
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="w-full py-2.5 flex items-center justify-between text-left hover:text-cyan-300 transition-colors group"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-200 group-hover:text-cyan-300">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span>Open Study Planner &amp; Lessons</span>
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resume')}
                className="w-full py-2.5 last:pb-0 flex items-center justify-between text-left hover:text-cyan-300 transition-colors group"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-200 group-hover:text-cyan-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>ATS Review &amp; Resume PDF Export</span>
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
