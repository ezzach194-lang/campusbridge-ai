import React from 'react';
import {
  LayoutDashboard,
  BookmarkCheck,
  Sparkles,
  User,
  Calendar,
  Award,
  Clock,
  Send,
  ArrowRight,
  Building2,
  MapPin,
  TrendingUp,
  GraduationCap,
} from 'lucide-react';
import { SavedOpportunity, StudentProfile } from '../types';

interface DashboardViewProps {
  opportunities: SavedOpportunity[];
  profile: StudentProfile | null;
  onNavigateTab: (tab: 'dashboard' | 'analyzer' | 'saved' | 'profile') => void;
  onSelectSavedOpp: (opp: SavedOpportunity) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  opportunities,
  profile,
  onNavigateTab,
  onSelectSavedOpp,
}) => {
  const totalSaved = opportunities.length;
  const applyingCount = opportunities.filter((o) => o.status === 'Applying').length;
  const appliedCount = opportunities.filter((o) => o.status === 'Applied').length;

  const bestMatches = [...opportunities]
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  const recentlySaved = [...opportunities]
    .sort((a, b) => new Date(b.dateSaved).getTime() - new Date(a.dateSaved).getTime())
    .slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-6 sm:p-8 rounded-2xl border border-emerald-500 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 text-xs font-extrabold uppercase tracking-wider text-emerald-900 bg-white/90 border border-white/50 px-2.5 py-1 rounded-md shadow-xs">
            <LayoutDashboard className="w-3.5 h-3.5 text-emerald-600" />
            <span>Student Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
            Welcome back, {profile?.name || 'Student'}!
          </h1>
          <p className="text-sm text-emerald-50 max-w-xl">
            {profile?.country
              ? `Profile set for ${profile.country} (${profile.educationLevel}, ${profile.fieldOfStudy}). Ready to discover new matches.`
              : 'Complete your profile to unlock personalized opportunity analysis.'}
          </p>
        </div>

        {/* Quick Action Trigger */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigateTab('analyzer')}
            className="px-5 py-3 bg-white hover:bg-emerald-50 text-emerald-800 font-extrabold rounded-xl shadow-md flex items-center space-x-2 transition-all text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Analyze Opportunity</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Saved */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-slate-700">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Saved</span>
            <BookmarkCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-display">{totalSaved}</p>
          <p className="text-[11px] text-slate-500 font-medium">Tracked in your account</p>
        </div>

        {/* Best Match */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-slate-700">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Top Match Score</span>
            <Award className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-600 font-display">
            {bestMatches[0] ? `${bestMatches[0].matchScore}%` : 'N/A'}
          </p>
          <p className="text-[11px] text-slate-500 font-medium truncate">
            {bestMatches[0] ? bestMatches[0].title : 'No matches evaluated yet'}
          </p>
        </div>

        {/* Applying Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-slate-700">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">In Progress</span>
            <Clock className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-display">{applyingCount}</p>
          <p className="text-[11px] text-slate-500 font-medium">Currently applying</p>
        </div>

        {/* Applied Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-slate-700">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Submitted</span>
            <Send className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-display">{appliedCount}</p>
          <p className="text-[11px] text-slate-500 font-medium">Applications submitted</p>
        </div>
      </div>

      {/* Quick Actions Shortcuts */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => onNavigateTab('analyzer')}
            className="p-4 rounded-xl bg-emerald-50/60 hover:bg-emerald-100/60 border border-emerald-200 text-left space-y-2 transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between text-emerald-700">
              <Sparkles className="w-5 h-5" />
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="text-sm font-bold text-slate-900">Analyze Opportunity</p>
            <p className="text-xs text-slate-600">Paste listing text & evaluate match score</p>
          </button>

          <button
            onClick={() => onNavigateTab('saved')}
            className="p-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left space-y-2 transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between text-emerald-600">
              <BookmarkCheck className="w-5 h-5" />
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="text-sm font-bold text-slate-900">View Saved Opportunities</p>
            <p className="text-xs text-slate-600">Track deadlines & update status</p>
          </button>

          <button
            onClick={() => onNavigateTab('profile')}
            className="p-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left space-y-2 transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between text-emerald-600">
              <User className="w-5 h-5" />
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="text-sm font-bold text-slate-900">Edit Profile</p>
            <p className="text-xs text-slate-600">Update country, education, skills</p>
          </button>
        </div>
      </div>

      {/* Two Column Layout: Best Matches vs Recently Analyzed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Best Matches */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-emerald-600">
              <Award className="w-5 h-5" />
              <h3 className="text-lg font-bold font-display text-slate-900">Top Rated Matches</h3>
            </div>
            <button
              onClick={() => onNavigateTab('saved')}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-bold cursor-pointer"
            >
              View All
            </button>
          </div>

          {bestMatches.length === 0 ? (
            <div className="text-center py-8 space-y-2 text-slate-500 text-xs font-medium">
              <p>No saved opportunities evaluated yet.</p>
              <button
                onClick={() => onNavigateTab('analyzer')}
                className="text-emerald-600 hover:underline font-bold cursor-pointer"
              >
                Analyze your first listing →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {bestMatches.map((opp) => (
                <div
                  key={opp.id}
                  onClick={() => onSelectSavedOpp(opp)}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 cursor-pointer space-y-2 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-800 uppercase tracking-wider">{opp.type}</span>
                    <span className="px-2 py-0.5 rounded font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-200">
                      {opp.matchScore}% Match
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 truncate">{opp.title}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <span>{opp.organization}</span>
                    <span>Deadline: {opp.deadline || 'N/A'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Analyzed Feed */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-emerald-600">
              <Clock className="w-5 h-5" />
              <h3 className="text-lg font-bold font-display text-slate-900">Recently Analyzed</h3>
            </div>
            <button
              onClick={() => onNavigateTab('saved')}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-bold cursor-pointer"
            >
              View All
            </button>
          </div>

          {recentlySaved.length === 0 ? (
            <div className="text-center py-8 space-y-2 text-slate-500 text-xs font-medium">
              <p>No recent activity recorded.</p>
              <button
                onClick={() => onNavigateTab('analyzer')}
                className="text-emerald-600 hover:underline font-bold cursor-pointer"
              >
                Start an opportunity analysis →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentlySaved.map((opp) => (
                <div
                  key={opp.id}
                  onClick={() => onSelectSavedOpp(opp)}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 cursor-pointer space-y-2 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate max-w-[200px]">{opp.title}</span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      Status: <strong className="text-emerald-700">{opp.status}</strong>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <span>{opp.type}</span>
                    <span>Score: {opp.matchScore}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
