import React, { useState } from 'react';
import { Check, Download, RotateCcw, ShieldCheck, Sun, Moon, Upload, Sparkles } from 'lucide-react';
import { CareerWorkspaceState, StudentProfile, ThemeMode } from '../../types/career';

interface SettingsPrivacyViewProps {
  workspace: CareerWorkspaceState;
  theme: ThemeMode;
  onToggleTheme: (next: ThemeMode) => void;
  onUpdateProfile: (profile: StudentProfile) => void;
  onImportWorkspace: (nextState: CareerWorkspaceState) => void;
  onResetWorkspace: () => void;
  onRerunOnboarding: () => void;
  onReplayIntro: () => void;
  onDeleteAccount?: () => void;
}

export const SettingsPrivacyView: React.FC<SettingsPrivacyViewProps> = ({
  workspace,
  theme,
  onToggleTheme,
  onUpdateProfile,
  onImportWorkspace,
  onResetWorkspace,
  onRerunOnboarding,
  onReplayIntro,
  onDeleteAccount,
}) => {
  const [profileForm, setProfileForm] = useState<StudentProfile>(workspace.profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profileForm);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careernova-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.profile || !parsed.roadmap) {
          setImportMessage('Invalid CareerNova backup file.');
          return;
        }
        onImportWorkspace(parsed as CareerWorkspaceState);
        setProfileForm(parsed.profile);
        setImportMessage('Workspace backup restored successfully.');
      } catch {
        setImportMessage('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Settings & Privacy</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Manage your student profile, display theme, and local browser data controls.
        </p>
      </div>

      {/* Appearance & Intro Replay */}
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Workspace Appearance</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Switch between crisp light daylight and deep twilight dark mode, or replay the cinematic intro.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Replay Intro</span>
          </button>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </section>

      {/* Profile Settings */}
      <form
        onSubmit={handleSaveProfile}
        className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Student Profile</h2>
          <button
            type="button"
            onClick={onRerunOnboarding}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Re-run Onboarding Wizard
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Student Name</label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Dream Career / Target Role</label>
            <input
              type="text"
              value={profileForm.targetRole}
              onChange={(e) => setProfileForm({ ...profileForm, targetRole: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Education Level</label>
            <input
              type="text"
              value={profileForm.educationStage}
              onChange={(e) => setProfileForm({ ...profileForm, educationStage: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Current Academic Year</label>
            <input
              type="text"
              value={profileForm.currentAcademicYear}
              onChange={(e) => setProfileForm({ ...profileForm, currentAcademicYear: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">College & Branch</label>
            <input
              type="text"
              value={profileForm.collegeAndBranch}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  collegeAndBranch: e.target.value,
                  fieldOfStudy: e.target.value,
                })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Location / Region</label>
            <input
              type="text"
              value={profileForm.location}
              onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Daily Learning Time</label>
            <input
              type="text"
              value={profileForm.dailyLearningTime}
              onChange={(e) => setProfileForm({ ...profileForm, dailyLearningTime: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Weekly Pace: <strong className="tabular-nums">{profileForm.weeklyHours} hrs/week</strong>
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            {savedNotice && <Check className="w-4 h-4" />}
            <span>{savedNotice ? 'Saved' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>

      {/* Privacy & Backup */}
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-medium">
          <ShieldCheck className="w-4 h-4" />
          <span>CareerNova AI Privacy & Data Policy</span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Your roadmaps, projects, learning notes, and resume drafts are stored locally in your browser. AI requests are
          processed securely through server endpoints only when you trigger generation actions. CareerNova AI never
          fabricates degrees, jobs, or awards.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Workspace JSON</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Restore JSON Backup</span>
            <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          </label>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-300 dark:border-red-900/70 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Workspace</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetWorkspace();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
              >
                Cancel
              </button>
            </div>
          )}

          {onDeleteAccount && (
            !confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/50 bg-red-500/10 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <span>Delete Account & Data</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAccount();
                    setConfirmDelete(false);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800"
                >
                  Permanently Delete Account
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                >
                  Cancel
                </button>
              </div>
            )
          )}
        </div>

        {importMessage && <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{importMessage}</p>}
      </section>
    </div>
  );
};
