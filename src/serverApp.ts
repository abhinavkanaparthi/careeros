import express, { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import type { DatabaseSync } from 'node:sqlite';
import {
  deleteSavedWorkspace,
  getSavedWorkspace,
  getWorkspaceDb,
  isValidClientId,
  upsertSavedWorkspace,
} from './db/workspaceStore';

const MODEL_NAME = 'gemini-4-hydrogen';

export interface DecodedAuthUser {
  uid: string;
  email?: string;
}

export interface ServerAppOptions {
  verifyIdToken?: (token: string) => Promise<DecodedAuthUser>;
  aiRateLimitPerMinute?: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: DecodedAuthUser;
}

function resolveFirebaseProjectId(): string | undefined {
  if (process.env.FIREBASE_PROJECT_ID) {
    return process.env.FIREBASE_PROJECT_ID;
  }
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      if (parsed?.projectId && parsed.projectId !== 'remixed-project-id') {
        return parsed.projectId;
      }
    }
  } catch {
    // fallback handled below
  }
  return undefined;
}

async function defaultVerifyFirebaseToken(token: string): Promise<DecodedAuthUser> {
  const projectId = resolveFirebaseProjectId();
  const app = getApps().length ? getApp() : initializeApp(projectId ? { projectId } : undefined);
  const decoded = await getAdminAuth(app).verifyIdToken(token);
  return {
    uid: decoded.uid,
    email: decoded.email,
  };
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleAiError(res: Response, error: unknown, fallbackContext: string) {
  const err = error as { message?: string };
  const message = err?.message || `Failed to complete ${fallbackContext}`;

  if (message === 'GEMINI_API_KEY_MISSING') {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Please verify GEMINI_API_KEY in Settings > Secrets.',
      code: 'GEMINI_API_KEY_MISSING',
    });
  }

  if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return res.status(403).json({
      error: 'Unable to authenticate with Gemini API. Please verify your API key in Settings > Secrets.',
      code: 'API_KEY_INVALID',
    });
  }

  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error: 'AI request quota temporarily reached. Please wait a moment and try again.',
      code: 'RESOURCE_EXHAUSTED',
    });
  }

  console.error(`[${fallbackContext}] Error:`, error);
  return res.status(500).json({
    error: `Could not complete ${fallbackContext}.`,
    code: 'AI_GENERATION_FAILED',
  });
}

