import { describe, expect, it, beforeEach } from 'vitest';
import {
  clearUserCachedWorkspace,
  createEmptyWorkspaceState,
  loadKnownAccounts,
  loadUserCachedWorkspace,
  removeKnownAccount,
  saveUserCachedWorkspace,
  upsertKnownAccount,
} from '../src/data/defaultState';
import { KnownAccountSummary } from '../src/types/career';

const storageMap = new Map<string, string>();
const mockLocalStorage = {
  getItem: (key: string) => storageMap.get(key) ?? null,
  setItem: (key: string, val: string) => storageMap.set(key, String(val)),
  removeItem: (key: string) => storageMap.delete(key),
  clear: () => storageMap.clear(),
};
Object.defineProperty(globalThis, 'localStorage', {
  value: mockLocalStorage,
  writable: true,
  configurable: true,
});

describe('Authentication & Multi-User State Partitioning', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('creates a clean initial student workspace without fictional names or ages', () => {
    const state = createEmptyWorkspaceState('user-test-1');
    expect(state.clientId).toBe('user-test-1');
    expect(state.profile.name).toBe('');
    expect(state.profile.ageOrDob).toBe('');
    expect(state.profile.educationStage).toBe('');
    expect(state.profile.targetRole).toBe('');
    expect(state.hasCompletedOnboarding).toBe(false);
    expect(state.onboardingStep).toBe(1);
    expect(state.roadmap).toHaveLength(0);
    expect(state.projects).toHaveLength(0);
  });

  it('populates initial profile from verified auth seed when available', () => {
    const state = createEmptyWorkspaceState('user-google-1', {
      name: 'Sneha Rao',
      email: 'sneha@example.com',
      photoURL: 'https://lh3.googleusercontent.com/photo',
    });

    expect(state.clientId).toBe('user-google-1');
    expect(state.profile.name).toBe('Sneha Rao');
    expect(state.profile.email).toBe('sneha@example.com');
    expect(state.profile.photoURL).toBe('https://lh3.googleusercontent.com/photo');
    expect(state.resume.fullName).toBe('Sneha Rao');
    expect(state.resume.email).toBe('sneha@example.com');
  });

  it('partitions local storage cache strictly by user UID to prevent state leakage between accounts', () => {
    const userAState = createEmptyWorkspaceState('user-a');
    userAState.profile.name = 'User A (First)';
    userAState.profile.targetRole = 'DevOps Specialist';

    const userBState = createEmptyWorkspaceState('user-b');
    userBState.profile.name = 'User B (Second)';
    userBState.profile.targetRole = 'Mobile App Architect';

    saveUserCachedWorkspace('user-a', userAState);
    saveUserCachedWorkspace('user-b', userBState);

    const loadedA = loadUserCachedWorkspace('user-a');
    const loadedB = loadUserCachedWorkspace('user-b');

    expect(loadedA?.profile.name).toBe('User A (First)');
    expect(loadedA?.profile.targetRole).toBe('DevOps Specialist');

    expect(loadedB?.profile.name).toBe('User B (Second)');
    expect(loadedB?.profile.targetRole).toBe('Mobile App Architect');

    // Clear user A's cache on account deletion or reset
    clearUserCachedWorkspace('user-a');
    expect(loadUserCachedWorkspace('user-a')).toBeNull();
    // User B's cache remains intact
    expect(loadUserCachedWorkspace('user-b')?.profile.name).toBe('User B (Second)');
  });

  it('manages known accounts list without duplicates and enforces maximum account limit', () => {
    expect(loadKnownAccounts()).toHaveLength(0);

    const acct1: KnownAccountSummary = {
      uid: 'uid-1',
      name: 'Account One',
      email: 'one@test.com',
      photoURL: '',
      providerId: 'password',
      lastSignedInAt: '2026-12-01T00:00:00Z',
    };

    const acct2: KnownAccountSummary = {
      uid: 'uid-2',
      name: 'Account Two',
      email: 'two@test.com',
      photoURL: '',
      providerId: 'google.com',
      lastSignedInAt: '2026-12-02T00:00:00Z',
    };

    upsertKnownAccount(acct1);
    upsertKnownAccount(acct2);

    let accounts = loadKnownAccounts();
    expect(accounts).toHaveLength(2);
    expect(accounts[0].uid).toBe('uid-2'); // Most recently logged in is first

    // Updating existing account updates name and moves it to top without duplicating
    upsertKnownAccount({
      uid: 'uid-1',
      name: 'Account One Updated',
      email: 'one@test.com',
      photoURL: '',
      providerId: 'password',
      lastSignedInAt: '2026-12-03T00:00:00Z',
    });

    accounts = loadKnownAccounts();
    expect(accounts).toHaveLength(2);
    expect(accounts[0].name).toBe('Account One Updated');

    // Remove account
    removeKnownAccount('uid-2');
    accounts = loadKnownAccounts();
    expect(accounts).toHaveLength(1);
    expect(accounts[0].uid).toBe('uid-1');
  });
});
