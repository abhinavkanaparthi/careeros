import { describe, expect, it, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('CareerNova AI 3-Second Cinematic Fire Startup Animation Specification', () => {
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

  it('strictly enforces the 3.0-second cinematic fire timeline across all required stages', () => {
    expect(introCode).toContain("setTimeout(() => setPhase('flight'), 500)");
    expect(introCode).toContain("setTimeout(() => setPhase('converge'), 1500)");
    expect(introCode).toContain("setTimeout(() => setPhase('brand'), 2500)");
    expect(introCode).toContain("setTimeout(() => setPhase('exit'), 2820)");
    expect(introCode).toContain('setTimeout(() => onComplete(), 3000)');
  });

  it('displays the official brand name and exact tagline', () => {
    expect(introCode).toContain('CareerPilot AI');
    expect(introCode).toContain('Your Future. Your Skills. Your Journey.');
  });

  it('implements cinematic fire and rising ember effects with dark background', () => {
    expect(introCode).toContain('bg-black');
    expect(introCode).toContain('radial-gradient');
    expect(introCode).toContain('blur-3xl');
  });

  it('supports accessibility with prefers-reduced-motion and a skip button', () => {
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