export const VERIFIED_OPPORTUNITIES = [
  {
    id: 'opp-gsoc',
    title: 'Google Summer of Code (GSoC)',
    organization: 'Google Open Source',
    category: 'Fellowship',
    eligibility: 'University students & open-source newcomers (18+ years)',
    requiredSkills: ['Git', 'Open Source', 'Python / C++ / JavaScript', 'Technical Writing'],
    deadlineNote: 'Annual cycle (typically March–April applications; verify current dates on official site)',
    officialUrl: 'https://summerofcode.withgoogle.com/',
    dataStatus: 'Verified Program',
    description:
      'Global mentoring program introducing contributors to open-source software development with vetted organizations.',
  },
  {
    id: 'opp-mlh',
    title: 'Major League Hacking (MLH) Global Hackathons',
    organization: 'Major League Hacking',
    category: 'Hackathon',
    eligibility: 'High school, undergraduate, and recent graduate student builders',
    requiredSkills: ['Rapid Prototyping', 'Web / App Development', 'Team Collaboration'],
    deadlineNote: 'Rolling weekend events year-round; check active event calendar',
    officialUrl: 'https://mlh.io/seasons/2026/events',
    dataStatus: 'Verified Program',
    description:
      'Student hackathon league offering weekend buildathons, workshops, and hardware/cloud sponsor tracks.',
  },
  {
    id: 'opp-sih',
    title: 'Smart India Hackathon (SIH)',
    organization: 'Ministry of Education Innovation Cell & AICTE',
    category: 'Hackathon',
    eligibility: 'Students enrolled in recognized Indian higher education & technical institutes',
    requiredSkills: ['Problem Solving', 'Full-Stack / IoT / AI', 'Pitching'],
    deadlineNote: 'Annual national schedule; verify institute SPOC nomination dates on portal',
    officialUrl: 'https://www.sih.gov.in/',
    dataStatus: 'Verified Program',
    description:
      'Nationwide hackathon solving real problem statements submitted by ministries, public agencies, and industry partners.',
  },
  {
    id: 'opp-github-campus',
    title: 'GitHub Campus Experts',
    organization: 'GitHub Education',
    category: 'Developer Event',
    eligibility: 'University students 18+ with GitHub Student Developer Pack',
    requiredSkills: ['Community Leadership', 'Git & GitHub', 'Public Speaking'],
    deadlineNote: 'Seasonal cohorts (typically February & August); verify open cohort status',
    officialUrl: 'https://education.github.com/experts',
    dataStatus: 'Verified Program',
    description:
      'Training program equipping student leaders to host workshops, hackathons, and technical communities on campus.',
  },
  {
    id: 'opp-kaggle',
    title: 'Kaggle Competitions & Playground Series',
    organization: 'Kaggle',
    category: 'Competition',
    eligibility: 'Open to learners, students, and data practitioners globally',
    requiredSkills: ['Python', 'Machine Learning', 'Data Analysis', 'SQL'],
    deadlineNote: 'Monthly Playground challenges & rolling featured competitions',
    officialUrl: 'https://www.kaggle.com/competitions',
    dataStatus: 'Verified Program',
    description:
      'Hands-on predictive modeling and data science competitions with public notebooks and reproducible leaderboards.',
  },
  {
    id: 'opp-leetcode',
    title: 'LeetCode Weekly & Biweekly Contests',
    organization: 'LeetCode',
    category: 'Competition',
    eligibility: 'Open to all students preparing for software engineering interviews',
    requiredSkills: ['Data Structures', 'Algorithms', 'C++ / Java / Python'],
    deadlineNote: 'Weekly every Sunday & Biweekly Saturdays; check local timezone on site',
    officialUrl: 'https://leetcode.com/contest/',
    dataStatus: 'Verified Program',
    description:
      'Timed 90-minute algorithmic coding rounds simulating technical screening assessments.',
  },
  {
    id: 'opp-sample-internship',
    title: 'Software Engineering Summer Intern Track (Sample Template)',
    organization: 'Sample Tech Employer Directory',
    category: 'Internship',
    eligibility: '2nd–4th year CS/IT/ECE undergraduates (sample eligibility criteria)',
    requiredSkills: ['Data Structures', 'Git', 'JavaScript / Python', 'SQL'],
    deadlineNote: 'Sample Demonstration — check company career portals (e.g. LinkedIn / official job boards) for live dates',
    officialUrl: 'https://www.linkedin.com/jobs/',
    dataStatus: 'Sample Demonstration',
    description:
      'Demonstration entry illustrating typical requirements for a 10–12 week software engineering student internship.',
  },
  {
    id: 'opp-sample-scholarship',
    title: 'Undergraduate STEM Merit Scholarship (Sample Template)',
    organization: 'Sample Academic Foundation',
    category: 'Scholarship',
    eligibility: 'Class 12 / 1st-year engineering & science students (sample criteria)',
    requiredSkills: ['Academic Transcript', 'Statement of Purpose', 'Community Impact'],
    deadlineNote: 'Sample Demonstration — verify official government or university scholarship portals for active grants',
    officialUrl: 'https://scholarships.gov.in/',
    dataStatus: 'Sample Demonstration',
    description:
      'Demonstration entry showing how merit and financial-aid STEM scholarships evaluate portfolios and essays.',
  },
];

