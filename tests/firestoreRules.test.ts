import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildFirestoreProfilePayload,
  buildFirestoreWorkspacePayload,
} from '../src/services/firestoreService';
import { createEmptyWorkspaceState } from '../src/data/defaultState';

describe('Firestore Security Rules & Document Schemas', () => {
  it('builds secure, validated user profile payload matching firestore.rules constraints', () => {
    const base = createEmptyWorkspaceState('user-123');
    base.profile.name = '  Aanya Patel  ';
    base.profile.email = 'aanya@test.com';
    base.profile.educationStage = 'B.Tech';
    base.profile.college = 'IIT Bombay';
    base.profile.branch = 'Computer Science';
    base.profile.currentAcademicYear = '4th Year';
    base.profile.targetRole = 'AI Engineer';
    base.profile.currentSkills = ['Python', 'PyTorch', 'TensorFlow', 'TypeScript'];
    base.profile.weeklyHours = 15;

    const payload = buildFirestoreProfilePayload('user-123', base.profile, true, 3);

    expect(payload.uid).toBe('user-123');
    expect(payload.name).toBe('Aanya Patel');
    expect(payload.hasCompletedOnboarding).toBe(true);
    expect(payload.onboardingStep).toBe(3);
    expect(payload.skills).toHaveLength(4);
    expect(payload.weeklyHours).toBe(15);
    expect(payload.createdAt).toBeDefined();
    expect(payload.updatedAt).toBeDefined();

    // Verify key whitelist strictly conforms to firestore.rules isValidUserProfile
    const allowedKeys = [
      'uid',
      'name',
      'email',
      'photoURL',
      'ageOrDob',
      'education',
      'college',
      'branch',
      'academicYear',
      'location',
      'preferredLanguage',
      'skills',
      'programmingLanguages',
      'interests',
      'dreamCareer',
      'primaryGoal',
      'experienceLevel',
      'learningPreferences',
      'dailyLearningTime',
      'weeklyHours',
      'completedProjectsSummary',
      'githubUrl',
      'linkedinUrl',
      'portfolioUrl',
      'hasCompletedOnboarding',
      'onboardingStep',
      'createdAt',
      'updatedAt',
    ];

    Object.keys(payload).forEach((key) => {
      expect(allowedKeys).toContain(key);
    });
  });

  it('builds workspace payload with bounded list lengths and sanitized structures', () => {
    const base = createEmptyWorkspaceState('user-123');
    base.savedOpportunityIds = ['opp-1', 'opp-2'];

    const payload = buildFirestoreWorkspacePayload('user-123', base);

    expect(payload.uid).toBe('user-123');
    expect(payload.savedOpportunityIds).toEqual(['opp-1', 'opp-2']);
    expect(payload.roadmap).toEqual([]);
    expect(payload.projects).toEqual([]);
    expect(payload.createdAt).toBeDefined();

    const allowedWorkspaceKeys = [
      'uid',
      'recommendations',
      'roadmapAssessment',
      'roadmap',
      'projects',
      'learningHistory',
      'studySchedule',
      'skillGapReport',
      'opportunityMatches',
      'savedOpportunityIds',
      'opportunityApplications',
      'interviewSessionsCount',
      'identityAssets',
      'atsFeedback',
      'resume',
      'agentMessages',
      'activityDates',
      'createdAt',
      'updatedAt',
    ];

    Object.keys(payload).forEach((key) => {
      expect(allowedWorkspaceKeys).toContain(key);
    });
  });

  it('verifies that firestore.rules exists and contains strict security controls', () => {
    const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
    expect(fs.existsSync(rulesPath)).toBe(true);

    const rulesContent = fs.readFileSync(rulesPath, 'utf-8');

    // Default deny
    expect(rulesContent).toContain("allow read, write: if false;");

    // Ownership validation (request.auth.uid == userId)
    expect(rulesContent).toContain("request.auth.uid == userId");

    // Prevent listing all users
    expect(rulesContent).toContain("allow list: if false;");

    // Document validation functions
    expect(rulesContent).toContain("isValidUserProfile");
    expect(rulesContent).toContain("isValidWorkspaceDoc");
  });
});
