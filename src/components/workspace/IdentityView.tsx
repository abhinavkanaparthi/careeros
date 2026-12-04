import React, { useState } from 'react';
import { Check, Copy, Loader2, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';
import { ProfessionalIdentityAssets, ProjectBlueprint, StudentProfile } from '../../types/career';
import { generateIdentityAssets } from '../../services/api';

interface IdentityViewProps {
  profile: StudentProfile;
  projects: ProjectBlueprint[];
  identityAssets: ProfessionalIdentityAssets | null;
  onSaveIdentity: (assets: ProfessionalIdentityAssets) => void;
  onApplyToResume: (assets: ProfessionalIdentityAssets) => void;
}

export const IdentityView: React.FC<IdentityViewProps> = ({
  profile,
  projects,
  identityAssets,
  onSaveIdentity,
  onApplyToResume,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await generateIdentityAssets(profile, projects);
      if (res.identityAssets) {
        onSaveIdentity(res.identityAssets);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyText = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Professional Identity & LinkedIn Bio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Honest LinkedIn, GitHub, and elevator pitch copy generated strictly from your verified skills and projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {identityAssets && (
            <button
              type="button"
              onClick={() => {
                onApplyToResume(identityAssets);
                setApplied(true);
                setTimeout(() => setApplied(false), 2000);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {applied ? <Check className="w-4 h-4 text-emerald-500" /> : <ArrowRight className="w-4 h-4" />}
              <span>{applied ? 'Applied to Resume' : 'Sync Summary to Resume'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isLoading ? 'Drafting Copy...' : identityAssets ? 'Regenerate Bio & Pitch' : 'Generate Identity Kit'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {!identityAssets ? (
        <div className="p-12 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526]">
          <Sparkles className="w-8 h-8 text-blue-500 mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Draft your LinkedIn, GitHub, and intro pitch
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto mt-1">
            CareerNova AI uses only your real education stage, active projects, and skills—never inventing employers,
            awards, or degrees.
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            Generate Identity Kit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { key: 'headline', title: 'LinkedIn Headline', body: identityAssets.linkedinHeadline },
            { key: 'github', title: 'GitHub Profile Bio', body: identityAssets.githubBio },
            { key: 'about', title: 'LinkedIn About Section', body: identityAssets.linkedinAbout },
            { key: 'pitch', title: '30-Second Elevator Pitch', body: identityAssets.elevatorPitch },
          ].map((block) => (
            <div
              key={block.key}
              className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">{block.title}</h2>
                  <button
                    type="button"
                    onClick={() => copyText(block.key, block.body)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {copiedKey === block.key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === block.key ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {block.body}
                </p>
              </div>
            </div>
          ))}

          <div className="lg:col-span-2 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Grouped Skills Taxonomy
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {identityAssets.skillCategories.map((group, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">{group.category}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
