import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { onAuthStateChanged, signOut, updateProfile, User } from 'firebase/auth';
import { auth } from './firebase';
import {
  clearUserCachedWorkspace,
  createEmptyWorkspaceState,
  DEFAULT_WORKSPACE_STATE,
  loadKnownAccounts,
  loadUserCachedWorkspace,
  loadWorkspaceState,
  removeKnownAccount,
  saveUserCachedWorkspace,
  saveWorkspaceState,
  THEME_STORAGE_KEY,
  upsertKnownAccount,
} from './data/defaultState';
import {
  AgentMessage,
  CareerRecommendation,
  CareerWorkspaceState,
  KnownAccountSummary,
  LearningModule,
  OpportunityMatchInsight,
  ProfessionalIdentityAssets,
  ProjectBlueprint,
  ProposedRoadmapTask,
  ResumeData,
  RoadmapAssessment,
  RoadmapPhase,
  RoadmapTask,
  SkillGapReport,
  StudentProfile,
  StudySchedulePlan,
  ThemeMode,
  WorkspaceSection,
} from './types/career';
import { generateCareerPlan, saveServerWorkspace, deleteServerWorkspace } from './services/api';
import {
  deleteUserFirestoreData,
  loadOrCreateUserWorkspace,
  saveUserWorkspaceToFirestore,
  subscribeUserWorkspace,
} from './services/firestoreService';
import { CinematicIntro } from './components/CinematicIntro';
import { LandingPage } from './components/LandingPage';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { WorkspaceShell } from './components/WorkspaceShell';
import { DashboardOverview } from './components/workspace/DashboardOverview';
import { CareerDiscoveryView } from './components/workspace/CareerDiscoveryView';
import { RoadmapView } from './components/workspace/RoadmapView';
import { ProjectsView } from './components/workspace/ProjectsView';
import { LearnUpskillView } from './components/workspace/LearnUpskillView';
import { OpportunitiesView } from './components/workspace/OpportunitiesView';
import { InterviewPrepView } from './components/workspace/InterviewPrepView';
import { IdentityView } from './components/workspace/IdentityView';
import { ResumeBuilderView } from './components/workspace/ResumeBuilderView';
import { AiAgentView } from './components/workspace/AiAgentView';
import { SettingsPrivacyView } from './components/workspace/SettingsPrivacyView';

const SESSION_INTRO_KEY = 'careerpilot_intro_played';

