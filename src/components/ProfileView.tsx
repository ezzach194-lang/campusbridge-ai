import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Sparkles,
  Check,
  Globe,
  GraduationCap,
  BookOpen,
  Plus,
  X,
  Search,
  ChevronDown,
  Database,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Compass,
  LayoutDashboard,
  BookmarkCheck,
  Award,
  Clock,
  Send,
  Building2,
  MapPin,
  Edit3,
} from 'lucide-react';
import { StudentProfile, SavedOpportunity, ApplicationStatus } from '../types';
import { WORLD_COUNTRIES, getCountryFlag } from '../data/countries';
import { SavedOpportunitiesView } from './SavedOpportunitiesView';

interface ProfileViewProps {
  profile: StudentProfile | null;
  currentUserId?: string;
  onSwitchUser?: (userId: string) => void;
  onSaveProfile: (profileData: Partial<StudentProfile>) => Promise<void>;
  onNavigateToExplore?: () => void;
  onAnalyzeOpportunity?: (text: string) => void;
  savedTitles?: string[];
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  opportunities?: SavedOpportunity[];
  onUpdateStatus?: (id: string, status: ApplicationStatus) => Promise<void>;
  onDeleteOpportunity?: (id: string) => Promise<void>;
}

const EDUCATION_LEVELS = [
  'High school',
  'Undergraduate',
  'Graduate',
  'College',
  'Vocational education',
  'Professional education',
];

const FIELDS_OF_STUDY = [
  'Computer Science',
  'Software Engineering',
  'Data Science & AI',
  'Medicine & Healthcare',
  'Biological Sciences',
  'Engineering',
  'Business & Finance',
  'Economics',
  'Arts & Design',
  'Social Sciences',
  'Law & Public Policy',
  'Education',
  'Other',
];

const POPULAR_SKILLS = [
  'Python',
  'JavaScript',
  'UI Design',
  'Data Analysis',
  'Machine Learning',
  'Research',
  'Project Management',
  'Communication',
  'Clinical Research',
  'Public Speaking',
  'C++',
  'Financial Modeling',
];