export function createCareerNovaApp(
  customDbOrOptions?: DatabaseSync | ServerAppOptions,
  options?: ServerAppOptions
) {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  let customDb: DatabaseSync | undefined;
  let resolvedOptions: ServerAppOptions | undefined;

  if (
    customDbOrOptions &&
    (typeof (customDbOrOptions as any).verifyIdToken === 'function' ||
      typeof (customDbOrOptions as any).aiRateLimitPerMinute === 'number')
  ) {
    resolvedOptions = customDbOrOptions as ServerAppOptions;
  } else {
    customDb = customDbOrOptions as DatabaseSync | undefined;
    resolvedOptions = options;
  }

  const resolveDb = () => customDb ?? getWorkspaceDb();
  const verifyToken = resolvedOptions?.verifyIdToken ?? defaultVerifyFirebaseToken;
  const maxAiReqPerMin = resolvedOptions?.aiRateLimitPerMinute ?? 40;
  const aiRateBuckets = new Map<string, number[]>();

  const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Authentication required. Please sign in to continue.',
        code: 'AUTH_REQUIRED',
      });
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({
        error: 'Missing authentication token.',
        code: 'AUTH_REQUIRED',
      });
    }
    try {
      const decoded = await verifyToken(token);
      if (!decoded?.uid) {
        return res.status(401).json({ error: 'Invalid authentication session.', code: 'AUTH_INVALID' });
      }
      req.authUser = decoded;
      return next();
    } catch {
      return res.status(401).json({
        error: 'Your session expired or could not be verified. Please sign in again.',
        code: 'AUTH_EXPIRED',
      });
    }
  };

  const rateLimitAi = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const key = req.authUser?.uid || req.ip || 'anonymous';
    const now = Date.now();
    const windowStart = now - 60_000;
    const recent = (aiRateBuckets.get(key) || []).filter((ts) => ts > windowStart);
    if (recent.length >= maxAiReqPerMin) {
      return res.status(429).json({
        error: 'Too many AI requests in a short window. Please wait a moment and try again.',
        code: 'RATE_LIMITED',
      });
    }
    recent.push(now);
    aiRateBuckets.set(key, recent);
    return next();
  };

  // Protected Workspace Backup Routes — strictly scoped to verified Firebase UID
  app.get('/api/workspace/:clientId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { clientId } = req.params;
    if (!isValidClientId(clientId)) {
      return res.status(400).json({ error: 'Invalid workspace user identifier.' });
    }
    if (req.authUser?.uid !== clientId) {
      return res.status(403).json({ error: 'Forbidden: you can only access your own workspace.' });
    }
    try {
      const record = getSavedWorkspace(clientId, resolveDb());
      if (!record) {
        return res.status(404).json({ error: 'Workspace not found.' });
      }
      return res.json(record);
    } catch (err) {
      console.error('[GET /api/workspace] Error:', err);
      return res.status(500).json({ error: 'Unable to load workspace from database.' });
    }
  });

  app.put('/api/workspace/:clientId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { clientId } = req.params;
    if (!isValidClientId(clientId)) {
      return res.status(400).json({ error: 'Invalid workspace user identifier.' });
    }
    if (req.authUser?.uid !== clientId) {
      return res.status(403).json({ error: 'Forbidden: you can only modify your own workspace.' });
    }
    try {
      const updatedAt = upsertSavedWorkspace(clientId, req.body?.state, resolveDb());
      return res.json({ saved: true, updatedAt });
    } catch (err) {
      const message = (err as Error).message || 'Invalid workspace payload.';
      if (message.includes('Workspace payload') || message.includes('Student name')) {
        return res.status(400).json({ error: message });
      }
      console.error('[PUT /api/workspace] Error:', err);
      return res.status(500).json({ error: 'Unable to save workspace to database.' });
    }
  });

  app.delete('/api/workspace/:clientId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { clientId } = req.params;
    if (!isValidClientId(clientId)) {
      return res.status(400).json({ error: 'Invalid workspace user identifier.' });
    }
    if (req.authUser?.uid !== clientId) {
      return res.status(403).json({ error: 'Forbidden: you can only delete your own workspace.' });
    }
    try {
      const deleted = deleteSavedWorkspace(clientId, resolveDb());
      return res.json({ deleted });
    } catch (err) {
      console.error('[DELETE /api/workspace] Error:', err);
      return res.status(500).json({ error: 'Unable to reset saved workspace.' });
    }
  });

  app.get('/api/opportunities', (_req: Request, res: Response) => {
    res.json({ opportunities: VERIFIED_OPPORTUNITIES });
  });

  app.use('/api/ai', requireAuth, rateLimitAi);

  app.post('/api/ai/career-plan', async (req: Request, res: Response) => {
    try {
      const { profile } = req.body;
      if (!profile || typeof profile !== 'object' || !profile.name || !profile.targetRole) {
        return res.status(400).json({ error: 'Valid student profile with name and targetRole is required.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a personalized career discovery report, skill gap assessment, certifications, and 3-horizon learning roadmap for this student profile:
${JSON.stringify(profile, null, 2)}

Rules:
- Match recommendations strictly to their education stage (${profile.educationStage}), college/branch (${profile.college} / ${profile.branch}), academic year (${profile.currentAcademicYear}), known languages (${(profile.programmingLanguages || []).join(', ')}), skills (${(profile.currentSkills || []).join(', ')}), dream career (${profile.targetRole}), and daily learning time (${profile.dailyLearningTime || '1.5 hours / day'}).
- Never fabricate degrees, jobs, or awards.
- Respond in ${profile.preferredLanguage || 'English'}.
- Provide:
  1) 3 distinct career path recommendations
  2) roadmapAssessment: currentSkillSummary, requiredTargetSkills, identifiedSkillGaps, recommendedCertifications
  3) 3-horizon structured roadmap titled "01. 30-Day Learning Plan", "02. 3-Month Roadmap", "03. 6-Month Roadmap" with 3–4 tasks each.`,
        config: {
          systemInstruction:
            'You are CareerNova AI, an expert career architect for students and early-career builders. Return strictly valid JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    roleTitle: { type: Type.STRING },
                    matchRationale: { type: Type.STRING },
                    coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    typicalEntryRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
                    dayInLifeSummary: { type: Type.STRING },
                    firstMilestone: { type: Type.STRING },
                  },
                  required: ['id', 'roleTitle', 'matchRationale', 'coreSkills', 'typicalEntryRoles', 'dayInLifeSummary', 'firstMilestone'],
                },
              },
              roadmapAssessment: {
                type: Type.OBJECT,
                properties: {
                  currentSkillSummary: { type: Type.STRING },
                  requiredTargetSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  identifiedSkillGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  recommendedCertifications: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['currentSkillSummary', 'requiredTargetSkills', 'identifiedSkillGaps', 'recommendedCertifications'],
              },
              roadmap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phaseTitle: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    objective: { type: Type.STRING },
                    tasks: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          category: { type: Type.STRING },
                          estimatedHours: { type: Type.NUMBER },
                        },
                        required: ['id', 'title', 'description', 'category', 'estimatedHours'],
                      },
                    },
                  },
                  required: ['id', 'phaseTitle', 'timeframe', 'objective', 'tasks'],
                },
              },
            },
            required: ['recommendations', 'roadmapAssessment', 'roadmap'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const normalizedRoadmap = (parsed.roadmap || []).map((phase: any, pIdx: number) => ({
        ...phase,
        id: phase.id || `phase-${pIdx + 1}`,
        tasks: (phase.tasks || []).map((task: any, tIdx: number) => ({
          ...task,
          id: task.id || `task-${pIdx + 1}-${tIdx + 1}`,
          category: ['Fundamentals', 'Project', 'Interview', 'Portfolio'].includes(task.category)
            ? task.category
            : 'Fundamentals',
          status: 'todo',
        })),
      }));

      return res.json({
        recommendations: parsed.recommendations || [],
        roadmapAssessment: parsed.roadmapAssessment || null,
        roadmap: normalizedRoadmap,
      });
    } catch (error) {
      return handleAiError(res, error, 'career plan generation');
    }
  });

  app.post('/api/ai/roadmap-regenerate', async (req: Request, res: Response) => {
    try {
      const { profile, focusNote } = req.body;
      if (!profile || typeof profile !== 'object') {
        return res.status(400).json({ error: 'Profile is required.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Regenerate an updated skill assessment and 3-horizon career roadmap ("01. 30-Day Learning Plan", "02. 3-Month Roadmap", "03. 6-Month Roadmap") for:
${JSON.stringify(profile, null, 2)}
Adjustment directive from user: "${focusNote || 'Balanced growth across skills, projects, and interview readiness'}"
Respond in ${profile.preferredLanguage || 'English'}.`,
        config: {
          systemInstruction:
            'You are CareerNova AI. Produce a practical skill assessment and 3-horizon career roadmap with 3-4 concrete tasks per horizon.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              roadmapAssessment: {
                type: Type.OBJECT,
                properties: {
                  currentSkillSummary: { type: Type.STRING },
                  requiredTargetSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  identifiedSkillGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  recommendedCertifications: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['currentSkillSummary', 'requiredTargetSkills', 'identifiedSkillGaps', 'recommendedCertifications'],
              },
              roadmap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phaseTitle: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    objective: { type: Type.STRING },
                    tasks: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          category: { type: Type.STRING },
                          estimatedHours: { type: Type.NUMBER },
                        },
                        required: ['id', 'title', 'description', 'category', 'estimatedHours'],
                      },
                    },
                  },
                  required: ['id', 'phaseTitle', 'timeframe', 'objective', 'tasks'],
                },
              },
            },
            required: ['roadmapAssessment', 'roadmap'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const normalizedRoadmap = (parsed.roadmap || []).map((phase: any, pIdx: number) => ({
        ...phase,
        id: phase.id || `phase-${pIdx + 1}`,
        tasks: (phase.tasks || []).map((task: any, tIdx: number) => ({
          ...task,
          id: task.id || `task-${pIdx + 1}-${tIdx + 1}`,
          category: ['Fundamentals', 'Project', 'Interview', 'Portfolio'].includes(task.category)
            ? task.category
            : 'Fundamentals',
          status: 'todo',
        })),
      }));

      return res.json({
        roadmapAssessment: parsed.roadmapAssessment || null,
        roadmap: normalizedRoadmap,
      });
    } catch (error) {
      return handleAiError(res, error, 'roadmap regeneration');
    }
  });

  app.post('/api/ai/projects', async (req: Request, res: Response) => {
    try {
      const { profile, customPrompt } = req.body;
      if (!profile || typeof profile !== 'object') {
        return res.status(400).json({ error: 'Profile is required.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate 3 realistic, high-impact portfolio project blueprints tailored to this student's branch (${profile.branch || profile.fieldOfStudy}), academic year (${profile.currentAcademicYear}), skills (${(profile.currentSkills || []).join(', ')}), programming languages (${(profile.programmingLanguages || []).join(', ')}), and dream career (${profile.targetRole}):
${JSON.stringify(profile, null, 2)}
${customPrompt ? `Specific theme or interest requested: ${customPrompt}` : ''}

Include Starter, Intermediate, and Capstone levels. Each project must specify:
- problemStatement
- objectives (3 measurable technical objectives)
- architectureSummary
- techStack
- requiredSkills
- milestones (4 concrete development roadmap steps)
- expectedOutcome
- resumeBulletTemplate using [metric/outcome] placeholders (never fabricate fake numbers).`,
        config: {
          systemInstruction:
            'You are CareerNova AI Project Studio. Design realistic, deployable portfolio projects that demonstrate engineering depth.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                    problemStatement: { type: Type.STRING },
                    objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
                    architectureSummary: { type: Type.STRING },
                    techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                    requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
                    expectedOutcome: { type: Type.STRING },
                    resumeBulletTemplate: { type: Type.STRING },
                  },
                  required: [
                    'id',
                    'title',
                    'difficulty',
                    'problemStatement',
                    'objectives',
                    'architectureSummary',
                    'techStack',
                    'requiredSkills',
                    'milestones',
                    'expectedOutcome',
                    'resumeBulletTemplate',
                  ],
                },
              },
            },
            required: ['projects'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const normalized = (parsed.projects || []).map((proj: any, idx: number) => ({
        ...proj,
        id: proj.id || `proj-${Date.now()}-${idx}`,
        difficulty: ['Starter', 'Intermediate', 'Capstone'].includes(proj.difficulty)
          ? proj.difficulty
          : 'Intermediate',
        objectives: proj.objectives || [],
        requiredSkills: proj.requiredSkills || proj.techStack || [],
        milestones: (proj.milestones || []).map((m: string, mIdx: number) => ({
          id: `ms-${Date.now()}-${idx}-${mIdx}`,
          label: m,
          completed: false,
        })),
        status: 'planned',
      }));

      return res.json({ projects: normalized });
    } catch (error) {
      return handleAiError(res, error, 'project blueprint generation');
    }
  });

  app.post('/api/ai/learn', async (req: Request, res: Response) => {
    try {
      const { topic, difficulty, explanationLanguage, profile } = req.body;
      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        return res.status(400).json({ error: 'Learning topic is required.' });
      }

      const lang = explanationLanguage || profile?.preferredLanguage || 'English';
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a structured micro-learning guide for topic: "${topic.trim()}" at difficulty "${difficulty || 'Intermediate'}".
Explanation language: ${lang}.
Student context: Dream career ${profile?.targetRole || 'Software Engineer'}, stage ${profile?.educationStage || 'University'}, daily learning time ${profile?.dailyLearningTime || '1.5 hours / day'}, learning preferences ${(profile?.learningPreferences || []).join(', ') || 'Hands-on Projects'}.
Include:
1. Clear executive summary in ${lang}
2. 3-4 core concepts explained concisely in ${lang}
3. 1 skill-based codingChallenge (concrete problem prompt + expected edge cases)
4. 1 practical handsOnExercise (mini-assignment fitting their daily study slot)
5. 3 free, reputable resource search queries (official docs, MDN, MIT OCW, freeCodeCamp, etc.)
6. 3 multiple-choice knowledge check questions with 4 options, zero-based correctIndex, and explanation.`,
        config: {
          systemInstruction: 'You are CareerNova AI Learning Coach. Return clean, accurate technical instruction.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              summary: { type: Type.STRING },
              coreConcepts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['title', 'explanation'],
                },
              },
              codingChallenge: { type: Type.STRING },
              handsOnExercise: { type: Type.STRING },
              recommendedResources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    type: { type: Type.STRING },
                    searchQuery: { type: Type.STRING },
                  },
                  required: ['title', 'type', 'searchQuery'],
                },
              },
              quizQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: [
              'topic',
              'difficulty',
              'summary',
              'coreConcepts',
              'codingChallenge',
              'handsOnExercise',
              'recommendedResources',
              'quizQuestions',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        module: {
          ...parsed,
          id: `mod-${Date.now()}`,
          completed: false,
        },
      });
    } catch (error) {
      return handleAiError(res, error, 'learning module generation');
    }
  });

  app.post('/api/ai/study-schedule', async (req: Request, res: Response) => {
    try {
      const { profile, completedTopics } = req.body;
      if (!profile || typeof profile !== 'object') {
        return res.status(400).json({ error: 'Profile is required.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Design a personalized daily study routine and weekly study goals for:
Target Career: ${profile.targetRole}
Experience Level: ${profile.experienceLevel}
Daily Available Time: ${profile.dailyLearningTime || '1.5 hours / day'}
Learning Preferences: ${(profile.learningPreferences || []).join(', ')}
Current Skills: ${(profile.currentSkills || []).join(', ')}
Completed Learning Topics: ${(completedTopics || []).join(', ') || 'None yet'}`,
        config: {
          systemInstruction:
            'You are CareerNova AI Study Planner. Fit all daily study blocks realistically inside the student’s daily available time.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dailyRoutineSummary: { type: Type.STRING },
              dailyBlocks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    slot: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    focus: { type: Type.STRING },
                  },
                  required: ['slot', 'duration', 'focus'],
                },
              },
              weeklyGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['dailyRoutineSummary', 'dailyBlocks', 'weeklyGoals'],
          },
        },
      });

      const schedule = JSON.parse((response.text ?? '{}').trim());
      return res.json({ schedule });
    } catch (error) {
      return handleAiError(res, error, 'study schedule generation');
    }
  });

  app.post('/api/ai/skill-gaps', async (req: Request, res: Response) => {
    try {
      const { profile } = req.body;
      if (!profile || typeof profile !== 'object') {
        return res.status(400).json({ error: 'Profile is required.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze priority skill gaps and learning paths for this student targeting "${profile.targetRole}":
Current Skills: ${(profile.currentSkills || []).join(', ')}
Programming Languages: ${(profile.programmingLanguages || []).join(', ')}
Education & Year: ${profile.educationStage} (${profile.currentAcademicYear || ''})
Daily Learning Time: ${profile.dailyLearningTime || '1.5 hours / day'}
Language: ${profile.preferredLanguage || 'English'}`,
        config: {
          systemInstruction: 'You are CareerNova AI Skill Gap Analyst. Return concise, practical skill gap guidance.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              priorityGaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    whyNeeded: { type: Type.STRING },
                    estimatedWeeks: { type: Type.NUMBER },
                  },
                  required: ['skill', 'whyNeeded', 'estimatedWeeks'],
                },
              },
              recommendedLanguages: { type: Type.ARRAY, items: { type: Type.STRING } },
              learningPathSummary: { type: Type.STRING },
            },
            required: ['priorityGaps', 'recommendedLanguages', 'learningPathSummary'],
          },
        },
      });

      const report = JSON.parse((response.text ?? '{}').trim());
      return res.json({ report });
    } catch (error) {
      return handleAiError(res, error, 'skill gap analysis');
    }
  });

  app.post('/api/ai/opportunities-match', async (req: Request, res: Response) => {
    try {
      const { profile, opportunities } = req.body;
      if (!profile || typeof profile !== 'object') {
        return res.status(400).json({ error: 'Profile is required.' });
      }

      const catalog = Array.isArray(opportunities) && opportunities.length > 0 ? opportunities : VERIFIED_OPPORTUNITIES;
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Match this student profile against ONLY the provided opportunities catalog. Never invent new opportunities or URLs.
Student Profile:
${JSON.stringify(profile, null, 2)}

Opportunities Catalog:
${JSON.stringify(
  catalog.map((o: any) => ({
    id: o.id,
    title: o.title,
    category: o.category,
    eligibility: o.eligibility,
    requiredSkills: o.requiredSkills,
  })),
  null,
  2
)}`,
        config: {
          systemInstruction:
            'You are CareerNova AI Opportunity Advisor. Assess fit honestly without fabricating credentials or guarantees.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    opportunityId: { type: Type.STRING },
                    fitAssessment: { type: Type.STRING },
                    whyItFits: { type: Type.STRING },
                    skillsToStrengthen: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prepAction: { type: Type.STRING },
                  },
                  required: ['opportunityId', 'fitAssessment', 'whyItFits', 'skillsToStrengthen', 'prepAction'],
                },
              },
            },
            required: ['matches'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const matches = (parsed.matches || []).map((m: any) => ({
        ...m,
        fitAssessment: ['Strong Fit', 'Emerging Fit', 'Stretch Goal'].includes(m.fitAssessment)
          ? m.fitAssessment
          : 'Emerging Fit',
      }));

      return res.json({ matches });
    } catch (error) {
      return handleAiError(res, error, 'opportunity matching');
    }
  });

  app.post('/api/ai/interview-prep', async (req: Request, res: Response) => {
    try {
      const { mode, profile, focusType, question, answer } = req.body;
      if (!profile || typeof profile !== 'object') {
        return res.status(400).json({ error: 'Profile is required.' });
      }
      const ai = getAiClient();

      if (mode === 'evaluate-answer') {
        if (!question || !answer || typeof answer !== 'string' || !answer.trim()) {
          return res.status(400).json({ error: 'Question and non-empty answer are required.' });
        }
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Evaluate this student's interview response.
Target Role: ${profile?.targetRole || 'Software Engineer'}
Experience Level: ${profile?.experienceLevel || 'Beginner'}
Academic Background: ${profile?.educationStage || ''} · ${profile?.branch || ''}
Question: ${question}
Candidate's Answer: ${answer}

Provide constructive, encouraging, concrete feedback. Never fabricate work history or fake metrics in the stronger framing—use placeholders like [specific metric] if the student hasn't measured impact yet.`,
          config: {
            systemInstruction: 'You are a supportive senior technical interviewer at CareerNova AI.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                clarityFeedback: { type: Type.STRING },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
                strongerFraming: { type: Type.STRING },
                followUpQuestion: { type: Type.STRING },
              },
              required: ['clarityFeedback', 'strengths', 'improvements', 'strongerFraming', 'followUpQuestion'],
            },
          },
        });
        const evaluation = JSON.parse((response.text ?? '{}').trim());
        return res.json({ evaluation });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate 4 realistic ${focusType || 'Mixed'} interview practice questions for:
