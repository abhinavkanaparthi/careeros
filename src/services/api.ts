import { auth } from '../firebase';
import {
  AgentMessage,
  AtsFeedbackReport,
  CareerRecommendation,
  CareerWorkspaceState,
  InterviewEvaluation,
  InterviewQuestion,
  LearningModule,
  OpportunityItem,
  OpportunityMatchInsight,
  ProfessionalIdentityAssets,
  ProjectBlueprint,
  ProposedRoadmapTask,
  ResumeData,
  RoadmapAssessment,
  RoadmapPhase,
  SkillGapReport,
  StudentProfile,
  StudySchedulePlan,
} from '../types/career';

async function getAuthHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
  const headers: Record<string, string> = { ...(extra || {}) };
  const currentUser = auth.currentUser;
  if (currentUser) {
    const token = await currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  if (!auth.currentUser) {
    throw new Error('Please sign in to access CareerNova AI features.');
  }
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data as T;
}

export async function fetchServerWorkspace(clientId: string): Promise<{ state: CareerWorkspaceState | null }> {
  if (!auth.currentUser) return { state: null };
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/workspace/${encodeURIComponent(clientId)}`, { headers });
  if (response.status === 404 || response.status === 401 || response.status === 403) {
    return { state: null };
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Failed to load workspace backup.');
  }
  return { state: data.state || null };
}

export async function saveServerWorkspace(clientId: string, state: CareerWorkspaceState): Promise<void> {
  if (!auth.currentUser) return;
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const response = await fetch(`/api/workspace/${encodeURIComponent(clientId)}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ state }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to sync workspace backup.');
  }
}

export async function deleteServerWorkspace(clientId: string): Promise<void> {
  if (!auth.currentUser) return;
  const headers = await getAuthHeaders();
  await fetch(`/api/workspace/${encodeURIComponent(clientId)}`, { method: 'DELETE', headers });
}

export async function fetchOpportunities(): Promise<OpportunityItem[]> {
  const response = await fetch('/api/opportunities');
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Failed to load verified opportunities.');
  }
  return data.opportunities || [];
}

export async function generateCareerPlan(profile: StudentProfile): Promise<{
  recommendations: CareerRecommendation[];
  roadmapAssessment: RoadmapAssessment;
  roadmap: RoadmapPhase[];
}> {
  return postJson('/api/ai/career-plan', { profile });
}

export async function regenerateRoadmap(
  profile: StudentProfile,
  focusNote: string
): Promise<{ roadmapAssessment: RoadmapAssessment; roadmap: RoadmapPhase[] }> {
  return postJson('/api/ai/roadmap-regenerate', { profile, focusNote });
}

export async function generateProjectBlueprints(
  profile: StudentProfile,
  customPrompt?: string
): Promise<{ projects: ProjectBlueprint[] }> {
  return postJson('/api/ai/projects', { profile, customPrompt });
}

export async function generateLearningModule(
  topic: string,
  difficulty: string,
  profile: StudentProfile,
  explanationLanguage?: string
): Promise<{ module: LearningModule }> {
  return postJson('/api/ai/learn', { topic, difficulty, explanationLanguage, profile });
}

export async function generateStudySchedule(
  profile: StudentProfile,
  completedTopics: string[]
): Promise<{ schedule: StudySchedulePlan }> {
  return postJson('/api/ai/study-schedule', { profile, completedTopics });
}

export async function analyzeSkillGaps(profile: StudentProfile): Promise<{ report: SkillGapReport }> {
  return postJson('/api/ai/skill-gaps', { profile });
}

export async function matchOpportunitiesWithProfile(
  profile: StudentProfile,
  opportunities: OpportunityItem[]
): Promise<{ matches: OpportunityMatchInsight[] }> {
  return postJson('/api/ai/opportunities-match', { profile, opportunities });
}

export async function generateInterviewQuestions(
  profile: StudentProfile,
  focusType: string
): Promise<{ questions: InterviewQuestion[] }> {
  return postJson('/api/ai/interview-prep', {
    mode: 'generate-questions',
    profile,
    focusType,
  });
}

export async function evaluateInterviewAnswer(
  profile: StudentProfile,
  question: string,
  answer: string
): Promise<{ evaluation: InterviewEvaluation }> {
  return postJson('/api/ai/interview-prep', {
    mode: 'evaluate-answer',
    profile,
    question,
    answer,
  });
}

export async function generateIdentityAssets(
  profile: StudentProfile,
  projects: ProjectBlueprint[]
): Promise<{ identityAssets: ProfessionalIdentityAssets }> {
  return postJson('/api/ai/identity', { profile, projects });
}

export async function generateAtsFeedback(
  profile: StudentProfile,
  resume: ResumeData
): Promise<{ feedback: AtsFeedbackReport }> {
  return postJson('/api/ai/ats-feedback', { profile, resume });
}

export async function sendAgentMessage(
  message: string,
  history: AgentMessage[],
  workspace: CareerWorkspaceState
): Promise<{ reply: string; proposedTasks: ProposedRoadmapTask[] }> {
  const context = {
    profile: workspace.profile,
    roadmapAssessment: workspace.roadmapAssessment,
    roadmapProgress: workspace.roadmap.map((p) => ({
      phase: p.phaseTitle,
      completed: p.tasks.filter((t) => t.status === 'completed').length,
      total: p.tasks.length,
      pendingTasks: p.tasks.filter((t) => t.status !== 'completed').map((t) => t.title),
    })),
    projects: workspace.projects.map((p) => ({
      title: p.title,
      status: p.status,
      techStack: p.techStack,
    })),
    completedLearningTopics: workspace.learningHistory.filter((m) => m.completed).map((m) => m.topic),
    allLearningTopics: workspace.learningHistory.map((m) => m.topic),
  };

  return postJson('/api/ai/agent', { message, history, context });
}
