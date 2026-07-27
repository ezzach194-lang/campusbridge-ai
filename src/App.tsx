import React, { useState, useEffect } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { ToastContainer, ToastMessage } from './components/Toast';
import { LandingPage } from './components/LandingPage';
import { ProfileView } from './components/ProfileView';
import { ExploreView } from './components/ExploreView';
import { AnalyzerView } from './components/AnalyzerView';
import { AnalysisResultsView } from './components/AnalysisResultsView';
import { StudentProfile, SavedOpportunity, AnalysisResult, ApplicationStatus } from './types';
import { BrowseItem } from './data/browseOpportunities';

function isValidUUID(str: string | null | undefined): boolean {
  if (!str || typeof str !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str.trim());
}

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function parseJsonResponse(res: Response): Promise<any> {
  const text = await res.text();
  if (!text || !text.trim()) {
    if (!res.ok) {
      throw new Error(`Server returned HTTP ${res.status}`);
    }
    return {};
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    const cleanText = text.replace(/<[^>]*>?/gm, '').trim().slice(0, 100);
    console.error(`[API Parse Error] Received non-JSON response from ${res.url} (HTTP ${res.status}):`, text);
    if (!res.ok) {
      throw new Error(cleanText ? `Server error (${res.status}): ${cleanText}` : `Server returned HTTP ${res.status}`);
    }
    throw new Error('Server returned an invalid non-JSON response.');
  }
}

