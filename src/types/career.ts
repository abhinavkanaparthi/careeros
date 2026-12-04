export type ThemeMode = 'light' | 'dark';

export type WorkspaceSection =
  | 'dashboard'
  | 'discovery'
  | 'roadmap'
  | 'projects'
  | 'learn'
  | 'opportunities'
  | 'interview'
  | 'identity'
  | 'resume'
  | 'agent'
  | 'settings';

export type ApplicationStatus = 'Not Started' | 'Preparing' | 'Applied' | 'Submitted';

export interface KnownAccountSummary {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  providerId: string;
  lastSignedInAt: string;
}

export interface StudentProfile {
  uid?: string;
  name: string;
  email?: string;
  photoURL?: string;
  ageOrDob: string;
  educationStage: string;
  college: string;
  branch: string;
  collegeAndBranch: string;
  fieldOfStudy: string;
  currentAcademicYear: string;
  location: string;
  preferredLanguage: string;
  targetRole: string;
  primaryGoal: string;
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  dailyLearningTime: string;
  weeklyHours: number;
  learningPreferences: string[];
  currentSkills: string[];
  programmingLanguages: string[];
  interests: string[];
  completedProjectsSummary: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
}

export interface CareerRecommendation {
  id: string;
  roleTitle: string;
  matchRationale: string;
  coreSkills: string[];
  typicalEntryRoles: string[];
  dayInLifeSummary: string;
  firstMilestone: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  category: 'Fundamentals' | 'Project' | 'Interview' | 'Portfolio';
  estimatedHours: number;
  status: 'todo' | 'in_progress' | 'completed';
}

export interface RoadmapPhase {
  id: string;
  phaseTitle: string;
  timeframe: string;
  objective: string;
  tasks: RoadmapTask[];
}

export interface RoadmapAssessment {
  currentSkillSummary: string;
  requiredTargetSkills: string[];
  identifiedSkillGaps: string[];
  recommendedCertifications: string[];
}

export interface ProjectBlueprint {
  id: string;
  title: string;
  difficulty: 'Starter' | 'Intermediate' | 'Capstone';
  problemStatement: string;
  objectives: string[];
  architectureSummary: string;
  techStack: string[];
  requiredSkills: string[];
  milestones: { id: string; label: string; completed: boolean }[];
  expectedOutcome: string;
  resumeBulletTemplate: string;
  status: 'planned' | 'building' | 'shipped';
  repoUrl?: string;
  demoUrl?: string;
}

export interface LearningQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningModule {
  id: string;
  topic: string;
  difficulty: string;
  summary: string;
  coreConcepts: { title: string; explanation: string }[];
  codingChallenge: string;
  handsOnExercise: string;
  recommendedResources: { title: string; type: string; searchQuery: string }[];
  quizQuestions: LearningQuizQuestion[];
  completed?: boolean;
}

export interface StudySchedulePlan {
  dailyRoutineSummary: string;
  dailyBlocks: { slot: string; duration: string; focus: string }[];
  weeklyGoals: string[];
}

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: 'Fellowship' | 'Hackathon' | 'Developer Event' | 'Competition' | 'Internship' | 'Scholarship';
  eligibility: string;
  requiredSkills: string[];
  deadlineNote: string;
  officialUrl: string;
  dataStatus: 'Verified Program' | 'Sample Demonstration';
  description: string;
}

export interface OpportunityMatchInsight {
  opportunityId: string;
  fitAssessment: 'Strong Fit' | 'Emerging Fit' | 'Stretch Goal';
  whyItFits: string;
  skillsToStrengthen: string[];
  prepAction: string;
}

export interface InterviewQuestion {
  id: string;
  type: 'Technical' | 'Behavioral' | 'System Design';
  question: string;
  focusArea: string;
  hint: string;
}

export interface InterviewEvaluation {
  clarityFeedback: string;
  strengths: string[];
  improvements: string[];
  strongerFraming: string;
  followUpQuestion: string;
}

export interface ProfessionalIdentityAssets {
  linkedinHeadline: string;
  linkedinAbout: string;
  githubBio: string;
  elevatorPitch: string;
  resumeSummary: string;
  skillCategories: { category: string; items: string[] }[];
}

export interface AtsFeedbackReport {
  overallReadinessSummary: string;
  matchedKeywords: string[];
  missingRoleKeywords: string[];
  bulletStrengthNotes: string[];
  priorityFixes: string[];
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  summary: string;
  links: string;
  education: {
    id: string;
    institution: string;
    degree: string;
    graduation: string;
    highlights: string;
  }[];
  experiences: {
    id: string;
    title: string;
    organization: string;
    period: string;
    bullets: string[];
  }[];
  projects: {
    id: string;
    name: string;
    stack: string;
    bullets: string[];
  }[];
  skills: string[];
}

export interface ProposedRoadmapTask {
  title: string;
  description: string;
  category: 'Fundamentals' | 'Project' | 'Interview' | 'Portfolio';
  estimatedHours: number;
}

export interface SkillGapReport {
  priorityGaps: { skill: string; whyNeeded: string; estimatedWeeks: number }[];
  recommendedLanguages: string[];
  learningPathSummary: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  proposedTasks?: ProposedRoadmapTask[];
}

export interface CareerWorkspaceState {
  clientId: string;
  hasSeenIntro: boolean;
  hasCompletedOnboarding: boolean;
  onboardingStep: 1 | 2 | 3;
  profile: StudentProfile;
  recommendations: CareerRecommendation[];
  roadmapAssessment: RoadmapAssessment | null;
  roadmap: RoadmapPhase[];
  projects: ProjectBlueprint[];
  learningHistory: LearningModule[];
  studySchedule: StudySchedulePlan | null;
  skillGapReport: SkillGapReport | null;
  opportunityMatches: OpportunityMatchInsight[];
  savedOpportunityIds: string[];
  opportunityApplications: Record<string, ApplicationStatus>;
  interviewSessionsCount: number;
  identityAssets: ProfessionalIdentityAssets | null;
  atsFeedback: AtsFeedbackReport | null;
  resume: ResumeData;
  agentMessages: AgentMessage[];
  activityDates: string[];
  lastUpdatedAt: string;
}