type AppMode = 'intro' | 'landing' | 'auth' | 'onboarding' | 'workspace';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => auth.currentUser);
  const [knownAccounts, setKnownAccounts] = useState<KnownAccountSummary[]>(() => loadKnownAccounts());
  const [authStatusBanner, setAuthStatusBanner] = useState<string | null>(null);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup' | 'forgot'>('login');

  const [workspace, setWorkspace] = useState<CareerWorkspaceState>(() => {
    const initialUser = auth.currentUser;
    if (initialUser) {
      const cached = loadUserCachedWorkspace(initialUser.uid);
      if (cached) return cached;
      return createEmptyWorkspaceState(initialUser.uid, {
        name: initialUser.displayName || undefined,
        email: initialUser.email || undefined,
        photoURL: initialUser.photoURL || undefined,
      });
    }
    return loadWorkspaceState();
  });

  const [showStartupIntro, setShowStartupIntro] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_INTRO_KEY) !== 'true';
    } catch {
      return false;
    }
  });

  const [mode, setMode] = useState<AppMode>(() => {
    const initial = loadWorkspaceState();
    if (initial.hasCompletedOnboarding) return 'workspace';
    return 'landing';
  });

  const [activeSection, setActiveSection] = useState<WorkspaceSection>('dashboard');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [isOnboardingGenerating, setIsOnboardingGenerating] = useState(false);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Synchronize Firebase Authentication state and real-time Firestore user records
  useEffect(() => {
    let firestoreUnsub: (() => void) | undefined;

    const authUnsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (firestoreUnsub) {
        firestoreUnsub();
        firestoreUnsub = undefined;
      }

      if (user) {
        const accountSummary: KnownAccountSummary = {
          uid: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Student',
          email: user.email || '',
          photoURL: user.photoURL || '',
          providerId: user.providerData?.[0]?.providerId || 'password',
          lastSignedInAt: new Date().toISOString(),
        };
        const nextAccounts = upsertKnownAccount(accountSummary);
        setKnownAccounts(nextAccounts);

        const cached = loadUserCachedWorkspace(user.uid);
        if (cached) {
          setWorkspace(cached);
          if (cached.hasCompletedOnboarding && mode !== 'workspace') {
            setMode('workspace');
          }
        }

        try {
          const remoteWs = await loadOrCreateUserWorkspace(user.uid, {
            name: user.displayName || undefined,
            email: user.email || undefined,
            photoURL: user.photoURL || undefined,
          });
          setWorkspace(remoteWs);
          saveUserCachedWorkspace(user.uid, remoteWs);

          if (remoteWs.hasCompletedOnboarding) {
            setMode((m) => (m === 'landing' || m === 'auth' ? 'workspace' : m));
          } else {
            setMode((m) => (m === 'landing' || m === 'auth' ? 'onboarding' : m));
          }

          firestoreUnsub = subscribeUserWorkspace(
            user.uid,
            (syncedWs) => {
              setWorkspace(syncedWs);
              saveUserCachedWorkspace(user.uid, syncedWs);
            },
            {
              name: user.displayName || undefined,
              email: user.email || undefined,
              photoURL: user.photoURL || undefined,
            }
          );
        } catch (err) {
          console.warn('Firestore sync note:', err);
          if (!cached) {
            const fallback = createEmptyWorkspaceState(user.uid, {
              name: user.displayName || undefined,
              email: user.email || undefined,
              photoURL: user.photoURL || undefined,
            });
            setWorkspace(fallback);
          }
        }
      } else {
        setWorkspace(createEmptyWorkspaceState(''));
        setMode((m) => (m === 'workspace' || m === 'onboarding' ? 'landing' : m));
      }
    });

    return () => {
      authUnsub();
      if (firestoreUnsub) firestoreUnsub();
    };
  }, []);

  // Persist workspace changes locally and remotely to Firestore & SQLite backup
  useEffect(() => {
    if (workspace.clientId) {
      saveUserCachedWorkspace(workspace.clientId, workspace);
      if (auth.currentUser && auth.currentUser.uid === workspace.clientId) {
        saveUserWorkspaceToFirestore(auth.currentUser.uid, workspace).catch(() => {});
        saveServerWorkspace(auth.currentUser.uid, workspace).catch(() => {});
      }
    }
  }, [workspace]);

  const handleSaveOnboardingProgress = (profile: StudentProfile, onboardingStep: 1 | 2 | 3) => {
    setWorkspace((prev) => ({
      ...prev,
      profile,
      onboardingStep,
    }));
  };

  const handleCompleteOnboarding = async (profile: StudentProfile) => {
    setIsOnboardingGenerating(true);
    setOnboardingError(null);
    try {
      const plan = await generateCareerPlan(profile);
      const uid = auth.currentUser?.uid || workspace.clientId || 'guest';
      const updatedProfile: StudentProfile = { ...profile, uid };
      const updatedState: CareerWorkspaceState = {
        ...workspace,
        clientId: uid,
        hasSeenIntro: true,
        hasCompletedOnboarding: true,
        onboardingStep: 1,
        profile: updatedProfile,
        recommendations: plan.recommendations?.length ? plan.recommendations : workspace.recommendations,
        roadmap: plan.roadmap?.length ? plan.roadmap : workspace.roadmap,
        resume: {
          ...workspace.resume,
          fullName: profile.name,
          location: profile.location,
          headline: `${profile.educationStage} (${profile.currentAcademicYear}) · Aspiring ${profile.targetRole}`,
          skills: profile.currentSkills.length > 0 ? profile.currentSkills : workspace.resume.skills,
          education:
            workspace.resume.education.length > 0
              ? [
                  {
                    ...workspace.resume.education[0],
                    institution:
                      profile.collegeAndBranch.split('·')[0]?.trim() || workspace.resume.education[0].institution,
                    degree: profile.educationStage,
                  },
                  ...workspace.resume.education.slice(1),
                ]
              : workspace.resume.education,
        },
      };

      setWorkspace(updatedState);
      saveUserCachedWorkspace(uid, updatedState);
      if (auth.currentUser) {
        await saveUserWorkspaceToFirestore(auth.currentUser.uid, updatedState).catch(() => {});
        await saveServerWorkspace(auth.currentUser.uid, updatedState).catch(() => {});
        if (profile.name && auth.currentUser.displayName !== profile.name) {
          await updateProfile(auth.currentUser, { displayName: profile.name }).catch(() => {});
        }
      }
      setMode('workspace');
      setActiveSection('dashboard');
    } catch (err) {
      setOnboardingError((err as Error).message);
    } finally {
      setIsOnboardingGenerating(false);
    }
  };

  const handleCycleTaskStatus = (phaseId: string, taskId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((phase) => {
        if (phase.id !== phaseId) return phase;
        return {
          ...phase,
          tasks: phase.tasks.map((task) => {
            if (task.id !== taskId) return task;
            const nextStatus =
              task.status === 'todo'
                ? 'in_progress'
                : task.status === 'in_progress'
                  ? 'completed'
                  : 'todo';
            return { ...task, status: nextStatus };
          }),
        };
      }),
    }));
  };

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem(SESSION_INTRO_KEY, 'true');
    } catch {
      // ignore storage error
    }
    setShowStartupIntro(false);
    setWorkspace((prev) => ({ ...prev, hasSeenIntro: true }));
    if (mode === 'intro') {
      setMode(workspace.hasCompletedOnboarding ? 'workspace' : 'landing');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error:', err);
    }
    setWorkspace(createEmptyWorkspaceState(''));
    setAuthStatusBanner('Signed out successfully.');
    setMode('landing');
  };

  const handleSwitchAccount = async (targetAccount?: KnownAccountSummary) => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error:', err);
    }
    setWorkspace(createEmptyWorkspaceState(''));
    setAuthInitialMode('login');
    setAuthStatusBanner(
      targetAccount
        ? `Please sign in to switch to ${targetAccount.name} (${targetAccount.email}).`
        : 'Select or sign in with another account.'
    );
    setMode('auth');
  };

  const handleAddAnotherAccount = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error:', err);
    }
    setWorkspace(createEmptyWorkspaceState(''));
    setAuthInitialMode('signup');
    setAuthStatusBanner('Create another student account.');
    setMode('auth');
  };

  const handleDeleteAccount = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const uid = user.uid;
    try {
      await deleteUserFirestoreData(uid);
      await deleteServerWorkspace(uid);
    } catch (err) {
      console.warn('Failed to delete remote records:', err);
    }
    clearUserCachedWorkspace(uid);
    const remaining = removeKnownAccount(uid);
    setKnownAccounts(remaining);
    try {
      await user.delete();
    } catch {
      await signOut(auth);
    }
    setWorkspace(createEmptyWorkspaceState(''));
    setAuthStatusBanner('Your account and stored data have been permanently deleted.');
    setMode('landing');
  };

  return (
    <MotionConfig reducedMotion="user">
      {(showStartupIntro || mode === 'intro') && (
        <CinematicIntro onComplete={handleIntroComplete} />
      )}

      {mode === 'landing' && (
        <LandingPage
          isAuthenticated={Boolean(currentUser)}
          hasCompletedOnboarding={workspace.hasCompletedOnboarding}
          onSignIn={() => {
            setAuthStatusBanner(null);
            setAuthInitialMode('login');
            setMode('auth');
          }}
          onStartOnboarding={() => {
            if (!currentUser) {
              setAuthStatusBanner('Please sign in or create an account to start your personalized career plan.');
              setAuthInitialMode('signup');
              setMode('auth');
            } else {
              setOnboardingError(null);
              setMode('onboarding');
            }
          }}
          onEnterWorkspace={() => {
            setMode('workspace');
          }}
          onReplayIntro={() => {
            setShowStartupIntro(true);
            setMode('intro');
          }}
        />
      )}

      {mode === 'auth' && (
        <AuthScreen
          knownAccounts={knownAccounts}
          initialMode={authInitialMode}
          statusBanner={authStatusBanner}
          onExploreOverview={() => setMode('landing')}
        />
      )}

      {mode === 'onboarding' && (
        <OnboardingFlow
          initialProfile={workspace.profile}
          initialStep={workspace.onboardingStep}
          isGenerating={isOnboardingGenerating}
          errorMessage={onboardingError}
          onSaveProgress={handleSaveOnboardingProgress}
          onComplete={handleCompleteOnboarding}
          onLogout={handleLogout}
        />
      )}

      {mode === 'workspace' && (
        <WorkspaceShell
          workspace={workspace}
          knownAccounts={knownAccounts}
          activeSection={activeSection}
          theme={theme}
          onSelectSection={setActiveSection}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onReturnToLanding={() => setMode('landing')}
          onSwitchAccount={handleSwitchAccount}
          onAddAnotherAccount={handleAddAnotherAccount}
          onLogout={handleLogout}
        >
          {activeSection === 'dashboard' && (
            <DashboardOverview
              workspace={workspace}
              onNavigate={setActiveSection}
              onCycleTaskStatus={handleCycleTaskStatus}
              onOpenOnboarding={() => setMode('onboarding')}
            />
          )}

          {activeSection === 'discovery' && (
            <CareerDiscoveryView
              profile={workspace.profile}
              recommendations={workspace.recommendations}
              onSelectTargetRole={(roleTitle) =>
                setWorkspace((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, targetRole: roleTitle },
                }))
              }
              onUpdateRecommendations={(recommendations: CareerRecommendation[]) =>
                setWorkspace((prev) => ({ ...prev, recommendations }))
              }
            />
          )}

          {activeSection === 'roadmap' && (
            <RoadmapView
              profile={workspace.profile}
              roadmap={workspace.roadmap}
              roadmapAssessment={workspace.roadmapAssessment}
              onCycleTaskStatus={handleCycleTaskStatus}
              onReplaceRoadmap={(roadmap: RoadmapPhase[], assessment?: RoadmapAssessment | null) =>
                setWorkspace((prev) => ({
                  ...prev,
                  roadmap,
                  roadmapAssessment: assessment !== undefined ? assessment : prev.roadmapAssessment,
                }))
              }
              onAddCustomTask={(phaseId: string, task: RoadmapTask) =>
                setWorkspace((prev) => ({
                  ...prev,
                  roadmap: prev.roadmap.map((phase) =>
                    phase.id === phaseId ? { ...phase, tasks: [...phase.tasks, task] } : phase
                  ),
                }))
              }
            />
          )}

          {activeSection === 'projects' && (
            <ProjectsView
              profile={workspace.profile}
              projects={workspace.projects}
              onAddProjects={(newProjects: ProjectBlueprint[]) =>
                setWorkspace((prev) => ({ ...prev, projects: [...newProjects, ...prev.projects] }))
              }
              onUpdateProject={(updated: ProjectBlueprint) =>
                setWorkspace((prev) => ({
                  ...prev,
                  projects: prev.projects.map((p) => (p.id === updated.id ? updated : p)),
                }))
              }
              onDeleteProject={(projectId: string) =>
                setWorkspace((prev) => ({
                  ...prev,
                  projects: prev.projects.filter((p) => p.id !== projectId),
                }))
              }
              onAddProjectToResume={(project: ProjectBlueprint) =>
                setWorkspace((prev) => ({
                  ...prev,
                  resume: {
                    ...prev.resume,
                    projects: [
                      ...prev.resume.projects.filter((rp) => rp.name !== project.title),
                      {
                        id: `rproj-${project.id}`,
                        name: project.title,
                        stack: project.techStack.join(', '),
                        bullets: [project.resumeBulletTemplate, project.architectureSummary],
                      },
                    ],
                  },
                }))
              }
            />
          )}

          {activeSection === 'learn' && (
            <LearnUpskillView
              profile={workspace.profile}
              learningHistory={workspace.learningHistory}
              skillGapReport={workspace.skillGapReport || null}
              studySchedule={workspace.studySchedule || null}
              onSaveModule={(mod: LearningModule) =>
                setWorkspace((prev) => ({
                  ...prev,
                  learningHistory: [mod, ...prev.learningHistory],
                }))
              }
              onMarkModuleComplete={(moduleId: string) =>
                setWorkspace((prev) => ({
                  ...prev,
                  learningHistory: prev.learningHistory.map((m) =>
                    m.id === moduleId ? { ...m, completed: true } : m
                  ),
                }))
              }
              onSaveSkillGapReport={(skillGapReport: SkillGapReport) =>
                setWorkspace((prev) => ({ ...prev, skillGapReport }))
              }
              onSaveStudySchedule={(studySchedule: StudySchedulePlan) =>
                setWorkspace((prev) => ({ ...prev, studySchedule }))
              }
            />
          )}

          {activeSection === 'opportunities' && (
            <OpportunitiesView
              profile={workspace.profile}
              savedIds={workspace.savedOpportunityIds}
              matches={workspace.opportunityMatches}
              onToggleSave={(id: string) =>
                setWorkspace((prev) => ({
                  ...prev,
                  savedOpportunityIds: prev.savedOpportunityIds.includes(id)
                    ? prev.savedOpportunityIds.filter((s) => s !== id)
                    : [...prev.savedOpportunityIds, id],
                }))
              }
              onSaveMatches={(opportunityMatches: OpportunityMatchInsight[]) =>
                setWorkspace((prev) => ({ ...prev, opportunityMatches }))
              }
            />
          )}

          {activeSection === 'interview' && (
            <InterviewPrepView
              profile={workspace.profile}
              onSessionCompleted={() =>
                setWorkspace((prev) => ({
                  ...prev,
                  interviewSessionsCount: prev.interviewSessionsCount + 1,
                }))
              }
            />
          )}

          {activeSection === 'identity' && (
            <IdentityView
              profile={workspace.profile}
              projects={workspace.projects}
              identityAssets={workspace.identityAssets}
              onSaveIdentity={(identityAssets: ProfessionalIdentityAssets) =>
                setWorkspace((prev) => ({ ...prev, identityAssets }))
              }
              onApplyToResume={(assets: ProfessionalIdentityAssets) =>
                setWorkspace((prev) => ({
                  ...prev,
                  resume: {
                    ...prev.resume,
                    headline: assets.linkedinHeadline,
                    summary: assets.resumeSummary,
                  },
                }))
              }
            />
          )}

          {activeSection === 'resume' && (
            <ResumeBuilderView
              resume={workspace.resume}
              onUpdateResume={(resume: ResumeData) => setWorkspace((prev) => ({ ...prev, resume }))}
            />
          )}

          {activeSection === 'agent' && (
            <AiAgentView
              workspace={workspace}
              onUpdateMessages={(agentMessages: AgentMessage[]) =>
                setWorkspace((prev) => ({ ...prev, agentMessages }))
              }
              onConfirmProposedTask={(proposed: ProposedRoadmapTask) =>
                setWorkspace((prev) => {
                  const firstPhase = prev.roadmap[0];
                  if (!firstPhase) return prev;
                  const newTask: RoadmapTask = {
                    id: `agent-task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    title: proposed.title,
                    description: proposed.description,
                    category: proposed.category,
                    estimatedHours: proposed.estimatedHours,
                    status: 'todo',
                  };
                  return {
                    ...prev,
                    roadmap: prev.roadmap.map((p, idx) =>
                      idx === 0 ? { ...p, tasks: [newTask, ...p.tasks] } : p
                    ),
                  };
                })
              }
            />
          )}

          {activeSection === 'settings' && (
            <SettingsPrivacyView
              workspace={workspace}
              theme={theme}
              onToggleTheme={setTheme}
              onUpdateProfile={async (profile: StudentProfile) => {
                const uid = auth.currentUser?.uid || workspace.clientId || 'guest';
                const nextState = { ...workspace, profile: { ...profile, uid } };
                setWorkspace(nextState);
                saveUserCachedWorkspace(uid, nextState);
                if (auth.currentUser) {
                  await saveUserWorkspaceToFirestore(auth.currentUser.uid, nextState).catch(() => {});
                  await saveServerWorkspace(auth.currentUser.uid, nextState).catch(() => {});
                  if (profile.name && auth.currentUser.displayName !== profile.name) {
                    await updateProfile(auth.currentUser, { displayName: profile.name }).catch(() => {});
                  }
                }
              }}
              onImportWorkspace={(nextState: CareerWorkspaceState) => setWorkspace(nextState)}
              onResetWorkspace={() => {
                const uid = auth.currentUser?.uid || workspace.clientId || '';
                const empty = createEmptyWorkspaceState(uid, {
                  name: auth.currentUser?.displayName || undefined,
                  email: auth.currentUser?.email || undefined,
                  photoURL: auth.currentUser?.photoURL || undefined,
                });
                setWorkspace(empty);
                if (auth.currentUser) {
                  saveUserWorkspaceToFirestore(auth.currentUser.uid, empty).catch(() => {});
                  saveServerWorkspace(auth.currentUser.uid, empty).catch(() => {});
                }
                setMode('onboarding');
              }}
              onRerunOnboarding={() => {
                setOnboardingError(null);
                setMode('onboarding');
              }}
              onReplayIntro={() => {
                setShowStartupIntro(true);
                setMode('intro');
              }}
              onDeleteAccount={handleDeleteAccount}
            />
          )}
        </WorkspaceShell>
      )}
    </MotionConfig>
  );
}
