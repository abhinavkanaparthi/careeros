import React, { useEffect, useState } from 'react';
import { Bookmark, ExternalLink, Loader2, Search, Sparkles, AlertCircle, Compass, ShieldCheck } from 'lucide-react';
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
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-medium">
              Opportunity Radar
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-[11px] text-slate-400">
              {opportunities.length} Verified Programs &amp; Competitions
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Fellowships, Hackathons &amp; Industry Tracks
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Verified student fellowships, open hackathons, and research grants evaluated for eligibility against your current skills and timeline.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAnalyzeFit}
          disabled={isMatching || opportunities.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold disabled:opacity-50 transition-all shadow-lg shadow-blue-500/25 whitespace-nowrap shrink-0"
        >
          {isMatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isMatching ? 'Evaluating Eligibility...' : 'Analyze Fit for My Profile'}</span>
        </button>
      </div>

      {/* Search Bar + Category Segmented Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search programs, organizations, or skills (e.g. Google, AI, Python)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-900/80 border border-white/10 overflow-x-auto max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {cat === 'Saved' ? `Saved (${savedIds.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-950/40 text-red-200 text-sm flex items-start gap-3 backdrop-blur-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      {isLoadingCatalog ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 rounded-2xl border border-white/10 bg-slate-900/40 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-white/15 bg-[#0B1528]/40 backdrop-blur-sm">
          <Compass className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <p className="text-sm font-medium text-white">No opportunities match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setSearchQuery('');
            }}
            className="mt-2 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            Reset filters to view all programs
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
                className="p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg flex flex-col justify-between gap-4 hover:border-white/20 transition-all group"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs font-mono text-slate-400 flex items-center flex-wrap gap-1.5">
                      <span className="text-slate-300 font-medium">{opp.category}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-300">{opp.organization}</span>
                      <span className="text-slate-600">·</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          opp.dataStatus === 'Verified Program'
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                        }`}
                      >
                        {opp.dataStatus === 'Verified Program' && <ShieldCheck className="w-3 h-3" />}
                        {opp.dataStatus}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSave(opp.id)}
                      aria-label={isSaved ? `Remove ${opp.title} from saved` : `Save ${opp.title}`}
                      className={`p-2 rounded-xl border transition-all shrink-0 ${
                        isSaved
                          ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-300 shadow-sm'
                          : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white hover:border-white/20'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="font-display text-lg font-bold text-white group-hover:text-cyan-200 transition-colors">
                    {opp.title}
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">{opp.description}</p>

                  <div className="pt-2 space-y-1.5 text-xs text-slate-400 border-t border-white/5">
                    <p>
                      <span className="font-semibold text-slate-300">Eligibility:</span> {opp.eligibility}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-300">Required Skills:</span>{' '}
                      {opp.requiredSkills.join(' · ')}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-300">Timeline Note:</span> {opp.deadlineNote}
                    </p>
                  </div>

                  {insight && (
                    <div className="mt-3 p-4 rounded-xl bg-gradient-to-r from-blue-950/50 via-indigo-950/40 to-[#081024] border border-cyan-500/30 space-y-1.5 text-xs shadow-inner">
                      <div className="flex items-center justify-between">
                        <p className="font-mono uppercase tracking-wider text-cyan-400 font-semibold text-[11px]">
                          AI Match Insight
                        </p>
                        <span className="font-semibold text-cyan-300 font-mono text-[11px]">
                          {insight.fitAssessment}
                        </span>
                      </div>
                      <p className="text-slate-200 text-xs leading-relaxed">{insight.whyItFits}</p>
                      {insight.skillsToStrengthen.length > 0 && (
                        <p className="text-slate-400 text-xs">
                          <span className="text-slate-300 font-medium">To Strengthen:</span>{' '}
                          {insight.skillsToStrengthen.join(' · ')}
                        </p>
                      )}
                      <p className="text-cyan-300 font-medium text-xs pt-1 border-t border-cyan-500/20">
                        Recommended Action: {insight.prepAction}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <a
                    href={opp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors group/link"
                  >
                    <span>Visit Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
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