Target Role: ${profile?.targetRole || 'Software Engineer'}
Experience Level: ${profile?.experienceLevel || 'Beginner'}
Skills: ${(profile?.currentSkills || []).join(', ') || 'Foundational programming'}
Programming Languages: ${(profile?.programmingLanguages || []).join(', ')}`,
        config: {
          systemInstruction: 'You are a technical interview coach. Return structured practice questions.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    question: { type: Type.STRING },
                    focusArea: { type: Type.STRING },
                    hint: { type: Type.STRING },
                  },
                  required: ['id', 'type', 'question', 'focusArea', 'hint'],
                },
              },
            },
            required: ['questions'],
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({ questions: parsed.questions || [] });
    } catch (error) {
      return handleAiError(res, error, 'interview preparation');
    }
  });

  app.post('/api/ai/identity', async (req: Request, res: Response) => {
    try {
      const { profile, projects } = req.body;
      if (!profile || typeof profile !== 'object') {
        return res.status(400).json({ error: 'Profile is required.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Craft authentic professional identity copy for this student based STRICTLY on their real profile and shipped/planned projects.
CRITICAL RULE: CareerNova AI never fabricates degrees, jobs, employers, or awards. Only reference what is provided below.

Student Profile:
${JSON.stringify(profile, null, 2)}

Projects:
${JSON.stringify((projects || []).map((p: any) => ({ title: p.title, techStack: p.techStack, status: p.status })), null, 2)}`,
        config: {
          systemInstruction:
            'You are CareerNova AI Brand Architect. Write crisp, honest, compelling LinkedIn, GitHub, elevator pitch, and resume summary copy.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              linkedinHeadline: { type: Type.STRING },
              linkedinAbout: { type: Type.STRING },
              githubBio: { type: Type.STRING },
              elevatorPitch: { type: Type.STRING },
              resumeSummary: { type: Type.STRING },
              skillCategories: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    items: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['category', 'items'],
                },
              },
            },
            required: ['linkedinHeadline', 'linkedinAbout', 'githubBio', 'elevatorPitch', 'resumeSummary', 'skillCategories'],
          },
        },
      });

      const assets = JSON.parse((response.text ?? '{}').trim());
      return res.json({ identityAssets: assets });
    } catch (error) {
      return handleAiError(res, error, 'professional identity generation');
    }
  });

  app.post('/api/ai/ats-feedback', async (req: Request, res: Response) => {
    try {
      const { profile, resume } = req.body;
      if (!profile || !resume) {
        return res.status(400).json({ error: 'Profile and resume data are required.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Review this student's actual resume against their target role "${profile.targetRole}" for ATS keyword alignment and bullet clarity.
CRITICAL: Never suggest fabricating degrees, companies, or fake metrics. Only evaluate what exists and suggest honest phrasing improvements or missing role skills they should learn/highlight if genuinely practiced.

Student Target Role: ${profile.targetRole}
Current Resume:
${JSON.stringify(resume, null, 2)}`,
        config: {
          systemInstruction: 'You are CareerNova AI ATS & Technical Resume Reviewer.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallReadinessSummary: { type: Type.STRING },
              matchedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingRoleKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              bulletStrengthNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
              priorityFixes: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'overallReadinessSummary',
              'matchedKeywords',
              'missingRoleKeywords',
              'bulletStrengthNotes',
              'priorityFixes',
            ],
          },
        },
      });

      const feedback = JSON.parse((response.text ?? '{}').trim());
      return res.json({ feedback });
    } catch (error) {
      return handleAiError(res, error, 'ATS resume feedback');
    }
  });

  app.post('/api/ai/agent', async (req: Request, res: Response) => {
    try {
      const { message, history, context } = req.body;
      if (!message || typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'Non-empty message is required.' });
      }

      const ai = getAiClient();
      const historyTranscript = Array.isArray(history)
        ? history
            .slice(-10)
            .map((m: { role: string; content: string }) => `${m.role === 'user' ? 'Student' : 'CareerNova AI'}: ${m.content}`)
            .join('\n')
        : '';

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Full Student Context (14-field profile, skill assessment, roadmap progress, projects, completed learning topics):
${JSON.stringify(context || {}, null, 2)}

Conversation Memory:
${historyTranscript}

Student's Latest Question:
${message.trim()}

Instructions:
- Reference the student's actual education stage, college/branch, academic year, known programming languages, skills, daily available time, and completed topics/projects when relevant.
- Explain WHY each recommendation fits their background and target role.
- Never invent completed achievements or degrees.
- If the student asks what to learn next, how to build a weekly plan, or requests actionable roadmap updates, include 1–3 concrete tasks in "proposedTasks" (otherwise return []).`,
        config: {
          systemInstruction:
            'You are CareerNova AI, a personal AI Career Operating System guide. Give clear, structured, actionable, honest advice grounded in the student’s actual profile, roadmap, projects, and conversation history.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              proposedTasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    category: { type: Type.STRING },
                    estimatedHours: { type: Type.NUMBER },
                  },
                  required: ['title', 'description', 'category', 'estimatedHours'],
                },
              },
            },
            required: ['reply', 'proposedTasks'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const proposedTasks = (parsed.proposedTasks || []).map((t: any) => ({
        title: t.title,
        description: t.description,
        category: ['Fundamentals', 'Project', 'Interview', 'Portfolio'].includes(t.category) ? t.category : 'Fundamentals',
        estimatedHours: Number(t.estimatedHours) || 3,
      }));

      return res.json({
        reply: parsed.reply ?? 'I could not generate a response. Please try again.',
        proposedTasks,
      });
    } catch (error) {
      return handleAiError(res, error, 'AI Career Agent response');
    }
  });

  return app;
}
