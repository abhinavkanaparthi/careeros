import { describe, expect, it } from 'vitest';
import {
  computeDashboardMetrics,
  computeLearningStreak,
  formatProfileField,
  hasRequiredProfileForAi,
  sanitizeExternalUrl,
  validateStudentProfile,
} from '../src/utils/careerMetrics';
import { createEmptyWorkspaceState } from '../src/data/defaultState';
import { CareerWorkspaceState, StudentProfile } from '../src/types/career';

describe('Career Metrics & Analytics', () => {
  it('formats missing profile fields as "Not provided" without fabricating data', () => {
    expect(formatProfileField('')).toBe('Not provided');
    expect(formatProfileField('   ')).toBe('Not provided');
    expect(formatProfileField(undefined)).toBe('Not provided');
    expect(formatProfileField(null)).toBe('Not provided');
    expect(formatProfileField('Computer Science')).toBe('Computer Science');
  });

  it('sanitizes external URLs and blocks insecure or malformed inputs', () => {
    expect(sanitizeExternalUrl('https://github.com/student')).toBe('https://github.com/student');
    expect(sanitizeExternalUrl('http://example.com')).toBe('http://example.com/');
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeExternalUrl('not-a-valid-url')).toBeNull();
    expect(sanitizeExternalUrl('')).toBeNull();
  });

  it('validates required student profile fields during onboarding and editing', () => {
    const invalidProfile: Partial<StudentProfile> = {
      name: 'A', // too short
      ageOrDob: '',
      educationStage: '',
      college: '',
      branch: '',
      currentAcademicYear: '',
      targetRole: '',
      currentSkills: [],
    };

    const result = validateStudentProfile(invalidProfile);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(7);

    const validProfile: Partial<StudentProfile> = {
      name: 'Priya Sharma',
      ageOrDob: '20',
      educationStage: 'B.Tech',
      college: 'National Institute of Technology',
      branch: 'Computer Science and Engineering',
      currentAcademicYear: '3rd Year',
      targetRole: 'Full-Stack Engineer',
      currentSkills: ['TypeScript', 'React', 'Node.js'],
    };

    const validResult = validateStudentProfile(validProfile);
    expect(validResult.valid).toBe(true);
    expect(validResult.errors).toHaveLength(0);
  });

  it('checks if a student profile has sufficient minimum data for AI generation', () => {
    expect(hasRequiredProfileForAi(null)).toBe(false);
    expect(hasRequiredProfileForAi({})).toBe(false);

    expect(
      hasRequiredProfileForAi({
        name: 'Rahul',
        educationStage: 'B.Tech',
        targetRole: 'Data Scientist',
        currentSkills: ['Python'],
      })
    ).toBe(true);

    expect(
      hasRequiredProfileForAi({
        name: '',
        educationStage: 'B.Tech',
        targetRole: 'Data Scientist',
        currentSkills: ['Python'],
      })
    ).toBe(false);
  });

  it('accurately calculates learning streak across consecutive calendar dates', () => {
    const refDate = new Date('2026-12-04T12:00:00Z');

    // Activity today, yesterday, and day before yesterday = 3-day streak
    const dates = ['2026-12-04T10:00:00Z', '2026-12-03T15:30:00Z', '2026-12-02T09:00:00Z'];
    expect(computeLearningStreak(dates, refDate)).toBe(3);

    // Activity yesterday and day before, but not today = 2-day active streak
    const datesYesterday = ['2026-12-03T15:30:00Z', '2026-12-02T09:00:00Z'];
    expect(computeLearningStreak(datesYesterday, refDate)).toBe(2);

    // Broken streak (gap between today and 3 days ago)
    const brokenDates = ['2026-12-04T10:00:00Z', '2026-12-01T09:00:00Z'];
    expect(computeLearningStreak(brokenDates, refDate)).toBe(1);

    // No activity
    expect(computeLearningStreak([], refDate)).toBe(0);
  });

  it('computes dashboard metrics correctly from actual workspace records', () => {
    const base: CareerWorkspaceState = createEmptyWorkspaceState('test-user');

    base.roadmap = [
      {
        id: 'phase-1',
        phaseTitle: 'Phase 1',
        timeframe: 'Month 1',
        objective: 'Basics',
        tasks: [
          { id: 't1', title: 'Task 1', description: 'Desc', category: 'Fundamentals', estimatedHours: 4, status: 'completed' },
          { id: 't2', title: 'Task 2', description: 'Desc', category: 'Project', estimatedHours: 6, status: 'in_progress' },
        ],
      },
    ];

    base.projects = [
      {
        id: 'p1',
        title: 'Project 1',
        difficulty: 'Intermediate',
        status: 'shipped',
        problemStatement: 'Problem',
        objectives: ['Obj 1'],
        architectureSummary: 'Arch',
        techStack: ['React'],
        requiredSkills: ['React', 'JavaScript'],
        expectedOutcome: 'Working prototype',
        resumeBulletTemplate: 'Built app',
        milestones: [
          { id: 'm1', label: 'Milestone 1', completed: true },
          { id: 'm2', label: 'Milestone 2', completed: false },
        ],
      },
    ];

    base.savedOpportunityIds = ['opp-1', 'opp-2'];
    base.opportunityApplications = { 'opp-1': 'Applied' };

    const metrics = computeDashboardMetrics(base);
    expect(metrics.totalTasks).toBe(2);
    expect(metrics.completedTasks).toBe(1);
    expect(metrics.roadmapCompletionPct).toBe(50);
    expect(metrics.shippedProjectsCount).toBe(1);
    expect(metrics.activeProjectsCount).toBe(0);
    expect(metrics.savedOpportunitiesCount).toBe(2);
    expect(metrics.appliedOpportunitiesCount).toBe(1);
  });
});
