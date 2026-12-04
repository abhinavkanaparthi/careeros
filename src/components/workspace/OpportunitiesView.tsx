import React, { useEffect, useState } from 'react';
import { Bookmark, ExternalLink, Loader2, Search, Sparkles, AlertCircle } from 'lucide-react';
import { OpportunityItem, OpportunityMatchInsight, StudentProfile } from '../../types/career';
import { fetchOpportunities, matchOpportunitiesWithProfile } from '../../services/api';

interface OpportunitiesViewProps {
  profile: StudentProfile;
  savedIds: string[];
  matches: OpportunityMatchInsight[];
  onToggleSave: (id: string) => void;
  onSaveMatches: (matches: OpportunityMatchInsight[]) => void;
}

const CATEGORIES = ['All', 'Saved', 'Fellowship', 'Hackathon', 'Developer Event', 'Competition', 'Internship', 'Scholarship'] as const;

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({
  profile,
  savedIds,
  matches,
  onToggleSave,
  onSaveMatches,
}) => {
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [isMatching, setIsMatching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<(typeof CATEGORIES)[number]>('All');

  useEffect(() => {
    let active = true;
    fetchOpportunities()
      .then((items) => {
        if (active) setOpportunities(items);
      })
      .catch((err) => {
        if (active) setError((err as Error).message);
      })
      .finally(() => {
        if (active) setIsLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAnalyzeFit = async () => {
    setIsMatching(true);
    setError(null);
    try {
      const res = await matchOpportunitiesWithProfile(profile, opportunities);
      if (res.matches) {
        onSaveMatches(res.matches);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsMatching(false);
    }
  };

  const filtered = opportunities.filter((opp) => {
    if (categoryFilter === 'Saved' && !savedIds.includes(opp.id)) return false;
    if (categoryFilter !== 'All' && categoryFilter !== 'Saved' && opp.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organization.toLowerCase().includes(q) ||
        opp.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Opportunity Radar</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Verified student fellowships, hackathons, and competitions alongside clearly labeled sample tracks.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAnalyzeFit}
          disabled={isMatching || opportunities.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {isMatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isMatching ? 'Evaluating Eligibility...' : 'Analyze Fit for My Profile'}</span>
        </button>
      </div>

      {/* Search + Category Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search programs, organizations, or skills..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat === 'Saved' ? `Saved (${savedIds.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {isLoadingCatalog ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-52 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526]">
          <p className="text-sm font-medium text-slate-900 dark:text-white">No opportunities match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setSearchQuery('');
            }}
            className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const isSaved = savedIds.includes(opp.id);
            const insight = matches.find((m) => m.opportunityId === opp.id);

            return (
              <article
                key={opp.id}
                className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span>{opp.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{opp.organization}</span>
                      <span aria-hidden="true"> · </span>
                      <span
                        className={
                          opp.dataStatus === 'Verified Program'
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : 'text-amber-700 dark:text-amber-400 font-medium'
                        }
                      >
                        {opp.dataStatus}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSave(opp.id)}
                      aria-label={isSaved ? `Remove ${opp.title} from saved` : `Save ${opp.title}`}
                      className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                        isSaved
                          ? 'border-blue-600 bg-blue-600/10 text-blue-600 dark:text-blue-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{opp.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{opp.description}</p>

                  <div className="pt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Eligibility:</span> {opp.eligibility}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Required Skills:</span>{' '}
                      {opp.requiredSkills.join(' · ')}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Timeline Note:</span> {opp.deadlineNote}
                    </p>
                  </div>

                  {insight && (
                    <div className="mt-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                      <p className="font-semibold text-blue-600 dark:text-blue-400">
                        AI Readiness Assessment: {insight.fitAssessment}
                      </p>
                      <p className="text-slate-700 dark:text-slate-300">{insight.whyItFits}</p>
                      {insight.skillsToStrengthen.length > 0 && (
                        <p className="text-slate-500 dark:text-slate-400">
                          Strengthen: {insight.skillsToStrengthen.join(' · ')}
                        </p>
                      )}
                      <p className="text-slate-800 dark:text-slate-200 font-medium">Next step: {insight.prepAction}</p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <a
                    href={opp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>Visit Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
