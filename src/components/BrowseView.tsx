import React, { useState } from 'react';
import {
  Compass,
  Search,
  Sparkles,
  BookmarkCheck,
  Globe,
  MapPin,
  Calendar,
  Building,
  GraduationCap,
  Briefcase,
  Award,
  BookOpen,
  Filter,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { BROWSE_ITEMS, BrowseItem } from '../data/browseOpportunities';
import { GoogleSearchButton } from '../utils/googleSearch';
import { StudentProfile } from '../types';

interface BrowseViewProps {
  profile: StudentProfile | null;
  onAnalyzeOpportunity: (text: string) => void;
  onSaveOpportunity: (item: BrowseItem) => void;
  savedIds: string[];
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

const CATEGORIES = [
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

export const BrowseView: React.FC<BrowseViewProps> = ({
  profile,
  onAnalyzeOpportunity,
  onSaveOpportunity,
  savedIds,
  showToast,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredItems = BROWSE_ITEMS.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.organization.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.tags.some((t) => t.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* 1. Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 border border-emerald-500 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-left flex-1">
            <div className="inline-flex items-center space-x-2 text-xs font-extrabold uppercase tracking-widest text-emerald-900 bg-white/90 border border-white/50 px-3 py-1 rounded-full shadow-sm">
              <Compass className="w-4 h-4 text-emerald-600" />
              <span>Browse Catalog</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-display text-white">
              Explore Global Opportunities
            </h1>

            <p className="text-xs sm:text-sm text-emerald-50 max-w-2xl leading-relaxed">
              Discover verified scholarships, top universities, research courses, global internships, fellowships, and competitions tailored for your academic future.
            </p>
          </div>

          {/* Quick Citizenship Context Pill */}
          {profile?.country && (
            <div className="shrink-0 bg-white/15 backdrop-blur-md border border-white/30 rounded-2xl p-4 text-xs text-left shadow-sm">
              <div className="text-emerald-100 font-semibold mb-1 flex items-center space-x-1">
                <Globe className="w-3.5 h-3.5 text-emerald-200" />
                <span>Your Profile Citizenship</span>
              </div>
              <div className="font-extrabold text-white text-sm flex items-center space-x-2">
                <span>{profile.country}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Search & Category Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4 shadow-sm">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search opportunities, universities, organizations, topics (e.g. Fulbright, CERN, AI, Germany)..."
            className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-colors"
          />
        </div>

        {/* Categories Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>Showing <strong className="text-slate-900">{filteredItems.length}</strong> opportunities</span>
        <span>Filtered by: <strong className="text-emerald-600">{selectedCategory}</strong></span>
      </div>

      {/* 4. Opportunity Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredItems.map((item) => {
          const isSaved = savedIds.includes(item.id);

          return (
            <div
              key={item.id}
              className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4 transition-all"
            >
              <div className="space-y-3">
                {/* Badge Row */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 text-indigo-900 border border-indigo-200">
                    {item.category}
                  </span>
                  <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{item.location}</span>
                  </div>
                </div>

                {/* Title & Organization */}
                <div>
                  <h3 className="text-base font-bold font-display text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-emerald-700 font-bold flex items-center space-x-1.5 mt-1">
                    <Building className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{item.organization}</span>
                  </p>
                </div>

                {/* Short Description */}
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {item.description}
                </p>

                {/* Eligibility Snippet */}
                <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200/80 text-[11px] text-slate-700 space-y-1">
                  <div className="font-extrabold text-amber-900 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                    <span>Eligibility Brief:</span>
                  </div>
                  <p className="text-slate-800 leading-normal">{item.eligibilitySnippet}</p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Deadline & Actions Row */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center space-x-1 text-amber-700 font-bold">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>Deadline: {item.deadline}</span>
                  </span>
                </div>

                {/* Action Buttons: Google Search, Analyze with AI, Save */}
                <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                  <GoogleSearchButton
                    title={item.title}
                    organization={item.organization}
                    type={item.type}
                    size="sm"
                  />

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onSaveOpportunity(item)}
                      disabled={isSaved}
                      className={`p-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                        isSaved
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      }`}
                      title={isSaved ? 'Saved to your list' : 'Save opportunity'}
                    >
                      <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                    </button>

                    <button
                      onClick={() => onAnalyzeOpportunity(item.fullText)}
                      className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-white" />
                      <span>Analyze AI Match</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mandatory Disclaimer */}
      <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-slate-700 text-xs flex items-start space-x-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-900">Official Source Disclaimer:</strong> Please verify all deadlines, eligibility requirements, and application instructions through the official source before applying. CampusBridge AI recommendations are estimates designed to assist your discovery.
        </p>
      </div>
    </div>
  );
};