const POPULAR_INTERESTS = [
  'Artificial Intelligence',
  'Technology',
  'Global Leadership',
  'Entrepreneurship',
  'Clean Tech',
  'Robotics',
  'Public Health',
  'Social Impact',
  'Sustainable Infrastructure',
  'Venture Capital',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  currentUserId,
  onSwitchUser,
  onSaveProfile,
  onNavigateToExplore,
  showToast,
  onAnalyzeOpportunity,
  opportunities = [],
  onUpdateStatus = async () => {},
  onDeleteOpportunity = async () => {},
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'edit' | 'saved'>('overview');

  const [name, setName] = useState(profile?.name || '');
  const [age, setAge] = useState<string | number>(profile?.age ?? '');
  const [country, setCountry] = useState(profile?.country || '');
  const [educationLevel, setEducationLevel] = useState(profile?.educationLevel || '');
  const [fieldOfStudy, setFieldOfStudy] = useState(profile?.fieldOfStudy || '');
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [interests, setInterests] = useState<string[]>(profile?.interests || []);
  const [careerGoals, setCareerGoals] = useState(profile?.careerGoals || '');

  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [saving, setSaving] = useState(false);
  const [showDevDiagnostics, setShowDevDiagnostics] = useState(false);

  const [dbTestLoading, setDbTestLoading] = useState(false);
  const [dbTestResult, setDbTestResult] = useState<{
    success: boolean;
    connected: boolean;
    message: string;
    testProfileSent?: any;
  } | null>(null);

  const [countrySearch, setCountrySearch] = useState('');
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const countryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (countryRef.current && !countryRef.current.contains(e.target as Node)) {
        setCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCountries = WORLD_COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.code.toLowerCase().includes(countrySearch.toLowerCase())
  );

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setAge(profile.age ?? '');
      setCountry(profile.country || '');
      setEducationLevel(profile.educationLevel || '');
      setFieldOfStudy(profile.fieldOfStudy || '');
      setSkills(profile.skills || []);
      setInterests(profile.interests || []);
      setCareerGoals(profile.careerGoals || '');
    }
  }, [profile]);

  const handleTestDbConnection = async () => {
    setDbTestLoading(true);
    try {
      const res = await fetch('/api/test-db');
      const data = await res.json();
      setDbTestResult(data);
      if (data.connected && data.success) {
        showToast('Supabase connection verified!', 'success');
      } else {
        showToast(data.message || 'Supabase credentials missing or unreachable.', 'info');
      }
    } catch (err: any) {
      setDbTestResult({
        success: false,
        connected: false,
        message: err?.message || 'Error testing database connection.',
      });
      showToast('Database test failed.', 'error');
    } finally {
      setDbTestLoading(false);
    }
  };

  const handleClearProfile = async () => {
    setName('');
    setAge('');
    setCountry('');
    setEducationLevel('');
    setFieldOfStudy('');
    setSkills([]);
    setInterests([]);
    setCareerGoals('');
    try {
      await onSaveProfile({
        name: '',
        age: undefined,
        country: '',
        educationLevel: '',
        fieldOfStudy: '',
        skills: [],
        interests: [],
        careerGoals: '',
      });
      showToast('All profile information removed successfully!', 'info');
    } catch (err) {
      showToast('Failed to clear profile.', 'error');
    }
  };

  const handleAddSkill = (skillToAdd: string) => {
    const trimmed = skillToAdd.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleAddInterest = (interestToAdd: string) => {
    const trimmed = interestToAdd.trim();
    if (trimmed && !interests.includes(trimmed)) {
      setInterests([...interests, trimmed]);
      setNewInterest('');
    }
  };

  const handleRemoveInterest = (interestToRemove: string) => {
    setInterests(interests.filter((i) => i !== interestToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!country.trim()) {
      showToast('Please enter your country/citizenship.', 'error');
      return;
    }

    let parsedAge: number | undefined = undefined;
    if (age !== '' && age !== null && age !== undefined) {
      const numAge = Number(age);
      if (isNaN(numAge) || numAge < 10 || numAge > 120) {
        showToast('Please enter a valid age between 10 and 120.', 'error');
        return;
      }
      parsedAge = numAge;
    }

    const payload = {
      id: profile?.id,
      name: name.trim(),
      age: parsedAge,
      country: country.trim(),
      educationLevel,
      fieldOfStudy,
      skills,
      interests,
      careerGoals: careerGoals.trim(),
    };

    setSaving(true);
    try {
      await onSaveProfile(payload);
      showToast('Student profile saved successfully!', 'success');
      setActiveTab('overview');
    } catch (err: any) {
      showToast(err?.message || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Metrics
  const totalSaved = opportunities.length;
  const applyingCount = opportunities.filter((o) => o.status === 'Applying').length;
  const appliedCount = opportunities.filter((o) => o.status === 'Applied').length;
  const topMatch = [...opportunities].sort((a, b) => b.matchScore - a.matchScore)[0];

  // Profile completion calculation
  const fieldsFilled = [
    Boolean(country && country !== 'Unspecified'),
    Boolean(educationLevel && educationLevel !== 'Unspecified'),
    Boolean(fieldOfStudy && fieldOfStudy !== 'Unspecified'),
    Boolean(age !== '' && age !== null && age !== undefined),
    skills.length > 0,
    Boolean(careerGoals),
  ].filter(Boolean).length;
  const profileCompletionPercent = Math.round((fieldsFilled / 6) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Sub-navigation Tabs */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-1 overflow-x-auto">
        <div className="flex items-center space-x-1 w-full">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              activeTab === 'saved'
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>Saved ({totalSaved})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('edit')}
            className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              activeTab === 'edit'
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* TAB 1: OVERVIEW & DASHBOARD */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Profile Welcome Banner */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800 font-extrabold text-xl shrink-0 shadow-xs">
                  {getCountryFlag(country) ? (
                    <span className="text-2xl">{getCountryFlag(country)}</span>
                  ) : (
                    <User className="w-7 h-7 text-emerald-700" />
                  )}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-xl font-extrabold text-slate-900 font-display">
                      {name || 'Student Profile'}
                    </h2>
                    {age && (
                      <span className="text-xs font-bold px-2 py-0.5 bg-indigo-50 text-indigo-800 rounded border border-indigo-200">
                        {age} yrs
                      </span>
                    )}
                    {country && (
                      <span className="text-xs font-bold px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded border border-emerald-200">
                        {country}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {educationLevel || 'Education level pending'} • {fieldOfStudy || 'Field of study pending'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-200 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
                {onNavigateToExplore && (
                  <button
                    type="button"
                    onClick={onNavigateToExplore}
                    className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 transition-colors flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Explore</span>
                  </button>
                )}
              </div>
            </div>

            {/* Profile Completeness Bar */}
            <div className="pt-3 border-t border-slate-100 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600">Profile Completion</span>
                <span className="text-emerald-700">{profileCompletionPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${profileCompletionPercent}%` }}
                />
              </div>
              {profileCompletionPercent < 100 && (
                <p className="text-[11px] text-slate-500">
                  Complete missing details in your profile to get higher accuracy AI matches.
                </p>
              )}
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Saved Items
              </span>
              <p className="text-2xl font-extrabold text-slate-900 font-display">{totalSaved}</p>
              <button
                type="button"
                onClick={() => setActiveTab('saved')}
                className="text-[11px] text-emerald-600 font-bold hover:underline"
              >
                View all →
              </button>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Applying
              </span>
              <p className="text-2xl font-extrabold text-indigo-600 font-display">{applyingCount}</p>
              <p className="text-[11px] text-slate-500 font-medium">In progress</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Submitted
              </span>
              <p className="text-2xl font-extrabold text-emerald-600 font-display">{appliedCount}</p>
              <p className="text-[11px] text-slate-500 font-medium">Completed</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Top Match
              </span>
              <p className="text-2xl font-extrabold text-amber-600 font-display">
                {topMatch ? `${topMatch.matchScore}%` : '—'}
              </p>
              <p className="text-[11px] text-slate-500 truncate font-medium">
                {topMatch ? topMatch.title : 'None yet'}
              </p>
            </div>
          </div>

          {/* Recent Saved Opportunities Quick View */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 font-display flex items-center space-x-2">
                <BookmarkCheck className="w-5 h-5 text-emerald-600" />
                <span>Saved Opportunities Summary</span>
              </h3>
              {totalSaved > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('saved')}
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <span>Manage All ({totalSaved})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {totalSaved > 0 ? (
              <div className="divide-y divide-slate-100">
                {opportunities.slice(0, 3).map((opp) => (
                  <div key={opp.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-extrabold text-slate-900 truncate">
                          {opp.title}
                        </span>
                        <span className="px-1.5 py-0.2 text-[10px] font-bold bg-slate-100 text-slate-700 rounded border border-slate-200 shrink-0">
                          {opp.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {opp.organization} • {opp.country}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                          opp.status === 'Applied'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : opp.status === 'Applying'
                            ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {opp.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 space-y-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <BookmarkCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-600 font-medium">No saved opportunities yet.</p>
                {onNavigateToExplore && (
                  <button
                    type="button"
                    onClick={onNavigateToExplore}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs inline-flex items-center space-x-1.5"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Explore Opportunities</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EDIT PROFILE FORM */}
      {activeTab === 'edit' && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs text-slate-900 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-display">Edit Student Profile</h2>
              <p className="text-xs text-slate-500">Update your details for personalized AI opportunity evaluation.</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          {/* Basic Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Student Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amina Khan"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
              />
            </div>

            {/* Age */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Age (Years)
              </label>
              <input
                type="number"
                min="10"
                max="100"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 21"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
              />
            </div>

            {/* Country / Citizenship Searchable Dropdown */}
            <div className="space-y-1.5 relative" ref={countryRef}>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                <span className="flex items-center space-x-1.5">
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Citizenship / Country</span>
                  <span className="text-rose-500">*</span>
                </span>
                {country && (
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                    <span>{getCountryFlag(country)}</span>
                    <span>{country}</span>
                  </span>
                )}
              </label>

              <button
                type="button"
                onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
                className="w-full bg-slate-50 border border-slate-200 hover:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-left text-slate-900 flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center space-x-2 truncate">
                  <span className="text-base">{getCountryFlag(country)}</span>
                  <span className={country ? 'font-semibold text-slate-900' : 'text-slate-400'}>
                    {country || 'Select primary citizenship...'}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              {countryDropdownOpen && (
                <div className="absolute z-50 left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-64 flex flex-col animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-2.5 border-b border-slate-200 bg-slate-50 flex items-center space-x-2">
                    <Search className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder="Search country..."
                      autoFocus
                      className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
                    />
                  </div>

                  <div className="overflow-y-auto divide-y divide-slate-100">
                    {filteredCountries.length > 0 ? (
                      filteredCountries.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setCountry(c.name);
                            setCountrySearch('');
                            setCountryDropdownOpen(false);
                          }}
                          className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-emerald-50 transition-colors cursor-pointer ${
                            country === c.name ? 'bg-emerald-100 text-emerald-900 font-bold' : 'text-slate-700'
                          }`}
                        >
                          <span className="flex items-center space-x-2">
                            <span className="text-base">{c.flag}</span>
                            <span>{c.name}</span>
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="p-3 text-center text-xs text-slate-500">
                        No match found. <br />
                        <button
                          type="button"
                          onClick={() => {
                            if (countrySearch.trim()) {
                              setCountry(countrySearch.trim());
                              setCountrySearch('');
                              setCountryDropdownOpen(false);
                            }
                          }}
                          className="mt-1 text-emerald-600 hover:underline font-bold"
                        >
                          Use &quot;{countrySearch}&quot;
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Education Level */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                <span>Current Education Level</span>
              </label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
              >
                <option value="">Select education level...</option>
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {/* Field of Study */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                <span>Field of Study / Major</span>
              </label>
              <select
                value={fieldOfStudy}
                onChange={(e) => setFieldOfStudy(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
              >
                <option value="">Select major...</option>
                {FIELDS_OF_STUDY.map((field) => (
                  <option key={field} value={field}>
                    {field}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Skills Section */}
          <div className="space-y-2.5 pt-4 border-t border-slate-200">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Skills & Competencies
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill(newSkill);
                  }
                }}
                placeholder="e.g. Python, Communication, Data Analysis"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => handleAddSkill(newSkill)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-colors border border-slate-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-medium"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="hover:text-indigo-900 text-indigo-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {POPULAR_SKILLS.filter((s) => !skills.includes(s)).slice(0, 8).map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => handleAddSkill(sk)}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
                >
                  + {sk}
                </button>
              ))}
            </div>
          </div>

          {/* Interests Section */}
          <div className="space-y-2.5 pt-4 border-t border-slate-200">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Interests & Focus Areas
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInterest(newInterest);
                  }
                }}
                placeholder="e.g. Artificial Intelligence, Clean Energy"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => handleAddInterest(newInterest)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-colors border border-slate-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {interests.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {interests.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium"
                  >
                    <span>{interest}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(interest)}
                      className="hover:text-emerald-900 text-emerald-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {POPULAR_INTERESTS.filter((i) => !interests.includes(i)).slice(0, 6).map((intr) => (
                <button
                  key={intr}
                  type="button"
                  onClick={() => handleAddInterest(intr)}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
                >
                  + {intr}
                </button>
              ))}
            </div>
          </div>

          {/* Career Goals */}
          <div className="space-y-1.5 pt-4 border-t border-slate-200">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Career Goals & Aspirations
            </label>
            <textarea
              rows={2}
              value={careerGoals}
              onChange={(e) => setCareerGoals(e.target.value)}
              placeholder="Describe your primary career objectives..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Bottom Actions Bar */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleClearProfile}
              className="text-xs text-rose-600 hover:text-rose-700 transition-colors flex items-center space-x-1 cursor-pointer font-medium"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Profile</span>
            </button>

            <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center justify-center space-x-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <span className="flex items-center space-x-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </span>
                ) : (
                  <span className="flex items-center space-x-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Profile Changes</span>
                  </span>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 3: SAVED OPPORTUNITIES */}
      {activeTab === 'saved' && (
        <div className="animate-in fade-in duration-200">
          <SavedOpportunitiesView
            opportunities={opportunities}
            onUpdateStatus={onUpdateStatus}
            onDeleteOpportunity={onDeleteOpportunity}
            onNavigateToAnalyzer={() => {
              if (onAnalyzeOpportunity) {
                onAnalyzeOpportunity('');
              }
            }}
            showToast={showToast}
          />
        </div>
      )}
    </div>
  );
};
