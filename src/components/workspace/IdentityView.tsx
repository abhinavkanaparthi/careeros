import React, { useState } from 'react';
import { Check, Copy, Loader2, Sparkles, AlertCircle, ArrowRight, UserCheck, Share2 } from 'lucide-react';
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
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-medium">
              Personal Brand Kit
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-[11px] text-slate-400">Verifiable Profile Copy</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Professional Identity &amp; LinkedIn Bio
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Authentic LinkedIn, GitHub, and 30-second elevator pitch copy synthesized strictly from your real engineering coursework, verified skills, and catalog projects.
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-sm font-medium text-slate-200 hover:bg-white/[0.08] hover:border-cyan-500/30 transition-all whitespace-nowrap shadow-sm"
            >
              {applied ? <Check className="w-4 h-4 text-emerald-400" /> : <ArrowRight className="w-4 h-4 text-cyan-400" />}
              <span>{applied ? 'Synced to Resume' : 'Sync Summary to Resume'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold disabled:opacity-50 transition-all shadow-lg shadow-blue-500/25 whitespace-nowrap"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isLoading ? 'Drafting Copy...' : identityAssets ? 'Regenerate Bio & Pitch' : 'Generate Identity Kit'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-950/40 text-red-200 text-sm flex items-start gap-3 backdrop-blur-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      {!identityAssets ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-white/15 bg-[#0B1528]/40 backdrop-blur-sm">
          <Share2 className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-white">
            Draft your professional brand identity
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto mt-1 leading-relaxed">
            CareerNova AI structures an ATS-optimized headline, GitHub developer bio, LinkedIn summary, and elevator pitch grounded solely in your actual education and project achievements.
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-500/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Identity Kit</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { key: 'headline', title: 'LinkedIn Professional Headline', body: identityAssets.linkedinHeadline },
            { key: 'github', title: 'GitHub Developer Bio', body: identityAssets.githubBio },
            { key: 'about', title: 'LinkedIn About Summary', body: identityAssets.linkedinAbout },
            { key: 'pitch', title: '30-Second Elevator Pitch', body: identityAssets.elevatorPitch },
          ].map((block) => (
            <div
              key={block.key}
              className="p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg flex flex-col justify-between gap-4 hover:border-white/20 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3 pb-2 border-b border-white/10">
                  <h2 className="font-display text-base font-semibold text-white">{block.title}</h2>
                  <button
                    type="button"
                    onClick={() => copyText(block.key, block.body)}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    {copiedKey === block.key ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === block.key ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line font-mono bg-slate-900/60 p-4 rounded-xl border border-white/5">
                  {block.body}
                </p>
              </div>
            </div>
          ))}

          <div className="lg:col-span-2 p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg space-y-4">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-cyan-400" />
              <h2 className="font-display text-base font-semibold text-white">
                Taxonomy-Aligned Skill Clusters
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {identityAssets.skillCategories.map((group, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-white/10">
                  <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold mb-1.5">
                    {group.category}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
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
