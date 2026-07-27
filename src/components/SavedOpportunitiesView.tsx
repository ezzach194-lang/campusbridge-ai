import React, { useState } from 'react';
import {
  BookmarkCheck,
  BookmarkX,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  Calendar,
  Building2,
  MapPin,
  Sparkles,
  ArrowRight,
  Eye,
  CheckCircle2,
  Clock,
  Send,
  X,
} from 'lucide-react';
import { SavedOpportunity, ApplicationStatus } from '../types';
import { AnalysisResultsView } from './AnalysisResultsView';
import { GoogleSearchButton } from '../utils/googleSearch';

interface SavedOpportunitiesViewProps {
  opportunities: SavedOpportunity[];
  onUpdateStatus: (id: string, status: ApplicationStatus) => Promise<void>;
  onDeleteOpportunity: (id: string) => Promise<void>;
  onNavigateToAnalyzer: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const SavedOpportunitiesView: React.FC<SavedOpportunitiesViewProps> = ({
  opportunities,
  onUpdateStatus,
  onDeleteOpportunity,
  onNavigateToAnalyzer,
  showToast,
}) => {
  const [activeFilter, setActiveFilter] = useState<'All' | ApplicationStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOppForView, setSelectedOppForView] = useState<SavedOpportunity | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredOpps = opportunities.filter((opp) => {
    const matchesFilter = activeFilter === 'All' || opp.status === activeFilter;
    const matchesSearch =
      opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opp.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opp.type.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleStatusChange = async (id: string, newStatus: ApplicationStatus) => {
    try {
      await onUpdateStatus(id, newStatus);
      showToast(`Updated status to '${newStatus}'`, 'success');
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteOpportunity(id);
      setDeletingId(null);
      showToast('Opportunity unsaved and removed', 'info');
    } catch (err) {
      showToast('Failed to unsave opportunity', 'error');
    }
  };

  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'Applied':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Send className="w-3 h-3" />
            <span>Applied</span>
          </span>
        );
      case 'Applying':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
            <Clock className="w-3 h-3" />
            <span>Applying</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            <BookmarkCheck className="w-3 h-3 text-emerald-600" />
            <span>Saved</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 text-slate-900 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span>My Tracked Opportunities</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
            Saved Opportunities
          </h1>
          <p className="text-sm text-slate-600 max-w-xl">
            Track deadlines, application progress, and revisit full AI evaluations.
          </p>
        </div>

        <button
          onClick={onNavigateToAnalyzer}
          className="px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl shadow-md shadow-emerald-500/20 flex items-center space-x-2 transition-all shrink-0 text-sm"
        >
          <Sparkles className="w-4 h-4 text-amber-200" />
          <span>Analyze New Opportunity</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        {/* Status Filter Tabs */}
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200 w-full sm:w-auto overflow-x-auto">
          {(['All', 'Saved', 'Applying', 'Applied'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors shrink-0 ${
                activeFilter === filter
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {filter}
              {filter !== 'All' && (
                <span className="ml-1.5 opacity-80">
                  ({opportunities.filter((o) => o.status === filter).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search saved..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Opportunity Grid or Empty State */}
      {filteredOpps.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 max-w-2xl mx-auto shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
            <BookmarkCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold font-display text-slate-900">No opportunities found</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {searchTerm || activeFilter !== 'All'
              ? 'No saved opportunities match your search or filter criteria.'
              : "You haven't saved any opportunities yet. Analyze your first opportunity to start building your opportunity list."}
          </p>
          <div className="pt-2">
            <button
              onClick={onNavigateToAnalyzer}
              className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl text-xs inline-flex items-center space-x-2 shadow-md shadow-emerald-500/20"
            >
              <span>Analyze An Opportunity Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOpps.map((opp) => (
            <div
              key={opp.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-sm hover:border-slate-300 transition-all duration-200"
            >
              <div className="space-y-3">
                {/* Header Row: Score Badge + Type */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-900 border border-indigo-200">
                    {opp.type}
                  </span>
                  <div className="flex items-center space-x-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                    <span className="text-xs font-extrabold text-emerald-700 font-display">
                      {opp.matchScore}% Match
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold font-display text-slate-900 line-clamp-2 leading-snug">
                  {opp.title}
                </h3>

                {/* Meta details */}
                <div className="space-y-1.5 text-xs text-slate-600 font-medium">
                  {opp.organization && (
                    <div className="flex items-center space-x-1.5 truncate">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="truncate">{opp.organization}</span>
                    </div>
                  )}
                  {opp.deadline && (
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">Deadline: {opp.deadline}</span>
                    </div>
                  )}
                  {opp.location && (
                    <div className="flex items-center space-x-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{opp.location}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Status Selector & Actions */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-medium">Application Status:</span>
                  <select
                    value={opp.status}
                    onChange={(e) => handleStatusChange(opp.id, e.target.value as ApplicationStatus)}
                    className="bg-slate-50 text-slate-900 text-xs font-semibold rounded-lg px-2.5 py-1 border border-slate-200 focus:outline-none"
                  >
                    <option value="Saved">Saved</option>
                    <option value="Applying">Applying</option>
                    <option value="Applied">Applied</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setSelectedOppForView(opp)}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Analysis</span>
                    </button>

                    <GoogleSearchButton
                      title={opp.title}
                      organization={opp.organization}
                      type={opp.type}
                      size="sm"
                    />
                  </div>

                  <button
                    onClick={() => setDeletingId(opp.id)}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 hover:text-rose-800 bg-rose-50 border border-rose-200 transition-all cursor-pointer"
                    title="Unsave and remove opportunity"
                  >
                    <BookmarkX className="w-3.5 h-3.5" />
                    <span>Unsave</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedOppForView && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto relative shadow-2xl">
            <button
              onClick={() => setSelectedOppForView(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-xl bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <AnalysisResultsView
              analysis={selectedOppForView.analysisResult}
              onSaveOpportunity={async (status) => {
                await handleStatusChange(selectedOppForView.id, status);
              }}
              onUnsaveOpportunity={async () => {
                await handleDelete(selectedOppForView.id);
                setSelectedOppForView(null);
              }}
              onAnalyzeAnother={() => {
                setSelectedOppForView(null);
                onNavigateToAnalyzer();
              }}
              showToast={showToast}
              isSaved={true}
            />
          </div>
        </div>
      )}

      {/* Delete/Unsave Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 space-y-4 text-center shadow-2xl">
            <BookmarkX className="w-10 h-10 text-rose-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900 font-display">Unsave Opportunity?</h3>
            <p className="text-xs text-slate-600">
              Are you sure you want to remove this opportunity from your saved list?
            </p>
            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors border border-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold inline-flex items-center space-x-1.5 transition-all shadow-md"
              >
                <BookmarkX className="w-3.5 h-3.5" />
                <span>Unsave</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
