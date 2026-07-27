import React from 'react';
import { Compass, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { StudentProfile } from '../types';

interface LandingPageProps {
  profile: StudentProfile | null;
  onSaveProfile?: (profileData: Partial<StudentProfile>) => Promise<void>;
  onNavigateToProfile?: () => void;
  onStartExploring: () => void;
  onTrySample?: (opportunityText: string) => void;
  showToast?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStartExploring }) => {
  const features = [
    "Discover opportunities made for your goals.",
    "Understand eligibility requirements more clearly.",
    "Find your personalized opportunity match.",
    "Identify gaps before you apply.",
    "Get practical next steps instantly.",
    "Save opportunities and track application progress.",
    "Explore related opportunities with AI.",
  ];

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-12 shadow-xl space-y-8 text-center relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-100/60 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-100/60 rounded-full blur-3xl pointer-events-none" />

        {/* 1. App Icon & Name & Tagline */}
        <div className="space-y-3 relative z-10">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-500/20">
            <Compass className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display text-slate-900 tracking-tight">
            CampusBridge AI
          </h1>
          <p className="text-base sm:text-lg font-bold text-emerald-700">
            Find opportunities that fit your future.
          </p>
        </div>

        {/* 2. Features in Bullet Form (Pastel card like Pixella step 1) */}
        <div className="space-y-3 text-left relative z-10 bg-indigo-50/70 p-6 sm:p-7 rounded-2xl border border-indigo-100/80 shadow-sm">
          <div className="flex items-center space-x-2 text-xs font-bold text-indigo-900 uppercase tracking-wider mb-4">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>How CampusBridge AI Helps You</span>
          </div>
          <ul className="space-y-3">
            {features.map((feature, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-sm sm:text-base text-slate-800 font-medium">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-snug">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Primary CTA Button (Vibrant Pixella green button) */}
        <div className="pt-2 relative z-10">
          <button
            onClick={onStartExploring}
            className="w-full sm:w-auto px-10 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-base sm:text-lg rounded-2xl shadow-xl shadow-emerald-500/25 flex items-center justify-center space-x-3 transition-all transform hover:scale-[1.02] active:scale-[0.98] mx-auto cursor-pointer"
          >
            <Compass className="w-6 h-6 text-white" />
            <span>Start Exploring</span>
            <ArrowRight className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
