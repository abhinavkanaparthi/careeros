import { CareerWorkspaceState, StudentProfile } from '../types/career';

export interface DashboardMetrics {
  completedTasks: number;
  totalTasks: number;
  roadmapCompletionPct: number;
  completedMilestones: number;
  totalMilestones: number;
  projectMilestonePct: number;
  completedModules: number;
  totalModules: number;
  shippedProjectsCount: number;
  activeProjectsCount: number;
  appliedOpportunitiesCount: number;
  savedOpportunitiesCount: number;
  learningStreakDays: number;
  skillCoveragePct: number;
  categoryBreakdown: { category: string; completed: number; total: number }[];
}

export function formatProfileField(value: string | undefined | null): string {
  if (!value || !value.trim()) return 'Not provided';
  return value.trim();
}

export function computeLearningStreak(activityDates: string[], referenceDate = new Date()): number {
  if (!Array.isArray(activityDates) || activityDates.length === 0) return 0;
  const uniqueDays = new Set(activityDates.map((d) => d.slice(0, 10)));

  const formatDay = (date: Date) => date.toISOString().slice(0, 10);
  const today = new Date(Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), referenceDate.getUTCDate()));
  const yesterday = new Date(today);
  yesterday.setUTCDate(today.getUTCDate() - 1);

  let cursor: Date | null = null;
  if (uniqueDays.has(formatDay(today))) {
    cursor = today;
  } else if (uniqueDays.has(formatDay(yesterday))) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (cursor && uniqueDays.has(formatDay(cursor))) {
    streak += 1;
    const prev: Date = new Date(cursor);
    prev.setUTCDate(cursor.getUTCDate() - 1);
    cursor = prev;
  }
  return streak;
}

export function computeDashboardMetrics(workspace: CareerWorkspaceState, referenceDate = new Date()): DashboardMetrics {
  const allTasks = workspace.roadmap.flatMap((p) => p.tasks);
  const completedTasks = allTasks.filter((t) => t.status === 'completed').length;
  const totalTasks = allTasks.length;
  const roadmapCompletionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const allMilestones = workspace.projects.flatMap((p) => p.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const totalMilestones = allMilestones.length;
  const projectMilestonePct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const completedModules = workspace.learningHistory.filter((m) => m.completed).length;
  const totalModules = workspace.learningHistory.length;

  const shippedProjectsCount = workspace.projects.filter((p) => p.status === 'shipped').length;
  const activeProjectsCount = workspace.projects.filter((p) => p.status !== 'shipped').length;

  const appliedOpportunitiesCount = Object.values(workspace.opportunityApplications || {}).filter(
    (status) => status === 'Applied' || status === 'Submitted'
  ).length;
  const savedOpportunitiesCount = workspace.savedOpportunityIds.length;

  const learningStreakDays = computeLearningStreak(workspace.activityDates || [], referenceDate);

  const requiredSkills = workspace.roadmapAssessment?.requiredTargetSkills || [];
  const knownLower = new Set(
    [...(workspace.profile.currentSkills || []), ...(workspace.profile.programmingLanguages || [])].map((s) =>
      s.toLowerCase().trim()
    )
  );
  const matchedSkillCount = requiredSkills.filter((req) => knownLower.has(req.toLowerCase().trim())).length;
  const skillCoveragePct =
    requiredSkills.length > 0
      ? Math.round((matchedSkillCount / requiredSkills.length) * 100)
      : knownLower.size > 0
        ? Math.min(100, knownLower.size * 12)
        : 0;

  const categories = ['Fundamentals', 'Project', 'Interview', 'Portfolio'] as const;
  const categoryBreakdown = categories.map((category) => {
    const items = allTasks.filter((t) => t.category === category);
    return {
      category,
      completed: items.filter((t) => t.status === 'completed').length,
      total: items.length,
    };
  });

  return {
    completedTasks,
    totalTasks,
    roadmapCompletionPct,
    completedMilestones,
    totalMilestones,
    projectMilestonePct,
    completedModules,
    totalModules,
    shippedProjectsCount,
    activeProjectsCount,
    appliedOpportunitiesCount,
    savedOpportunitiesCount,
    learningStreakDays,
    skillCoveragePct,
    categoryBreakdown,
  };
}

export function sanitizeExternalUrl(url: string | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function validateStudentProfile(profile: Partial<StudentProfile>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!profile.name || profile.name.trim().length < 2) {
    errors.push('Full name must be at least 2 characters.');
  }
  if (!profile.ageOrDob || !profile.ageOrDob.trim()) {
    errors.push('Age or date of birth is required.');
  }
  if (!profile.educationStage || !profile.educationStage.trim()) {
    errors.push('Education level is required.');
  }
  if (!profile.college || !profile.college.trim()) {
    errors.push('College or institution name is required.');
  }
  if (!profile.branch || !profile.branch.trim()) {
    errors.push('Branch or major is required.');
  }
  if (!profile.currentAcademicYear || !profile.currentAcademicYear.trim()) {
    errors.push('Current academic year is required.');
  }
  if (!profile.targetRole || !profile.targetRole.trim()) {
    errors.push('Dream career / target role is required.');
  }
  if (!Array.isArray(profile.currentSkills) || profile.currentSkills.length === 0) {
    errors.push('Select at least one technical skill.');
  }
  return { valid: errors.length === 0, errors };
}

export function hasRequiredProfileForAi(profile: Partial<StudentProfile> | null | undefined): boolean {
  if (!profile) return false;
  return Boolean(
    profile.name?.trim() &&
      profile.educationStage?.trim() &&
      profile.targetRole?.trim() &&
      Array.isArray(profile.currentSkills) &&
      profile.currentSkills.length > 0
  );
}
