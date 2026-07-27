import React, { useState, useMemo } from 'react';
import {
  Compass,
  Sparkles,
  MapPin,
  Globe,
  Search,
  Building,
  BookmarkCheck,
  ShieldCheck,
  X,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  Filter,
} from 'lucide-react';
import { StudentProfile } from '../types';
import { BROWSE_ITEMS, BrowseItem } from '../data/browseOpportunities';
import { GoogleSearchButton } from '../utils/googleSearch';
import { calculateOpportunityRelevance, MatchScoreResult } from '../utils/relevanceEngine';

interface ExploreViewProps {
  profile: StudentProfile | null;
  onExplore?: (searchQuery: string, params?: any) => void;
  onAnalyzeOpportunity?: (text: string) => void;
  onSaveBrowseItem?: (item: BrowseItem) => void;
  savedIds?: string[];
  savedTitles?: string[];
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

const BROWSE_CATEGORIES = [
  'All',
  'Scholarships',
  'Universities',
  'Courses',
  'Internships',
  'Jobs',
  'Fellowships',
  'Competitions',
  'Career Opportunities',
] as const;

export const ExploreView: React.FC<ExploreViewProps> = ({
  profile,
  onExplore,
  onAnalyzeOpportunity,
  onSaveBrowseItem,
  savedIds = [],
  savedTitles = [],
  showToast,
}) => {
  const hasProfile = Boolean(profile && profile.fieldOfStudy && profile.fieldOfStudy !== 'Unspecified');
  const [selectedCategory, setSelectedCategory] = useState<string>(hasProfile ? '✨ Recommended' : 'All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categoriesToRender = useMemo(() => {
    return hasProfile
      ? ['✨ Recommended', 'All', ...BROWSE_CATEGORIES.slice(1)]
      : ['All', ...BROWSE_CATEGORIES.slice(1)];
  }, [hasProfile]);

