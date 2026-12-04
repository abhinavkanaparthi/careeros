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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Career Discovery</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Role pathways aligned with {profile.fieldOfStudy} and your {profile.experienceLevel.toLowerCase()} skillset.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          <span>{isLoading ? 'Analyzing Profile...' : 'Refresh Recommendations'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] animate-pulse space-y-4"
            >
              <div className="h-5 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-16 w-full bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-24 w-full bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {recommendations.map((rec, index) => {
            const isSelected = profile.targetRole.toLowerCase() === rec.roleTitle.toLowerCase();
            return (
              <div
                key={rec.id}
                className={`p-6 rounded-xl border flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">0{index + 1}. Track</span>
                    {isSelected && <span className="text-blue-600 dark:text-blue-400 font-semibold">Active Target</span>}
                  </div>

                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                    {rec.roleTitle}
                  </h2>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{rec.matchRationale}</p>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Core Skills to Build</p>
                      <p className="text-slate-600 dark:text-slate-400">{rec.coreSkills.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Entry-Level Titles</p>
                      <p className="text-slate-600 dark:text-slate-400">{rec.typicalEntryRoles.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Day-to-Day Scope</p>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{rec.dayInLifeSummary}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">First Milestone</p>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{rec.firstMilestone}</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTargetRole(rec.roleTitle)}
                  className={`mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {isSelected && <Check className="w-4 h-4" />}
                  <span>{isSelected ? 'Selected as Target Role' : 'Set as Target Role'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
