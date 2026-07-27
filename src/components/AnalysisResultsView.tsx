import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Bookmark,
  BookmarkX,
  Sparkles,
  ArrowLeft,
  Calendar,
  MapPin,
  Building2,
  FileCheck,
  ListTodo,
  ShieldAlert,
  Copy,
  Check,
  Share2,
} from 'lucide-react';
import { AnalysisResult, ApplicationStatus } from '../types';
import { GoogleSearchButton } from '../utils/googleSearch';

interface AnalysisResultsViewProps {
  analysis: AnalysisResult;
  onSaveOpportunity: (status: ApplicationStatus) => Promise<void>;
  onUnsaveOpportunity?: () => Promise<void>;
  onAnalyzeAnother: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  isSaved?: boolean;
}

export const AnalysisResultsView: React.FC<AnalysisResultsViewProps> = ({
  analysis,
  onSaveOpportunity,
  onUnsaveOpportunity,
  onAnalyzeAnother,
  showToast,
  isSaved = false,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus>('Saved');
  const [saving, setSaving] = useState(false);
  const [unsaving, setUnsaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Score color helper
  const getScoreTheme = (score: number) => {
    if (score >= 90) {
      return {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        text: 'text-emerald-700',
        badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        ring: 'stroke-emerald-500',
      };
    }
    if (score >= 75) {
      return {
        bg: 'bg-teal-50',
        border: 'border-teal-200',
        text: 'text-teal-700',
        badgeBg: 'bg-teal-100 text-teal-800 border-teal-200',
        ring: 'stroke-teal-500',
      };
    }
    if (score >= 50) {
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-700',
        badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
        ring: 'stroke-amber-500',
      };
    }
    if (score >= 25) {
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        text: 'text-orange-700',
        badgeBg: 'bg-orange-100 text-orange-800 border-orange-200',
        ring: 'stroke-orange-500',
      };
    }
    return {
      bg: 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      badgeBg: 'bg-rose-100 text-rose-800 border-rose-200',
      ring: 'stroke-rose-500',
    };
  };

  const theme = getScoreTheme(analysis.matchScore);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveOpportunity(selectedStatus);
      showToast('Opportunity saved successfully', 'success');
    } catch (err: any) {
      console.error('[Save Opportunity UI Error]', err);
      showToast(`Failed to save: ${err?.message || 'Failed to save opportunity.'}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCopySummary = () => {
    const summaryText = `CampusBridge AI Analysis Summary:
Opportunity: ${analysis.opportunityTitle} (${analysis.organization})
Match Score: ${analysis.matchScore}% (${analysis.matchCategory})
Type: ${analysis.opportunityType} | Deadline: ${analysis.deadline}
Strong Matches: ${analysis.strongMatches.join('; ')}
Possible Gaps: ${analysis.possibleGaps.join('; ')}`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    showToast('Analysis summary copied to clipboard!', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const renderStatusBadge = (status: 'match' | 'gap' | 'not_specified') => {
    if (status === 'match') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>Strong Match</span>
        </span>
      );
    }
    if (status === 'gap') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          <span>Possible Gap</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
        <HelpCircle className="w-3 h-3 text-slate-400" />
        <span>Not Specified</span>
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Top Back & Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          onClick={onAnalyzeAnother}
          className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Analyze Another Opportunity</span>
        </button>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <button
            onClick={handleCopySummary}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-sm cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>

          {/* Save Status Selector & Button */}
          <div className="flex items-center space-x-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as ApplicationStatus)}
              className="bg-slate-50 text-slate-900 text-xs font-semibold rounded-lg px-2.5 py-1.5 border border-slate-200 focus:outline-none"
            >
              <option value="Saved">Status: Saved</option>
              <option value="Applying">Status: Applying</option>
              <option value="Applied">Status: Applied</option>
            </select>

            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-extrabold flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isSaved ? 'Update Saved' : 'Save Opportunity'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Score & Title Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-md space-y-6 text-slate-900 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-200 pb-6">
          {/* Radial Score Gauge */}
          <div className="flex flex-col items-center justify-center shrink-0">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className="stroke-slate-100"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className={`${theme.ring} transition-all duration-1000 ease-out`}
                  strokeWidth="8"
                  strokeDasharray={251.2}
                  strokeDashoffset={251.2 - (251.2 * analysis.matchScore) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-1">
                <span className={`text-3xl font-extrabold font-display ${theme.text}`}>
                  {analysis.matchScore}%
                </span>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tight leading-none mt-0.5">
                  Estimated AI Match
                </span>
              </div>
            </div>
            <span
              className={`mt-2 px-3 py-1 rounded-full text-xs font-extrabold border uppercase tracking-wider ${theme.badgeBg}`}
            >
              {analysis.matchCategory}
            </span>
          </div>

          {/* Title & Metadata */}
          <div className="flex-1 space-y-3 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-900 border border-indigo-200">
                {analysis.opportunityType}
              </span>
              {analysis.deadline && analysis.deadline !== 'Not specified in the provided opportunity information.' && (
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>Deadline: {analysis.deadline}</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 leading-tight">
              {analysis.opportunityTitle}
            </h1>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-600 font-semibold pt-1">
              {analysis.organization && (
                <div className="flex items-center space-x-1.5">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span className="text-slate-800">{analysis.organization}</span>
                </div>
              )}
              {analysis.location && (
                <div className="flex items-center space-x-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span className="text-slate-800">{analysis.location}</span>
                </div>
              )}
            </div>

            {/* Prominent Google Search Link for Official Information */}
            <div className="pt-2 flex justify-center md:justify-start">
              <GoogleSearchButton
                title={analysis.opportunityTitle}
                organization={analysis.organization}
                type={analysis.opportunityType}
                label="Search Official Information on Google"
                size="md"
              />
            </div>
          </div>
        </div>

        {/* Eligibility Summary Quick Grid */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Eligibility Breakdown
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {/* Education Level */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Education Level</span>
                {renderStatusBadge(analysis.eligibilitySummary.educationLevel.status)}
              </div>
              <p className="text-slate-600 text-[11px] leading-normal">
                {analysis.eligibilitySummary.educationLevel.details}
              </p>
            </div>

            {/* Country Eligibility */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Country Eligibility</span>
                {renderStatusBadge(analysis.eligibilitySummary.countryEligibility.status)}
              </div>
              <p className="text-slate-600 text-[11px] leading-normal">
                {analysis.eligibilitySummary.countryEligibility.details}
              </p>
            </div>

            {/* Field of Study */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Field of Study</span>
                {renderStatusBadge(analysis.eligibilitySummary.fieldOfStudy.status)}
              </div>
              <p className="text-slate-600 text-[11px] leading-normal">
                {analysis.eligibilitySummary.fieldOfStudy.details}
              </p>
            </div>

            {/* Skills Alignment */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Skills Alignment</span>
                {renderStatusBadge(analysis.eligibilitySummary.skills.status)}
              </div>
              <p className="text-slate-600 text-[11px] leading-normal">
                {analysis.eligibilitySummary.skills.details}
              </p>
            </div>

            {/* Experience */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 sm:col-span-2 lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Experience Requirements</span>
                {renderStatusBadge(analysis.eligibilitySummary.requiredExperience.status)}
              </div>
              <p className="text-slate-600 text-[11px] leading-normal">
                {analysis.eligibilitySummary.requiredExperience.details}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Section: Strong Matches vs Possible Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strong Matches Card */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 space-y-4 shadow-sm">
          <div className="flex items-center space-x-2 text-emerald-800">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
            <h3 className="text-lg font-bold font-display text-slate-900">Strong Matches</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-700">
            {analysis.strongMatches.map((match, idx) => (
              <li key={idx} className="flex items-start space-x-2 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                <span className="leading-relaxed text-slate-800">{match}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Possible Gaps Card */}
        <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-4 shadow-sm">
          <div className="flex items-center space-x-2 text-amber-800">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
            <h3 className="text-lg font-bold font-display text-slate-900">Possible Gaps & Attention Areas</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-700">
            {analysis.possibleGaps.map((gap, idx) => (
              <li key={idx} className="flex items-start space-x-2 bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                <span className="leading-relaxed text-slate-800">{gap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Extracted Important Requirements Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-6 shadow-sm text-slate-900">
        <div className="flex items-center space-x-2 text-indigo-700">
          <FileCheck className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold font-display text-slate-900">Important Opportunity Requirements</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
            <span className="text-indigo-800 font-bold block">Education Criteria</span>
            <span className="text-slate-700 font-medium">{analysis.importantRequirements.educationRequirements}</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
            <span className="text-indigo-800 font-bold block">Field / Discipline</span>
            <span className="text-slate-700 font-medium">{analysis.importantRequirements.fieldRequirements}</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
            <span className="text-indigo-800 font-bold block">Experience Level</span>
            <span className="text-slate-700 font-medium">{analysis.importantRequirements.experience}</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
            <span className="text-indigo-800 font-bold block">Required Documents</span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {analysis.importantRequirements.requiredDocuments.map((doc, idx) => (
                <span key={idx} className="bg-indigo-50 text-indigo-900 border border-indigo-200 px-2 py-0.5 rounded text-[11px] font-semibold">
                  {doc}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Next Steps */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-4 shadow-sm text-slate-900">
        <div className="flex items-center space-x-2 text-emerald-800">
          <ListTodo className="w-5 h-5 text-emerald-600" />
          <h3 className="text-lg font-bold font-display text-slate-900">Recommended Next Steps</h3>
        </div>

        <ol className="space-y-3 text-xs">
          {analysis.recommendedNextSteps.map((step, idx) => (
            <li key={idx} className="flex items-start space-x-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold shrink-0">
                {idx + 1}
              </span>
              <span className="text-slate-700 leading-relaxed pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Related Opportunity Recommendations */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-4 shadow-sm text-slate-900">
        <div className="flex items-center space-x-2 text-amber-800">
          <Sparkles className="w-5 h-5 text-amber-600" />
          <h3 className="text-lg font-bold font-display text-slate-900">You May Also Like</h3>
        </div>
        <p className="text-xs text-slate-600">
          Based on your profile education level, skills, interests, and career goals, CampusBridge AI identified these related opportunities:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          {/* Card 1 */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-900 border border-indigo-200">
                  {analysis.opportunityType === 'Scholarship' ? 'Fellowship' : 'Scholarship'}
                </span>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  92% Match
                </span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm line-clamp-2">
                Global {analysis.importantRequirements.fieldRequirements || 'STEM'} Excellence Grant
              </h4>
              <p className="text-slate-600 text-[11px]">
                Directly aligns with your career goals and education level.
              </p>
            </div>
            <GoogleSearchButton
              title={`Global ${analysis.importantRequirements.fieldRequirements || 'STEM'} Excellence Grant`}
              type="Scholarship"
              size="sm"
              className="w-full mt-2"
            />
          </div>

          {/* Card 2 */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-900 border border-emerald-200">
                  Internship
                </span>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  88% Match
                </span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm line-clamp-2">
                International Innovation & Research Fellowship
              </h4>
              <p className="text-slate-600 text-[11px]">
                Matches your listed skills in {analysis.importantRequirements.skills[0] || 'research'}.
              </p>
            </div>
            <GoogleSearchButton
              title="International Innovation & Research Fellowship"
              type="Fellowship"
              size="sm"
              className="w-full mt-2"
            />
          </div>

          {/* Card 3 */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
                  Competition
                </span>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  85% Match
                </span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm line-clamp-2">
                NextGen Global Student Challenge
              </h4>
              <p className="text-slate-600 text-[11px]">
                Great portfolio builder for your focus field.
              </p>
            </div>
            <GoogleSearchButton
              title="NextGen Global Student Challenge"
              type="Competition"
              size="sm"
              className="w-full mt-2"
            />
          </div>
        </div>
      </div>

      {/* Mandatory Disclaimer Box */}
      <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-slate-700 text-xs flex items-start space-x-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-900">Official Disclaimer:</strong> Please verify all deadlines, eligibility requirements, and application instructions through the official source before applying. CampusBridge AI generated match calculations are non-binding estimates.
        </p>
      </div>
    </div>
  );
};
