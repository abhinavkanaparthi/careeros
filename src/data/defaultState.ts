import { CareerWorkspaceState, KnownAccountSummary } from '../types/career';

export const USER_WORKSPACE_CACHE_PREFIX = 'careernova_ai_user_workspace_v2_';
export const KNOWN_ACCOUNTS_KEY = 'careernova_ai_known_accounts_v1';
export const THEME_STORAGE_KEY = 'careernova_ai_theme_v1';

export function createEmptyWorkspaceState(
  uid = '',
  seed?: { name?: string; email?: string; photoURL?: string }
): CareerWorkspaceState {
  const now = new Date().toISOString();
  const cleanName = (seed?.name || '').trim();
  const cleanEmail = (seed?.email || '').trim();
  const cleanPhoto = (seed?.photoURL || '').trim();

  return {
    clientId: uid,
    hasSeenIntro: true,
    hasCompletedOnboarding: false,
    onboardingStep: 1,
    profile: {
      uid,
      name: cleanName,
      email: cleanEmail,
      photoURL: cleanPhoto,
      ageOrDob: '',
      educationStage: '',
      college: '',
      branch: '',
      collegeAndBranch: '',
      fieldOfStudy: '',
      currentAcademicYear: '',
      location: '',
      preferredLanguage: 'English',
      targetRole: '',
      primaryGoal: '',
      experienceLevel: 'Beginner',
      dailyLearningTime: '',
      weeklyHours: 0,
      learningPreferences: [],
      currentSkills: [],
      programmingLanguages: [],
      interests: [],
      completedProjectsSummary: '',
      githubUrl: '',
      linkedinUrl: '',
      portfolioUrl: '',
    },
    recommendations: [],
    roadmapAssessment: null,
    roadmap: [],
    projects: [],
    learningHistory: [],
    studySchedule: null,
    skillGapReport: null,
    opportunityMatches: [],
    savedOpportunityIds: [],
    opportunityApplications: {},
    interviewSessionsCount: 0,
    identityAssets: null,
    atsFeedback: null,
    resume: {
      fullName: cleanName,
      email: cleanEmail,
      phone: '',
      location: '',
      headline: '',
      summary: '',
      links: '',
      education: [],
      experiences: [],
      projects: [],
      skills: [],
    },
    agentMessages: [
      {
        id: 'welcome-msg',
        role: 'assistant',
        content: cleanName
          ? `Welcome, ${cleanName}. Once you finish your CareerNova AI profile setup, I will tailor roadmaps, skill gaps, and project guidance specifically to your education, skills, and dream career.`
          : 'Welcome to CareerNova AI. Complete your student profile so I can personalize your career roadmap, skill gaps, and project guidance.',
        timestamp: now,
      },
    ],
    activityDates: [],
    lastUpdatedAt: now,
  };
}

// Keep alias strictly for any legacy test helper needing an explicit neutral blank template
export const DEFAULT_WORKSPACE_STATE: CareerWorkspaceState = createEmptyWorkspaceState('');

export function loadWorkspaceState(): CareerWorkspaceState {
  return loadUserCachedWorkspace('default_guest') || createEmptyWorkspaceState('default_guest');
}

export function saveWorkspaceState(state: CareerWorkspaceState): void {
  saveUserCachedWorkspace(state.clientId || 'default_guest', state);
}

export function loadUserCachedWorkspace(uid: string): CareerWorkspaceState | null {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(`${USER_WORKSPACE_CACHE_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const base = createEmptyWorkspaceState(uid);
    return {
      ...base,
      ...parsed,
      clientId: uid,
      profile: {
        ...base.profile,
        ...(parsed.profile || {}),
        uid,
      },
      resume: {
        ...base.resume,
        ...(parsed.resume || {}),
      },
      opportunityApplications: parsed.opportunityApplications || {},
      activityDates: Array.isArray(parsed.activityDates) ? parsed.activityDates : [],
    };
  } catch {
    return null;
  }
}

export function saveUserCachedWorkspace(uid: string, state: CareerWorkspaceState): void {
  if (!uid) return;
  try {
    localStorage.setItem(
      `${USER_WORKSPACE_CACHE_PREFIX}${uid}`,
      JSON.stringify({
        ...state,
        clientId: uid,
        lastUpdatedAt: new Date().toISOString(),
      })
    );
  } catch (err) {
    console.error('Failed to persist user cache locally:', err);
  }
}

export function clearUserCachedWorkspace(uid: string): void {
  if (!uid) return;
  try {
    localStorage.removeItem(`${USER_WORKSPACE_CACHE_PREFIX}${uid}`);
  } catch {
    // ignore storage errors
  }
}

export function loadKnownAccounts(): KnownAccountSummary[] {
  try {
    const raw = localStorage.getItem(KNOWN_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((a) => a && typeof a.uid === 'string' && typeof a.email === 'string');
  } catch {
    return [];
  }
}

export function upsertKnownAccount(account: KnownAccountSummary): KnownAccountSummary[] {
  const existing = loadKnownAccounts().filter((a) => a.uid !== account.uid);
  const next = [account, ...existing].slice(0, 6);
  try {
    localStorage.setItem(KNOWN_ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function removeKnownAccount(uid: string): KnownAccountSummary[] {
  const next = loadKnownAccounts().filter((a) => a.uid !== uid);
  try {
    localStorage.setItem(KNOWN_ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