  // Compute match score and relevance for each item against the current user profile
  const scoredItems = useMemo(() => {
    return BROWSE_ITEMS.map((item) => {
      const match = calculateOpportunityRelevance(item, profile);
      return { item, match };
    });
  }, [profile]);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return scoredItems
      .filter(({ item, match }) => {
        // 1. In Recommended mode, filter out low relevance items (< 60% match score)
        if (selectedCategory === '✨ Recommended') {
          if (!match.isEligible) return false;
        }

        // 2. Category filter
        if (selectedCategory !== 'All' && selectedCategory !== '✨ Recommended') {
          if (item.category !== selectedCategory) return false;
        }

        // 3. Search query filter
        if (q) {
          const matchesTitle = item.title.toLowerCase().includes(q);
          const matchesOrg = item.organization.toLowerCase().includes(q);
          const matchesDesc = item.description.toLowerCase().includes(q);
          const matchesLoc = item.location.toLowerCase().includes(q);
          const matchesCat = item.category.toLowerCase().includes(q);
          const matchesTags = item.tags && item.tags.some((t) => t.toLowerCase().includes(q));

          return matchesTitle || matchesOrg || matchesDesc || matchesLoc || matchesCat || matchesTags;
        }

        return true;
      })
      .sort((a, b) => {
        // Always sort by match score descending
        return b.match.score - a.match.score;
      });
  }, [scoredItems, selectedCategory, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      showToast('Please enter search keywords or an opportunity to analyze.', 'info');
      return;
    }
    if (onAnalyzeOpportunity) {
      onAnalyzeOpportunity(q);
    } else if (onExplore) {
      onExplore(q);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* 1. Header Banner */}
      <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-slate-900 shadow-md">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-56 h-56 bg-emerald-100/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-56 h-56 bg-indigo-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-left flex-1">
            <div className="inline-flex items-center space-x-2 text-xs font-extrabold uppercase tracking-widest text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full shadow-sm">
              <Compass className="w-4 h-4 text-emerald-600" />
              <span>Explore Opportunities</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-display text-slate-900 leading-tight">
              Browse Global Opportunities
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
              Search and browse verified scholarships, top universities, fellowships, internships, and research programs worldwide.
            </p>
          </div>

          {/* User Country & Field Badges */}
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            {profile?.fieldOfStudy && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-left shadow-xs">
                <div className="text-emerald-700 font-semibold mb-1 flex items-center space-x-1">
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Field of Study</span>
                </div>
                <div className="font-extrabold text-emerald-950 text-sm">
                  {profile.fieldOfStudy}
                </div>
              </div>
            )}

            {profile?.country && profile.country !== 'Unspecified' && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-left shadow-xs">
                <div className="text-slate-500 font-semibold mb-1 flex items-center space-x-1">
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Target Region</span>
                </div>
                <div className="font-bold text-slate-900 text-sm">
                  {profile.country}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Search & Category Filter Section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        {/* Keyword Search Box */}
        <form onSubmit={handleSearchSubmit} className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Search & Browse Keywords
            </label>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center space-x-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear search</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search opportunities by keyword, university, degree, location, or provider..."
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-2xl shadow-md shadow-emerald-500/20 flex items-center justify-center space-x-2 transition-all cursor-pointer shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Analyze Query with AI</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </div>
        </form>

        {/* Category Pills */}
        <div className="space-y-2 pt-2 border-t border-slate-200">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Filter by Category
          </label>
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
            {categoriesToRender.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-white border-emerald-600 font-extrabold shadow-sm'
                    : cat === '✨ Recommended'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 font-extrabold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Catalog Items Section */}
      <div className="space-y-6 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 px-1">
          <div className="flex items-center space-x-2">
            <Filter className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              Showing <strong className="text-slate-900 font-bold">{filteredItems.length}</strong> {selectedCategory === '✨ Recommended' ? 'highly relevant' : ''} opportunities
            </span>
          </div>
          <span>
            Active Filter: <strong className="text-emerald-700 font-bold">{selectedCategory}</strong>
          </span>
        </div>

        {selectedCategory === '✨ Recommended' && (
          <div className="bg-gradient-to-r from-emerald-500/10 via-indigo-500/5 to-transparent border border-emerald-200/80 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-500 text-white rounded-xl shadow-xs">
                <Sparkles className="w-5 h-5 text-amber-200" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold font-display text-slate-900">
                  Recommended for You
                </h2>
                <p className="text-xs text-slate-600">
                  {hasProfile
                    ? `Curated based on ${profile?.fieldOfStudy} • ${profile?.educationLevel || 'Student'} • ${profile?.country || 'Global'}`
                    : 'Personalized based on academic requirements and career profile'}
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center text-xs font-bold text-emerald-800 bg-emerald-100/80 px-3 py-1 rounded-full border border-emerald-300">
              Score Filter: &ge; 60% Match
            </span>
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-4">
            <Search className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              No matching opportunities found
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {selectedCategory === '✨ Recommended'
                ? `No opportunities currently scored &ge; 60% match for your field (${profile?.fieldOfStudy || 'unspecified'}). You can search all catalog items or update your profile.`
                : `No results matching "${searchQuery}". Try broadening your search or switching categories.`}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => onAnalyzeOpportunity && onAnalyzeOpportunity(searchQuery)}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold inline-flex items-center space-x-2 shadow-md transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Analyze &quot;{searchQuery}&quot; with AI Analyzer</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map(({ item, match }) => {
              const isSaved = savedIds?.includes(item.id) || savedTitles?.includes(item.title);

              return (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 hover:border-emerald-500/50 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-indigo-50 text-indigo-900 border border-indigo-200">
                        {item.category}
                      </span>

                      {/* AI Match Score Badge */}
                      <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-black border flex items-center space-x-1 ${match.badgeBg} ${match.badgeColor}`}>
                        <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                        <span>{match.score}% Match • {match.tier}</span>
                      </span>

                      <div className="flex items-center space-x-1 text-[11px] text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>{item.location}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        • Deadline: {item.deadline}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold font-display text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-emerald-800 font-semibold flex items-center space-x-1.5 mt-0.5">
                        <Building className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{item.organization}</span>
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>

                    {/* Match Reason Chips */}
                    {match.reasons && match.reasons.length > 0 && (
                      <div className="flex items-center flex-wrap gap-1.5 pt-1">
                        {match.reasons.slice(0, 3).map((reason, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center space-x-1 px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md border border-slate-200"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{reason}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <GoogleSearchButton
                      title={item.title}
                      organization={item.organization}
                      type={item.type}
                      size="sm"
                    />

                    {onSaveBrowseItem && (
                      <button
                        type="button"
                        onClick={() => onSaveBrowseItem(item)}
                        disabled={isSaved}
                        className={`p-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                          isSaved
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                        }`}
                        title={isSaved ? 'Saved to your list' : 'Save opportunity'}
                      >
                        <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                      </button>
                    )}

                    {onAnalyzeOpportunity && (
                      <button
                        type="button"
                        onClick={() => onAnalyzeOpportunity(item.fullText)}
                        className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold flex items-center space-x-1.5 shadow-xs transition-all cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                        <span>Analyze AI Match</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Mandatory Official Source Disclaimer */}
        <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-slate-700 text-xs flex items-start space-x-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Official Source Disclaimer:</strong> Please verify all deadlines, eligibility requirements, and application instructions through the official source before applying.
          </p>
        </div>
      </div>
    </div>
  );
};
