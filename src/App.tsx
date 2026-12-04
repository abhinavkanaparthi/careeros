import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  DEFAULT_WORKSPACE_STATE,
  THEME_STORAGE_KEY,
  loadWorkspaceState,
  saveWorkspaceState,
} from './data/defaultState';
import {
  AgentMessage,
  CareerRecommendation,
  CareerWorkspaceState,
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
import { generateCareerPlan } from './services/api';
import { CinematicIntro } from './components/CinematicIntro';
import { LandingPage } from './components/LandingPage';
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

type AppMode = 'intro' | 'landing' | 'onboarding' | 'workspace';

export default function App() {
  const [workspace, setWorkspace] = useState<CareerWorkspaceState>(() => loadWorkspaceState());
  const [mode, setMode] = useState<AppMode>(() => {
    const initial = loadWorkspaceState();
    if (initial.hasCompletedOnboarding) return 'workspace';
    if (!initial.hasSeenIntro) return 'intro';
    return 'onboarding';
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

  useEffect(() => {
    saveWorkspaceState(workspace);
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
      setWorkspace((prev) => ({
        ...prev,
        hasSeenIntro: true,
        hasCompletedOnboarding: true,
        onboardingStep: 1,
        profile,
        recommendations: plan.recommendations?.length ? plan.recommendations : prev.recommendations,
        roadmap: plan.roadmap?.length ? plan.roadmap : prev.roadmap,
        resume: {
          ...prev.resume,
          fullName: profile.name,
          location: profile.location,
          headline: `${profile.educationStage} (${profile.currentAcademicYear}) · Aspiring ${profile.targetRole}`,
          skills: profile.currentSkills.length > 0 ? profile.currentSkills : prev.resume.skills,
          education:
            prev.resume.education.length > 0
              ? [
                  {
                    ...prev.resume.education[0],
                    institution: profile.collegeAndBranch.split('·')[0]?.trim() || prev.resume.education[0].institution,
                    degree: profile.educationStage,
                  },
                  ...prev.resume.education.slice(1),
                ]
              : prev.resume.education,
        },
      }));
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

  return (
    <MotionConfig reducedMotion="user">
      {mode === 'intro' && (
        <CinematicIntro
          onComplete={() => {
            setWorkspace((prev) => ({ ...prev, hasSeenIntro: true }));
            setMode(workspace.hasCompletedOnboarding ? 'workspace' : 'landing');
          }}
        />
      )}

      {mode === 'landing' && (
        <LandingPage
          isAuthenticated={Boolean(workspace.profile?.name)}
          hasCompletedOnboarding={workspace.hasCompletedOnboarding}
          onSignIn={() => {
            setOnboardingError(null);
            setMode('onboarding');
          }}
          onStartOnboarding={() => {
            setOnboardingError(null);
            setMode('onboarding');
          }}
          onEnterWorkspace={() => {
            setWorkspace((prev) => ({ ...prev, hasSeenIntro: true, hasCompletedOnboarding: true }));
            setMode('workspace');
          }}
          onReplayIntro={() => setMode('intro')}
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
          onLogout={() => setMode('landing')}
        />
      )}

      {mode === 'workspace' && (
        <WorkspaceShell
          workspace={workspace}
          knownAccounts={[]}
          activeSection={activeSection}
          theme={theme}
          onSelectSection={setActiveSection}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onReturnToLanding={() => setMode('landing')}
          onSwitchAccount={() => {}}
          onAddAnotherAccount={() => {}}
          onLogout={() => setMode('landing')}
        >
          {activeSection === 'dashboard' && (
            <DashboardOverview
              workspace={workspace}
              onNavigate={setActiveSection}
              onCycleTaskStatus={handleCycleTaskStatus}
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
              onUpdateProfile={(profile: StudentProfile) => setWorkspace((prev) => ({ ...prev, profile }))}
              onImportWorkspace={(nextState: CareerWorkspaceState) => setWorkspace(nextState)}
              onResetWorkspace={() => {
                setWorkspace(DEFAULT_WORKSPACE_STATE);
                setMode('intro');
              }}
              onRerunOnboarding={() => {
                setOnboardingError(null);
                setMode('onboarding');
              }}
              onReplayIntro={() => setMode('intro')}
            />
          )}
        </WorkspaceShell>
      )}
    </MotionConfig>
  );
}
