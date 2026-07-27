export type OpportunityType =
  | 'Scholarship'
  | 'Internship'
  | 'Fellowship'
  | 'Competition'
  | 'Course'
  | 'Exchange program'
  | 'Volunteering'
  | 'Other';

export type ApplicationStatus = 'Saved' | 'Applying' | 'Applied';

export type MatchCategory =
  | 'Excellent Match'
  | 'Strong Match'
  | 'Moderate Match'
  | 'Low Match'
  | 'Limited Match';

export type EligibilityStatus = 'match' | 'gap' | 'not_specified';

export interface EligibilityCheck {
  status: EligibilityStatus;
  details: string;
}

export interface EligibilitySummary {
  educationLevel: EligibilityCheck;
  countryEligibility: EligibilityCheck;
  fieldOfStudy: EligibilityCheck;
  requiredExperience: EligibilityCheck;
  skills: EligibilityCheck;
}

export interface ImportantRequirements {
  educationRequirements: string;
  fieldRequirements: string;
  skills: string[];
  experience: string;
  requiredDocuments: string[];
  deadline: string;
  locationRestrictions: string;
}

export interface AnalysisResult {
  opportunityTitle: string;
  organization: string;
  opportunityType: OpportunityType;
  location: string;
  deadline: string;
  matchScore: number;
  matchCategory: MatchCategory;
  eligibilitySummary: EligibilitySummary;
  strongMatches: string[];
  possibleGaps: string[];
  importantRequirements: ImportantRequirements;
  recommendedNextSteps: string[];
  disclaimer: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  age?: number;
  country: string;
  educationLevel: string;
  fieldOfStudy: string;
  skills: string[];
  interests: string[];
  careerGoals: string;
  specificCourse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedOpportunity {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  location: string;
  deadline: string;
  opportunityText: string;
  matchScore: number;
  matchCategory: MatchCategory;
  analysisResult: AnalysisResult;
  status: ApplicationStatus;
  dateAnalyzed: string;
  dateSaved: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  incompleteFieldsDetected?: string[];
  suggestedProfileUpdates?: Partial<StudentProfile>;
  followUpQuestions?: string[];
}

export interface ChatResponse {
  reply: string;
  incompleteFieldsDetected?: string[];
  suggestedProfileUpdates?: Partial<StudentProfile>;
  followUpQuestions?: string[];
  mode?: 'ai' | 'fallback';
}
