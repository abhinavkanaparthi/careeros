import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CareerWorkspaceState, StudentProfile } from '../types/career';
import { createEmptyWorkspaceState, loadUserCachedWorkspace, saveUserCachedWorkspace } from '../data/defaultState';

const WORKSPACE_DOC_ID = 'state';
let firestoreQuotaExceeded = false;

function trimStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function trimStringList(list: unknown, maxItems: number, maxLen = 80): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((s) => s.trim().slice(0, maxLen))
    .slice(0, maxItems);
}

function isQuotaOrOfflineError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  const code = (error as { code?: string })?.code || '';
  return (
    msg.toLowerCase().includes('quota exceeded') ||
    msg.toLowerCase().includes('resource-exhausted') ||
    msg.toLowerCase().includes('offline') ||
    code === 'resource-exhausted' ||
    code === 'unavailable'
  );
}

export function buildFirestoreProfilePayload(
  uid: string,
  profile: StudentProfile,
  hasCompletedOnboarding: boolean,
  onboardingStep: 1 | 2 | 3,
  createdAt?: Timestamp | string
) {
  return {
    uid,
    name: trimStr(profile.name, 120),
    email: trimStr(profile.email, 160),
    photoURL: trimStr(profile.photoURL, 512),
    ageOrDob: trimStr(profile.ageOrDob, 40),
    education: trimStr(profile.educationStage, 120),
    college: trimStr(profile.college, 160),
    branch: trimStr(profile.branch, 160),
    academicYear: trimStr(profile.currentAcademicYear, 60),
    location: trimStr(profile.location, 120),
    preferredLanguage: trimStr(profile.preferredLanguage || 'English', 40),
    skills: trimStringList(profile.currentSkills, 40),
    programmingLanguages: trimStringList(profile.programmingLanguages, 30),
    interests: trimStringList(profile.interests, 30),
    dreamCareer: trimStr(profile.targetRole, 140),
    primaryGoal: trimStr(profile.primaryGoal, 400),
    experienceLevel: ['Beginner', 'Intermediate', 'Advanced'].includes(profile.experienceLevel)
      ? profile.experienceLevel
      : 'Beginner',
    learningPreferences: trimStringList(profile.learningPreferences, 15),
    dailyLearningTime: trimStr(profile.dailyLearningTime, 60),
    weeklyHours: Number.isFinite(profile.weeklyHours) ? Math.min(100, Math.max(0, Number(profile.weeklyHours))) : 0,
    completedProjectsSummary: trimStr(profile.completedProjectsSummary, 800),
    githubUrl: trimStr(profile.githubUrl, 300),
    linkedinUrl: trimStr(profile.linkedinUrl, 300),
    portfolioUrl: trimStr(profile.portfolioUrl, 300),
    hasCompletedOnboarding: Boolean(hasCompletedOnboarding),
    onboardingStep: onboardingStep === 2 || onboardingStep === 3 ? onboardingStep : 1,
    createdAt: createdAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export function buildFirestoreWorkspacePayload(
  uid: string,
  state: CareerWorkspaceState,
  createdAt?: Timestamp | string
) {
  return {
    uid,
    recommendations: (state.recommendations || []).slice(0, 12),
    roadmapAssessment: state.roadmapAssessment || null,
    roadmap: (state.roadmap || []).slice(0, 10),
    projects: (state.projects || []).slice(0, 30),
    learningHistory: (state.learningHistory || []).slice(0, 60),
    studySchedule: state.studySchedule || null,
    skillGapReport: state.skillGapReport || null,
    opportunityMatches: (state.opportunityMatches || []).slice(0, 40),
    savedOpportunityIds: trimStringList(state.savedOpportunityIds, 50, 80),
    opportunityApplications: state.opportunityApplications || {},
    interviewSessionsCount: Math.min(5000, Math.max(0, Number(state.interviewSessionsCount) || 0)),
    identityAssets: state.identityAssets || null,
    atsFeedback: state.atsFeedback || null,
    resume: state.resume,
    agentMessages: (state.agentMessages || []).slice(-120),
    activityDates: trimStringList(state.activityDates, 400, 20),
    createdAt: createdAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

function hydrateStateFromFirestoreDocs(
  uid: string,
  userData: Record<string, any> | undefined,
  workspaceData: Record<string, any> | undefined,
  authSeed?: { name?: string; email?: string; photoURL?: string }
): CareerWorkspaceState {
  const base = createEmptyWorkspaceState(uid, authSeed);
  if (!userData) return base;

  const college = typeof userData.college === 'string' ? userData.college : '';
  const branch = typeof userData.branch === 'string' ? userData.branch : '';

  const hydratedProfile: StudentProfile = {
    uid,
    name: typeof userData.name === 'string' && userData.name.trim() ? userData.name : authSeed?.name || '',
    email: typeof userData.email === 'string' && userData.email.trim() ? userData.email : authSeed?.email || '',
    photoURL: typeof userData.photoURL === 'string' ? userData.photoURL : authSeed?.photoURL || '',
    ageOrDob: typeof userData.ageOrDob === 'string' ? userData.ageOrDob : '',
    educationStage: typeof userData.education === 'string' ? userData.education : '',
    college,
    branch,
    collegeAndBranch: [college, branch].filter(Boolean).join(' · '),
    fieldOfStudy: branch || college,
    currentAcademicYear: typeof userData.academicYear === 'string' ? userData.academicYear : '',
    location: typeof userData.location === 'string' ? userData.location : '',
    preferredLanguage: typeof userData.preferredLanguage === 'string' ? userData.preferredLanguage : 'English',
    targetRole: typeof userData.dreamCareer === 'string' ? userData.dreamCareer : '',
    primaryGoal: typeof userData.primaryGoal === 'string' ? userData.primaryGoal : '',
    experienceLevel: ['Beginner', 'Intermediate', 'Advanced'].includes(userData.experienceLevel)
      ? userData.experienceLevel
      : 'Beginner',
    dailyLearningTime: typeof userData.dailyLearningTime === 'string' ? userData.dailyLearningTime : '',
    weeklyHours: typeof userData.weeklyHours === 'number' ? userData.weeklyHours : 0,
    learningPreferences: Array.isArray(userData.learningPreferences) ? userData.learningPreferences : [],
    currentSkills: Array.isArray(userData.skills) ? userData.skills : [],
    programmingLanguages: Array.isArray(userData.programmingLanguages) ? userData.programmingLanguages : [],
    interests: Array.isArray(userData.interests) ? userData.interests : [],
    completedProjectsSummary:
      typeof userData.completedProjectsSummary === 'string' ? userData.completedProjectsSummary : '',
    githubUrl: typeof userData.githubUrl === 'string' ? userData.githubUrl : '',
    linkedinUrl: typeof userData.linkedinUrl === 'string' ? userData.linkedinUrl : '',
    portfolioUrl: typeof userData.portfolioUrl === 'string' ? userData.portfolioUrl : '',
  };

  return {
    ...base,
    clientId: uid,
    hasSeenIntro: true,
    hasCompletedOnboarding: Boolean(userData.hasCompletedOnboarding),
    onboardingStep:
      userData.onboardingStep === 2 || userData.onboardingStep === 3 ? userData.onboardingStep : 1,
    profile: hydratedProfile,
    recommendations: Array.isArray(workspaceData?.recommendations) ? workspaceData.recommendations : [],
    roadmapAssessment: workspaceData?.roadmapAssessment || null,
    roadmap: Array.isArray(workspaceData?.roadmap) ? workspaceData.roadmap : [],
    projects: Array.isArray(workspaceData?.projects) ? workspaceData.projects : [],
    learningHistory: Array.isArray(workspaceData?.learningHistory) ? workspaceData.learningHistory : [],
    studySchedule: workspaceData?.studySchedule || null,
    skillGapReport: workspaceData?.skillGapReport || null,
    opportunityMatches: Array.isArray(workspaceData?.opportunityMatches) ? workspaceData.opportunityMatches : [],
    savedOpportunityIds: Array.isArray(workspaceData?.savedOpportunityIds)
      ? workspaceData.savedOpportunityIds
      : [],
    opportunityApplications: workspaceData?.opportunityApplications || {},
    interviewSessionsCount:
      typeof workspaceData?.interviewSessionsCount === 'number' ? workspaceData.interviewSessionsCount : 0,
    identityAssets: workspaceData?.identityAssets || null,
    atsFeedback: workspaceData?.atsFeedback || null,
    resume: workspaceData?.resume ? { ...base.resume, ...workspaceData.resume } : base.resume,
    agentMessages:
      Array.isArray(workspaceData?.agentMessages) && workspaceData.agentMessages.length > 0
        ? workspaceData.agentMessages
        : base.agentMessages,
    activityDates: Array.isArray(workspaceData?.activityDates) ? workspaceData.activityDates : [],
    lastUpdatedAt: new Date().toISOString(),
  };
}

export async function loadOrCreateUserWorkspace(
  uid: string,
  authSeed?: { name?: string; email?: string; photoURL?: string }
): Promise<CareerWorkspaceState> {
  if (firestoreQuotaExceeded) {
    const cached = loadUserCachedWorkspace(uid);
    if (cached) return cached;
    return createEmptyWorkspaceState(uid, authSeed);
  }

  const userRef = doc(db, 'users', uid);
  const workspaceRef = doc(db, 'users', uid, 'workspace', WORKSPACE_DOC_ID);

  let userSnap;
  let workspaceSnap;
  try {
    [userSnap, workspaceSnap] = await Promise.all([getDoc(userRef), getDoc(workspaceRef)]);
  } catch (error) {
    if (isQuotaOrOfflineError(error)) {
      firestoreQuotaExceeded = true;
      console.warn('Firestore quota exceeded. Switching to local browser storage mode.');
      const cached = loadUserCachedWorkspace(uid);
      if (cached) return cached;
      return createEmptyWorkspaceState(uid, authSeed);
    }
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  if (!userSnap || !userSnap.exists()) {
    const empty = createEmptyWorkspaceState(uid, authSeed);
    const profilePayload = buildFirestoreProfilePayload(uid, empty.profile, false, 1);
    const wsPayload = buildFirestoreWorkspacePayload(uid, empty);
    try {
      await Promise.all([setDoc(userRef, profilePayload), setDoc(workspaceRef, wsPayload)]);
    } catch (error) {
      if (isQuotaOrOfflineError(error)) {
        firestoreQuotaExceeded = true;
      }
    }
    return empty;
  }

  const userData = userSnap.data() as Record<string, any>;
  if (!workspaceSnap || !workspaceSnap.exists()) {
    const hydrated = hydrateStateFromFirestoreDocs(uid, userData, undefined, authSeed);
    const wsPayload = buildFirestoreWorkspacePayload(uid, hydrated);
    try {
      await setDoc(workspaceRef, wsPayload);
    } catch (error) {
      if (isQuotaOrOfflineError(error)) {
        firestoreQuotaExceeded = true;
      }
    }
    return hydrated;
  }

  return hydrateStateFromFirestoreDocs(uid, userData, workspaceSnap.data() as Record<string, any>, authSeed);
}

export async function saveUserWorkspaceToFirestore(uid: string, state: CareerWorkspaceState): Promise<void> {
  if (firestoreQuotaExceeded) return;

  const userRef = doc(db, 'users', uid);
  const workspaceRef = doc(db, 'users', uid, 'workspace', WORKSPACE_DOC_ID);

  try {
    const userSnap = await getDoc(userRef);
    const existingUserCreatedAt = userSnap.exists() ? (userSnap.data().createdAt as Timestamp | undefined) : undefined;
    const profilePayload = buildFirestoreProfilePayload(
      uid,
      state.profile,
      state.hasCompletedOnboarding,
      state.onboardingStep,
      existingUserCreatedAt
    );

    const wsSnap = await getDoc(workspaceRef);
    const existingWsCreatedAt = wsSnap.exists() ? (wsSnap.data().createdAt as Timestamp | undefined) : undefined;
    const wsPayload = buildFirestoreWorkspacePayload(uid, state, existingWsCreatedAt);

    await Promise.all([setDoc(userRef, profilePayload), setDoc(workspaceRef, wsPayload)]);
  } catch (error) {
    if (isQuotaOrOfflineError(error)) {
      firestoreQuotaExceeded = true;
      console.warn('Firestore quota exceeded. Further writes paused; running locally on browser storage.');
      return;
    }
  }
}

export function subscribeUserWorkspace(
  uid: string,
  onUpdate: (state: CareerWorkspaceState) => void,
  authSeed?: { name?: string; email?: string; photoURL?: string }
): Unsubscribe {
  if (firestoreQuotaExceeded) {
    return () => {};
  }

  const userRef = doc(db, 'users', uid);
  const workspaceRef = doc(db, 'users', uid, 'workspace', WORKSPACE_DOC_ID);

  let latestUser: Record<string, any> | undefined;
  let latestWs: Record<string, any> | undefined;
  let hasUser = false;

  const emitIfReady = () => {
    if (!hasUser) return;
    onUpdate(hydrateStateFromFirestoreDocs(uid, latestUser, latestWs, authSeed));
  };

  const unsubUser = onSnapshot(
    userRef,
    (snap) => {
      if (snap.exists()) {
        latestUser = snap.data() as Record<string, any>;
        hasUser = true;
        emitIfReady();
      }
    },
    (error) => {
      if (isQuotaOrOfflineError(error)) {
        firestoreQuotaExceeded = true;
      }
    }
  );

  const unsubWs = onSnapshot(
    workspaceRef,
    (snap) => {
      if (snap.exists()) {
        latestWs = snap.data() as Record<string, any>;
        emitIfReady();
      }
    },
    (error) => {
      if (isQuotaOrOfflineError(error)) {
        firestoreQuotaExceeded = true;
      }
    }
  );

  return () => {
    unsubUser();
    unsubWs();
  };
}

export async function deleteUserFirestoreData(uid: string): Promise<void> {
  if (firestoreQuotaExceeded) return;
  const workspaceRef = doc(db, 'users', uid, 'workspace', WORKSPACE_DOC_ID);
  const userRef = doc(db, 'users', uid);
  try {
    await Promise.all([deleteDoc(workspaceRef), deleteDoc(userRef)]);
  } catch (error) {
    if (isQuotaOrOfflineError(error)) {
      firestoreQuotaExceeded = true;
    }
  }
}
