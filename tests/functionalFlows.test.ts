import { describe, it, expect } from 'vitest';
import { hasRequiredProfileForAi, validateStudentProfile, computeLearningStreak } from '../src/utils/careerMetrics';
import { StudentProfile } from '../src/types/career';

describe('CareerNova AI Functional & Validation Logic', () => {
  it('validates profile requirements correctly', () => {
    const incompleteProfile: Partial<StudentProfile> = {
      name: '',
      email: '',
      branch: '',
    };

    expect(hasRequiredProfileForAi(incompleteProfile)).toBe(false);
    const validation = validateStudentProfile(incompleteProfile);
    expect(validation.valid).toBe(false);
    expect(validation.errors.length).toBeGreaterThan(0);

    const completeProfile: Partial<StudentProfile> = {
      name: 'Alex Rivera',
      educationStage: 'Undergraduate',
      college: 'University of Technology',
      branch: 'Computer Science',
      currentAcademicYear: 'Junior',
      targetRole: 'Full-Stack Engineer',
      ageOrDob: '21',
      currentSkills: ['TypeScript', 'React'],
    };

    expect(hasRequiredProfileForAi(completeProfile)).toBe(true);
    expect(validateStudentProfile(completeProfile).valid).toBe(true);
  });

  it('computes learning streaks accurately', () => {
    const dates = ['2026-12-01T10:00:00Z', '2026-12-02T11:00:00Z', '2026-12-03T12:00:00Z'];
    const streak = computeLearningStreak(dates, new Date('2026-12-03T15:00:00Z'));
    expect(streak).toBe(3);
  });
});
