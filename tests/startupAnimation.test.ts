import { describe, expect, it, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('CareerPilot AI 3-Second Startup Animation Specification', () => {
  const introFilePath = path.resolve(process.cwd(), 'src/components/CinematicIntro.tsx');
  const appFilePath = path.resolve(process.cwd(), 'src/App.tsx');

  let introCode: string;
  let appCode: string;

  beforeEach(() => {
    introCode = fs.readFileSync(introFilePath, 'utf-8');
    appCode = fs.readFileSync(appFilePath, 'utf-8');
  });

  it('verifies that CinematicIntro component source exists and is properly structured', () => {
    expect(fs.existsSync(introFilePath)).toBe(true);
    expect(introCode).toContain('export const CinematicIntro');
    expect(introCode).toContain('data-testid="careerpilot-intro"');
  });

  it('strictly enforces the 3.0-second animation timeline across all 4 required stages', () => {
    // Stage 1 (0.0 - 0.5s): 'edges' phase until 500ms
    expect(introCode).toContain("setTimeout(() => setPhase('flight'), 500)");

    // Stage 2 (0.5 - 1.5s): 'flight' phase until 1500ms
    expect(introCode).toContain("setTimeout(() => setPhase('converge'), 1500)");

    // Stage 3 (1.5 - 2.5s): 'converge' phase until 2500ms
    expect(introCode).toContain("setTimeout(() => setPhase('brand'), 2500)");

    // Stage 4 (2.5 - 3.0s): 'brand' phase with fade out at 2820ms and completion at 3000ms
    expect(introCode).toContain("setTimeout(() => setPhase('exit'), 2820)");
    expect(introCode).toContain('setTimeout(() => onComplete(), 3000)');
  });

  it('displays the official CareerPilot AI name and exact tagline', () => {
    // Official brand name
    expect(introCode).toContain('CareerPilot AI');

    // Official tagline
    expect(introCode).toContain('Your Future. Your Skills. Your Journey.');
  });

  it('implements premium glassmorphism styling and realistic bubble highlights', () => {
    // Glassmorphism blur and realistic highlight reflections
    expect(introCode).toContain('backdrop-blur-md');
    expect(introCode).toContain('inset 0 2px 6px rgba(255, 255, 255, 0.45)');
    expect(introCode).toContain('bg-white/75 blur-[0.4px]');
  });

  it('supports accessibility with prefers-reduced-motion and a skip button', () => {
    // Accessibility hooks
    expect(introCode).toContain('useReducedMotion');
    expect(introCode).toContain('Skip');
    expect(introCode).toContain('aria-label="Skip intro animation"');
  });

  it('configures startup session storage so intro displays only upon initial open, not on internal navigation', () => {
    expect(appCode).toContain("const SESSION_INTRO_KEY = 'careerpilot_intro_played'");
    expect(appCode).toContain("sessionStorage.getItem(SESSION_INTRO_KEY) !== 'true'");
    expect(appCode).toContain("sessionStorage.setItem(SESSION_INTRO_KEY, 'true')");
  });
});