export default function App() {
  const [userId, setUserId] = useState<string>(() => {
    const stored = localStorage.getItem('campusbridge_user_id');
    if (stored && isValidUUID(stored.trim())) return stored.trim();
    const newId = generateUUID();
    localStorage.setItem('campusbridge_user_id', newId);
    return newId;
  });

  const [activeTab, setActiveTab] = useState<NavTab>('landing');
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [opportunities, setOpportunities] = useState<SavedOpportunity[]>([]);
  
  const [opportunityText, setOpportunityText] = useState('');
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Toast Helper
  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Switch User Handler
  const handleSwitchUser = (newUserId: string) => {
    const trimmed = newUserId.trim();
    if (!trimmed) return;
    localStorage.setItem('campusbridge_user_id', trimmed);
    setUserId(trimmed);
    setProfile(null);
    setOpportunities([]);
    setLoadingInitial(true);
    showToast(`Switched active user session to: ${trimmed}`, 'info');
  };

  // Fetch initial profile & saved opportunities whenever userId changes
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [profileRes, oppsRes] = await Promise.all([
          fetch('/api/profile', {
            headers: { 'x-user-id': userId },
          }),
          fetch('/api/opportunities', {
            headers: { 'x-user-id': userId },
          }),
        ]);

        if (profileRes.ok) {
          try {
            const profileData = await parseJsonResponse(profileRes);
            if (profileData && !profileData.error) {
              setProfile(profileData);
            }
          } catch (e) {
            console.warn('Failed parsing profile data:', e);
          }
        }

        if (oppsRes.ok) {
          try {
            const oppsData = await parseJsonResponse(oppsRes);
            if (Array.isArray(oppsData)) {
              setOpportunities(oppsData);
            }
          } catch (e) {
            console.warn('Failed parsing opportunities data:', e);
          }
        }
      } catch (err) {
        console.error('Failed to load initial data:', err);
      } finally {
        setLoadingInitial(false);
      }
    };

    loadInitialData();
  }, [userId]);

  // Save Profile Handler
  const handleSaveProfile = async (profileData: Partial<StudentProfile>) => {
    const effectiveProfileId = profileData.id || profile?.id || userId;
    const payload = { ...profileData, id: effectiveProfileId };

    console.log('[App UI] Sending profile update request to /api/profile:', payload);
    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': effectiveProfileId,
      },
      body: JSON.stringify(payload),
    });

    const data = await parseJsonResponse(res);

    if (!res.ok || data.error) {
      const errorMsg = data.error || 'Failed to save profile.';
      console.error('[App UI Error] Save profile failed:', errorMsg);
      throw new Error(errorMsg);
    }

    console.log('[App UI] Profile saved successfully:', data);
    setProfile(data);
    if (data.id && data.id !== userId) {
      setUserId(data.id);
      localStorage.setItem('campusbridge_user_id', data.id);
    }
  };

  // Run AI Analysis
  const handleAnalyzeOpportunity = async () => {
    if (!opportunityText.trim()) return;

    setAnalyzing(true);
    setCurrentAnalysis(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({
          opportunityText,
          profile,
        }),
      });

      const data = await parseJsonResponse(res);

      if (!res.ok || data.error) {
        showToast(data.error || 'Failed to analyze opportunity.', 'error');
        return;
      }

      setCurrentAnalysis(data.result);
      showToast('Opportunity analysis completed successfully!', 'success');
    } catch (err: any) {
      console.error('Analysis error:', err);
      showToast(err?.message || 'An error occurred while analyzing. Please try again.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  // Save Analyzed Opportunity
  const handleSaveOpportunity = async (status: ApplicationStatus) => {
    if (!currentAnalysis) return;

    const payload = {
      title: currentAnalysis.opportunityTitle,
      organization: currentAnalysis.organization,
      type: currentAnalysis.opportunityType,
      location: currentAnalysis.location,
      deadline: currentAnalysis.deadline,
      opportunityText,
      matchScore: currentAnalysis.matchScore,
      matchCategory: currentAnalysis.matchCategory,
      analysisResult: currentAnalysis,
      status,
      dateAnalyzed: new Date().toISOString(),
      userId,
      profileId: userId,
    };

    const res = await fetch('/api/opportunities', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
      },
      body: JSON.stringify(payload),
    });

    const data = await parseJsonResponse(res);
    if (!res.ok || data.error) {
      console.error('[Save Opportunity API Error]', data);
      throw new Error(data.error || 'Failed to save opportunity');
    }

    setOpportunities((prev) => [data, ...prev.filter((o) => o.id !== data.id)]);
  };

  // Save Browse Item directly
  const handleSaveBrowseItem = async (item: BrowseItem) => {
    const payload = {
      title: item.title,
      organization: item.organization,
      type: item.type,
      location: item.location,
      deadline: item.deadline,
      opportunityText: item.fullText,
      matchScore: 88,
      matchCategory: 'Strong Match',
      analysisResult: {
        opportunityTitle: item.title,
        organization: item.organization,
        opportunityType: item.type,
        location: item.location,
        deadline: item.deadline,
        matchScore: 88,
        matchCategory: 'Strong Match',
        eligibilitySummary: {
          educationLevel: { status: 'match', details: 'Matches general academic requirements.' },
          countryEligibility: { status: 'match', details: '✓ Country eligibility appears to match.' },
          fieldOfStudy: { status: 'match', details: 'Field aligns well with catalog program.' },
          requiredExperience: { status: 'not_specified', details: 'Check official portal for portfolio guidelines.' },
          skills: { status: 'match', details: 'Skills align with opportunity keywords.' },
        },
        strongMatches: ['Verified catalog program.', 'Direct alignment with academic field.'],
        possibleGaps: ['Verify application submission portal and exact deadline.'],
        importantRequirements: {
          educationRequirements: 'University / Enrolled student',
          fieldRequirements: item.category,
          skills: item.tags,
          experience: 'Refer to official portal.',
          requiredDocuments: ['CV / Resume', 'Academic Transcripts'],
          deadline: item.deadline,
          locationRestrictions: item.location,
        },
        recommendedNextSteps: [
          'Verify official details on Google search or provider website.',
          'Prepare required documentation.',
          'Submit application before the deadline.',
        ],
        disclaimer: 'Please verify all deadlines, eligibility requirements, and application instructions through the official source before applying.',
      },
      status: 'Saved' as ApplicationStatus,
      dateAnalyzed: new Date().toISOString(),
      userId,
      profileId: userId,
    };

    try {
      const res = await fetch('/api/opportunities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(payload),
      });

      const data = await parseJsonResponse(res);
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to save opportunity');
      }

      setOpportunities((prev) => [data, ...prev.filter((o) => o.id !== data.id)]);
      showToast(`Saved "${item.title}" to your Supabase list!`, 'success');
    } catch (err: any) {
      showToast(`Failed to save: ${err?.message || err}`, 'error');
    }
  };

  // Update Status
  const handleUpdateStatus = async (id: string, status: ApplicationStatus) => {
    const res = await fetch(`/api/opportunities/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
      },
      body: JSON.stringify({ status }),
    });

    const updated = await parseJsonResponse(res);
    if (!res.ok || updated.error) {
      throw new Error(updated.error || 'Failed to update status');
    }

    setOpportunities((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: updated.status } : o))
    );
  };

  // Delete Opportunity
  const handleDeleteOpportunity = async (id: string) => {
    const res = await fetch(`/api/opportunities/${id}`, {
      method: 'DELETE',
      headers: {
        'x-user-id': userId,
      },
    });

    const result = await parseJsonResponse(res);
    if (!res.ok || result.error) {
      throw new Error(result.error || 'Failed to delete opportunity');
    }

    setOpportunities((prev) => prev.filter((o) => o.id !== id));
  };

  // Trigger Sample From Landing Page
  const handleTrySampleFromLanding = (sampleText: string) => {
    setOpportunityText(sampleText);
    setActiveTab('analyzer');
    showToast('Loaded sample opportunity text. Click "Analyze My Match" to evaluate!', 'info');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Toast System */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* Primary Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        savedCount={opportunities.length}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-10">
        {loadingInitial ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4 text-slate-400">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium">Loading CampusBridge AI...</p>
          </div>
        ) : (
          <>
            {activeTab === 'landing' && (
              <LandingPage
                profile={profile}
                onSaveProfile={handleSaveProfile}
                onNavigateToProfile={() => setActiveTab('profile')}
                onStartExploring={() => {
                  setActiveTab('profile');
                }}
                onTrySample={handleTrySampleFromLanding}
                showToast={showToast}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                profile={profile}
                currentUserId={userId}
                onSwitchUser={handleSwitchUser}
                onSaveProfile={async (data) => {
                  await handleSaveProfile(data);
                }}
                onNavigateToExplore={() => setActiveTab('explore')}
                onAnalyzeOpportunity={(text) => {
                  setOpportunityText(text);
                  setCurrentAnalysis(null);
                  setActiveTab('analyzer');
                }}
                savedTitles={opportunities.map((o) => o.title)}
                opportunities={opportunities}
                onUpdateStatus={handleUpdateStatus}
                onDeleteOpportunity={handleDeleteOpportunity}
                showToast={showToast}
              />
            )}

            {activeTab === 'explore' && (
              <ExploreView
                profile={profile}
                onExplore={(query) => {
                  setOpportunityText(query);
                  setCurrentAnalysis(null);
                  setActiveTab('analyzer');
                }}
                onAnalyzeOpportunity={(text) => {
                  setOpportunityText(text);
                  setCurrentAnalysis(null);
                  setActiveTab('analyzer');
                }}
                onSaveBrowseItem={handleSaveBrowseItem}
                savedIds={opportunities.map((o) => o.id)}
                savedTitles={opportunities.map((o) => o.title)}
                showToast={showToast}
              />
            )}

            {activeTab === 'analyzer' && (
              <div className="space-y-8">
                {currentAnalysis ? (
                  <AnalysisResultsView
                    analysis={currentAnalysis}
                    onSaveOpportunity={handleSaveOpportunity}
                    onAnalyzeAnother={() => {
                      setCurrentAnalysis(null);
                      setOpportunityText('');
                    }}
                    showToast={showToast}
                  />
                ) : (
                  <AnalyzerView
                    profile={profile}
                    opportunityText={opportunityText}
                    setOpportunityText={setOpportunityText}
                    onAnalyze={handleAnalyzeOpportunity}
                    analyzing={analyzing}
                    onNavigateToProfile={() => setActiveTab('profile')}
                    onSaveProfile={handleSaveProfile}
                    showToast={showToast}
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
