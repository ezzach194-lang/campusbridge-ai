import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  FileText,
  ArrowRight,
  Lightbulb,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Trophy,
  Target,
  Zap,
  Sliders,
  Save,
  GraduationCap,
  Globe,
  Wrench,
  BookOpen,
  ChevronDown,
  ChevronUp,
  User,
} from 'lucide-react';
import { StudentProfile } from '../types';
import { SAMPLE_OPPORTUNITIES } from '../data/sampleOpportunities';

interface AnalyzerViewProps {
  profile: StudentProfile | null;
  opportunityText: string;
  setOpportunityText: (text: string) => void;
  onAnalyze: () => Promise<void>;
  analyzing: boolean;
  onNavigateToProfile: () => void;
  onSaveProfile?: (profileData: Partial<StudentProfile>) => Promise<void>;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const AnalyzerView: React.FC<AnalyzerViewProps> = ({
  profile,
  opportunityText,
  setOpportunityText,
  onAnalyze,
  analyzing,
  onNavigateToProfile,
  onSaveProfile,
  showToast,
}) => {
  const [analysisStepIndex, setAnalysisStepIndex] = useState(0);

  // Parameters Box Form State
  const [eduLevel, setEduLevel] = useState(profile?.educationLevel && profile.educationLevel !== 'Unspecified' ? profile.educationLevel : '');
  const [ageInput, setAgeInput] = useState(profile?.age ? String(profile.age) : '');
  const [skillsInput, setSkillsInput] = useState(profile?.skills?.join(', ') || '');
  const [fieldInput, setFieldInput] = useState(profile?.fieldOfStudy && profile.fieldOfStudy !== 'Unspecified' ? profile.fieldOfStudy : '');
  const [countryInput, setCountryInput] = useState(profile?.country && profile.country !== 'Unspecified' ? profile.country : '');
  const [goalsInput, setGoalsInput] = useState(profile?.careerGoals && profile.careerGoals !== 'Unspecified' ? profile.careerGoals : '');
  const [courseInput, setCourseInput] = useState(profile?.specificCourse || '');
  const [savingParams, setSavingParams] = useState(false);
  const [showParamsBox, setShowParamsBox] = useState(true);

  // Update local form state when profile prop changes
  useEffect(() => {
    if (profile) {
      setEduLevel(profile.educationLevel && profile.educationLevel !== 'Unspecified' ? profile.educationLevel : '');
      setAgeInput(profile.age ? String(profile.age) : '');
      setSkillsInput(profile.skills && profile.skills.length > 0 ? profile.skills.join(', ') : '');
      setFieldInput(profile.fieldOfStudy && profile.fieldOfStudy !== 'Unspecified' ? profile.fieldOfStudy : '');
      setCountryInput(profile.country && profile.country !== 'Unspecified' ? profile.country : '');
      setGoalsInput(profile.careerGoals && profile.careerGoals !== 'Unspecified' ? profile.careerGoals : '');
      setCourseInput(profile.specificCourse || '');
    } else {
      setEduLevel('');
      setAgeInput('');
      setSkillsInput('');
      setFieldInput('');
      setCountryInput('');
      setGoalsInput('');
      setCourseInput('');
    }
  }, [profile]);

  const steps = [
    'Extracting eligibility requirements...',
    'Evaluating country & education match...',
    'Comparing skills & academic background...',
    'Identifying missing requirements & gaps...',
    'Formulating practical next steps...',
  ];

  const handleSaveParameters = async () => {
    setSavingParams(true);
    try {
      let parsedAge: number | undefined = undefined;
      if (ageInput && ageInput.trim() !== '') {
        const numAge = Number(ageInput);
        if (isNaN(numAge) || numAge < 10 || numAge > 120) {
          showToast('Please enter a valid age between 10 and 120.', 'error');
          setSavingParams(false);
          return;
        }
        parsedAge = numAge;
      }

      const updatedSkills = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
      if (onSaveProfile) {
        await onSaveProfile({
          educationLevel: eduLevel,
          age: parsedAge,
          skills: updatedSkills,
          fieldOfStudy: fieldInput,
          country: countryInput,
          careerGoals: goalsInput,
          specificCourse: courseInput || undefined,
        });
        showToast('All parameters saved & applied to AI Opportunity Analyzer!', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to save parameters. Please try again.', 'error');
    } finally {
      setSavingParams(false);
    }
  };

  const handleQuickFillSample = () => {
    setEduLevel('Undergraduate');
    setAgeInput('21');
    setSkillsInput('Python, Research Methods, Data Analysis, Leadership');
    setFieldInput('Computer Science & Artificial Intelligence');
    setCountryInput('Pakistan / International Student');
    setGoalsInput('Fully Funded Master Scholarship in Europe or North America');
    setCourseInput('M.Sc. Artificial Intelligence & Data Engineering (Optional)');
    showToast('Sample parameters filled! Click "Save & Apply Parameters" to confirm.', 'info');
  };

  const handleAnalyzeClick = async () => {
    if (!opportunityText.trim()) {
      showToast('Please paste an opportunity description before analyzing.', 'error');
      return;
    }

    if (!profile || !profile.country || profile.country === 'Unspecified') {
      showToast('Please fulfill your parameters below before analyzing.', 'info');
      setShowParamsBox(true);
      return;
    }

    setAnalysisStepIndex(0);
    const interval = setInterval(() => {
      setAnalysisStepIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 600);

    try {
      await onAnalyze();
    } finally {
      clearInterval(interval);
    }
  };

  const handleSelectSample = (sampleText: string) => {
    setOpportunityText(sampleText);
    showToast('Loaded sample opportunity text.', 'info');
  };

  // Check if required parameters are fulfilled
  const isParamsFulfilled = Boolean(
    eduLevel &&
    eduLevel !== 'Unspecified' &&
    skillsInput.trim().length > 0 &&
    fieldInput.trim().length > 0 &&
    countryInput.trim().length > 0 &&
    countryInput !== 'Unspecified'
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* 1. Page 4 Header Banner: What are you looking for? */}
      <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-slate-900 shadow-md">
        {/* Glow accent decoration */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-emerald-100/60 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-indigo-100/60 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          {/* Search/Sparkles Icon Badge */}
          <div className="flex items-center space-x-4 shrink-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-400 p-0.5 shadow-md shadow-emerald-500/20">
              <div className="w-full h-full bg-emerald-50 rounded-[14px] flex flex-col items-center justify-center p-2 text-emerald-600">
                <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-600 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Main Question & Supporting Text */}
          <div className="flex-1 space-y-2 text-center md:text-left">
            <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>AI Opportunity Finder</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-display text-slate-900 leading-tight">
              What are you looking for?
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Tell us what you want to achieve. We&apos;ll help you find opportunities that fit. Paste a description or link below to start.
            </p>
          </div>

          {/* Profile Status Pill */}
          <div className="shrink-0">
            {isParamsFulfilled ? (
              <div className="bg-emerald-50 px-3.5 py-2.5 rounded-2xl border border-emerald-200 text-xs flex items-center space-x-2 shadow-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="text-left">
                  <span className="text-emerald-800 font-bold block">Parameters Ready</span>
                  <span className="text-slate-600 block text-[10px]">{fieldInput} ({countryInput})</span>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowParamsBox(true)}
                className="bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center space-x-2 transition-all shadow-sm shrink-0 cursor-pointer"
              >
                <AlertCircle className="w-4 h-4 text-amber-600 animate-pulse" />
                <span>Provide Missing Parameters</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Sample Selector Bar */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-700">
            <Target className="w-4 h-4 text-emerald-600" />
            <span>Click a sample opportunity to explore instantly:</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {SAMPLE_OPPORTUNITIES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleSelectSample(sample.text)}
                className="text-xs px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-500 text-slate-700 hover:text-white border border-slate-200 transition-all font-semibold flex items-center space-x-1.5 shadow-sm cursor-pointer"
              >
                <Zap className="w-3 h-3 text-amber-500" />
                <span>{sample.type}: {sample.title.split(' ')[0]} {sample.title.split(' ')[1]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. PARAMETERS FULFILLMENT BOX */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-slate-900 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold font-display text-slate-900">Student Parameters Box</h3>
                {isParamsFulfilled ? (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Fulfilled
                  </span>
                ) : (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 text-amber-600" />
                    Action Needed
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Provide education level, skills, field, country, and optional course to allow AI to perform exact match analysis.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowParamsBox(!showParamsBox)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title={showParamsBox ? 'Collapse Parameters' : 'Expand Parameters'}
          >
            {showParamsBox ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {showParamsBox && (
          <div className="space-y-6 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* 1. Education Level */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <GraduationCap className="w-4 h-4 text-emerald-600" />
                  <span>1. Education Level *</span>
                </label>
                <select
                  value={eduLevel}
                  onChange={(e) => setEduLevel(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                >
                  <option value="">-- Select Education Level --</option>
                  <option value="High School">High School</option>
                  <option value="Undergraduate">Undergraduate (Bachelor&apos;s)</option>
                  <option value="Graduate / Master's">Graduate / Master&apos;s</option>
                  <option value="PhD / Doctoral">PhD / Doctoral</option>
                  <option value="Postdoctoral">Postdoctoral</option>
                </select>
              </div>

              {/* Age */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span>Age (Years)</span>
                </label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                  placeholder="e.g. 21"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                />
              </div>

              {/* 2. Skills */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <Wrench className="w-4 h-4 text-amber-600" />
                  <span>2. Key Skills *</span>
                </label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="e.g. Python, Research, Leadership"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                />
              </div>

              {/* 3. Field of Study / Interests */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <BookOpen className="w-4 h-4 text-emerald-600" />
                  <span>3. Field of Study / Interests *</span>
                </label>
                <input
                  type="text"
                  value={fieldInput}
                  onChange={(e) => setFieldInput(e.target.value)}
                  placeholder="e.g. Computer Science, Business"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                />
              </div>

              {/* 4. Target Country / Nationality */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <Globe className="w-4 h-4 text-indigo-600" />
                  <span>4. Country / Target Region *</span>
                </label>
                <input
                  type="text"
                  value={countryInput}
                  onChange={(e) => setCountryInput(e.target.value)}
                  placeholder="e.g. Pakistan, India, Germany, USA"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                />
              </div>

              {/* 5. Career Goals */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <Target className="w-4 h-4 text-rose-500" />
                  <span>5. Career Goal *</span>
                </label>
                <input
                  type="text"
                  value={goalsInput}
                  onChange={(e) => setGoalsInput(e.target.value)}
                  placeholder="e.g. AI Specialist, Research Fellowship"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                />
              </div>

              {/* 6. Specific Course (Optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>6. Specific Course (Optional)</span>
                </label>
                <input
                  type="text"
                  value={courseInput}
                  onChange={(e) => setCourseInput(e.target.value)}
                  placeholder="e.g. M.Sc. Data Science & AI"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Parameter Box Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
              <button
                onClick={handleQuickFillSample}
                className="text-xs text-emerald-700 hover:text-emerald-800 font-bold transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>Fill Sample Parameters Instantly</span>
              </button>

              <button
                onClick={handleSaveParameters}
                disabled={savingParams}
                className="w-full sm:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-500/20 flex items-center justify-center space-x-2 transition-all cursor-pointer"
              >
                {savingParams ? (
                  <RefreshCw className="w-4 h-4 text-white animate-spin" />
                ) : (
                  <Save className="w-4 h-4 text-amber-200" />
                )}
                <span>Save & Apply Parameters</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Main Opportunity Textarea Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm text-slate-900">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Paste Opportunity Description</span>
            </label>
            <span className="text-xs text-slate-500 font-mono">
              {opportunityText.length} characters
            </span>
          </div>

          <textarea
            rows={10}
            value={opportunityText}
            onChange={(e) => setOpportunityText(e.target.value)}
            disabled={analyzing}
            placeholder={`Paste opportunity details here...\n\nExample:\nInternational AI Fellowship 2026\nThis fellowship is open to undergraduate and graduate students from eligible countries...\nRequired documents: CV, motivation letter, academic transcript.\nDeadline: August 15, 2026.`}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors font-mono leading-relaxed"
          />
        </div>

        {/* Action & Loading State */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          {opportunityText.trim().length > 0 ? (
            <button
              onClick={() => setOpportunityText('')}
              disabled={analyzing}
              className="text-xs text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              Clear Text
            </button>
          ) : (
            <span className="text-xs text-slate-500">
              Paste opportunity details or click a sample above.
            </span>
          )}

          <button
            onClick={handleAnalyzeClick}
            disabled={analyzing || !opportunityText.trim()}
            className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl shadow-md shadow-emerald-500/20 flex items-center justify-center space-x-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer text-sm"
          >
            {analyzing ? (
              <span className="flex items-center space-x-3">
                <RefreshCw className="w-5 h-5 text-white animate-spin" />
                <span className="text-sm font-bold">{steps[analysisStepIndex]}</span>
              </span>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-amber-200" />
                <span>Analyze My Match</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
