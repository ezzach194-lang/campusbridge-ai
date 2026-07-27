import React from 'react';
import { Compass, Heart, ShieldCheck, Globe } from 'lucide-react';
import { NavTab } from './Navbar';

interface FooterProps {
  setActiveTab: (tab: NavTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  return (
    <footer className="bg-slate-100 text-slate-600 border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold">
                <Compass className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-slate-900 font-display">CampusBridge AI</span>
            </div>
            <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
              Find opportunities that fit your future. CampusBridge AI helps students from all countries evaluate scholarships, internships, fellowships, and academic programs against their individual backgrounds.
            </p>
            <div className="flex items-center space-x-4 text-xs text-slate-500 font-medium">
              <span className="flex items-center space-x-1">
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                <span>Global Student Network</span>
              </span>
              <span className="flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Student-First AI Analysis</span>
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 tracking-wider uppercase">Platform</h4>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <button
                  onClick={() => setActiveTab('landing')}
                  className="hover:text-emerald-700 transition-colors"
                >
                  Welcome Page
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="hover:text-emerald-700 transition-colors"
                >
                  Add Profile
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('explore')}
                  className="hover:text-emerald-700 transition-colors"
                >
                  Explore Opportunities
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('analyzer')}
                  className="hover:text-emerald-700 transition-colors text-emerald-700 font-semibold"
                >
                  AI Opportunity Finder
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('saved')}
                  className="hover:text-emerald-700 transition-colors"
                >
                  Saved Opportunities
                </button>
              </li>
            </ul>
          </div>

          {/* Educational Fields Supported */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 tracking-wider uppercase">Supported Fields</h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Scholarships • Internships • Fellowships • Competitions • Exchange Programs • Online Courses • Volunteering
            </p>
            <div className="pt-2 text-xs text-slate-500">
              Supporting students across Asia, Europe, Africa, North & South America, Australia & Worldwide.
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} CampusBridge AI. Built for global students.</p>
          <p className="flex items-center space-x-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>to empower student futures.</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
