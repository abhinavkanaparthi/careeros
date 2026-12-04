import React, { useState } from 'react';
import { Check, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { CareerRecommendation, StudentProfile } from '../../types/career';
import { generateCareerPlan } from '../../services/api';

interface CareerDiscoveryViewProps {
  profile: StudentProfile;
  recommendations: CareerRecommendation[];
  onSelectTargetRole: (roleTitle: string) => void;
  onUpdateRecommendations: (recommendations: CareerRecommendation[]) => void;
}

export const CareerDiscoveryView: React.FC<CareerDiscoveryViewProps> = ({
  profile,
  recommendations,
  onSelectTargetRole,
  onUpdateRecommendations,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefresh = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateCareerPlan(profile);
      if (result.recommendations?.length) {
        onUpdateRecommendations(result.recommendations);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Career Discovery</h1>
          <p className="text-sm text-slate-300 mt-1">
            Personalized career tracks aligned with <span className="text-cyan-300 font-medium">{profile.fieldOfStudy}</span> and your <span className="text-cyan-300 font-medium">{profile.experienceLevel.toLowerCase()}</span> skillset.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 transition-all shadow-md shadow-blue-900/30 whitespace-nowrap shrink-0"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          <span>{isLoading ? 'Analyzing Profile...' : 'Refresh Recommendations'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/40 bg-red-950/40 text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="p-6 rounded-2xl border border-white/10 bg-[#081024]/85 backdrop-blur-xl animate-pulse space-y-4"
            >
              <div className="h-5 w-2/3 bg-white/10 rounded-lg" />
              <div className="h-16 w-full bg-white/10 rounded-lg" />
              <div className="h-28 w-full bg-white/10 rounded-lg" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {recommendations.map((rec, index) => {
            const isSelected = profile.targetRole.toLowerCase() === rec.roleTitle.toLowerCase();
            return (
              <div
                key={rec.id}
                className={`p-6 rounded-2xl border flex flex-col justify-between transition-all relative overflow-hidden backdrop-blur-xl ${
                  isSelected
                    ? 'border-cyan-400/60 bg-[#091530]/95 shadow-xl shadow-cyan-500/10'
                    : 'border-white/10 bg-[#081024]/85 hover:border-white/20 hover:bg-[#091328]/90'
                }`}
              >
                {isSelected && (
                  <div className="pointer-events-none absolute -right-12 -top-12 w-32 h-32 bg-cyan-400/15 rounded-full blur-2xl" />
                )}

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-cyan-300 font-semibold tabular-nums">0{index + 1}. TRACK</span>
                    {isSelected && (
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-semibold text-[11px] tracking-wide">
                        Active Target Role
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-xl font-bold text-white leading-snug">
                    {rec.roleTitle}
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{rec.matchRationale}</p>

                  <div className="pt-4 border-t border-white/10 space-y-3.5 text-xs">
                    <div>
                      <p className="font-semibold text-cyan-300 mb-1">Core Skills to Build</p>
                      <p className="text-slate-300 leading-relaxed">{rec.coreSkills.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-cyan-300 mb-1">Entry-Level Titles</p>
                      <p className="text-slate-300 leading-relaxed">{rec.typicalEntryRoles.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-cyan-300 mb-1">Day-to-Day Scope</p>
                      <p className="text-slate-300 leading-relaxed">{rec.dayInLifeSummary}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-cyan-300 mb-1">First Milestone</p>
                      <p className="text-slate-300 leading-relaxed">{rec.firstMilestone}</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTargetRole(rec.roleTitle)}
                  className={`mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all relative z-10 ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                      : 'border border-white/15 bg-white/5 text-slate-200 hover:text-white hover:bg-white/10 hover:border-white/25'
                  }`}
                >
                  {isSelected && <Check className="w-4 h-4 text-cyan-200" />}
                  <span>{isSelected ? 'Active Target Role' : 'Set as Target Role'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
