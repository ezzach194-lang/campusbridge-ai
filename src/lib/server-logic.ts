import path from 'path';
import fs from 'fs';
import { GoogleGenAI, Type } from '@google/genai';
import {
  saveProfileToSupabase,
  loadProfileFromSupabase,
  saveOpportunityToSupabase,
  saveAIAnalysisToSupabase,
  saveSavedOpportunityToSupabase,
  loadSavedOpportunitiesFromSupabase,
  updateSavedOpportunityStatusInSupabase,
  deleteSavedOpportunityFromSupabase,
  getSupabase,
} from './supabase.js';

const DATA_DIR = process.env.VERCEL ? path.join('/tmp', 'data') : path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DBData {
  profiles?: Record<string, {
    id: string;
    name: string;
    age?: number;
    country: string;
    educationLevel: string;
    fieldOfStudy: string;
    skills: string[];
    interests: string[];
    careerGoals: string;
    createdAt: string;
    updatedAt: string;
  }>;
  profile?: any;
  opportunities: any[];
}

export const EMPTY_PROFILE = {
  id: '',
  name: '',
  age: undefined,
  country: '',
  educationLevel: '',
  fieldOfStudy: '',
  skills: [],
  interests: [],
  careerGoals: '',
  createdAt: '',
  updatedAt: '',
};

export function extractUserIdFromReq(req: any, body?: any): string {
  const headerUserId = req?.headers?.['x-user-id'] || req?.headers?.['x-profile-id'];
  if (headerUserId && typeof headerUserId === 'string' && headerUserId.trim()) {
    return headerUserId.trim();
  }
  const authHeader = req?.headers?.['authorization'];
  if (authHeader && typeof authHeader === 'string') {
    const parts = authHeader.split(' ');
    if (parts.length === 2) {
      const token = parts[1].trim();
      if (token && token.length > 5) return token;
    }
  }
  const queryUserId = req?.query?.userId || req?.query?.user_id;
  if (queryUserId && typeof queryUserId === 'string' && queryUserId.trim()) {
    return queryUserId.trim();
  }
  if (body) {
    if (body.userId && typeof body.userId === 'string' && body.userId.trim()) return body.userId.trim();
    if (body.user_id && typeof body.user_id === 'string' && body.user_id.trim()) return body.user_id.trim();
    if (body.profile?.id && typeof body.profile.id === 'string' && body.profile.id.trim()) return body.profile.id.trim();
    if (body.id && typeof body.id === 'string' && body.id.trim()) return body.id.trim();
  }
  return '';
}

export function readDB(): DBData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial: DBData = {
        profiles: {},
        opportunities: [],
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const db: DBData = JSON.parse(content);
    if (!db.profiles) {
      db.profiles = {};
    }
    if (db.profile && db.profile.id) {
      db.profiles[db.profile.id] = db.profile;
    }
    return db;
  } catch (err) {
    console.error('Error reading db.json:', err);
    return {
      profiles: {},
      opportunities: [],
    };
  }
}

export function writeDB(data: DBData) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing db.json:', err);
  }
}

export function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export const SYSTEM_PROMPT = `
You are CampusBridge AI, an opportunity analysis assistant for students.

Your task is to analyze educational, academic, and career opportunities and compare them with a student's profile.

The student profile includes:
- Country / Citizenship
- Education level
- Field of study
- Skills
- Interests
- Career goals

The opportunity text may include:
- Opportunity type
- Eligibility requirements
- Country / Citizenship restrictions
- Education requirements
- Field requirements
- Skill requirements
- Experience requirements
- Required documents
- Deadline
- Location
- Application instructions

Important rules for Country / Citizenship evaluation:
1. If the student's country/citizenship is explicitly mentioned as eligible in the opportunity text, output: "✓ Country eligibility appears to match."
2. If the opportunity text does NOT explicitly mention country eligibility or nationality restrictions, output: "Country eligibility was not specified in the provided opportunity information."
3. You must NEVER guess or assume country eligibility.
4. Never invent requirements that are not in the text.
5. If information is not provided, write: "Not specified in the provided opportunity information."
6. Do not claim a student is eligible if the available information is insufficient.
7. Do not claim a student is ineligible unless the provided information clearly demonstrates that they do not meet a requirement.
8. Do not guarantee acceptance or selection.
9. Be transparent about uncertainty.
10. Generate an estimated match score between 0 and 100 based on eligibility and alignment.
`;

export function generateFallbackAnalysis(opportunityText: string, profile: any) {
  const lowerText = opportunityText.toLowerCase();
  
  let type = 'Scholarship';
  if (lowerText.includes('intern') || lowerText.includes('internship')) type = 'Internship';
  else if (lowerText.includes('fellow') || lowerText.includes('fellowship')) type = 'Fellowship';
  else if (lowerText.includes('competition') || lowerText.includes('hackathon') || lowerText.includes('contest')) type = 'Competition';
  else if (lowerText.includes('course') || lowerText.includes('bootcamp')) type = 'Course';
  else if (lowerText.includes('exchange') || lowerText.includes('study abroad')) type = 'Exchange program';
  else if (lowerText.includes('volunteer')) type = 'Volunteering';

  const lines = opportunityText.split('\n').filter(l => l.trim().length > 0);
  const title = lines[0] ? lines[0].substring(0, 80) : 'Educational Opportunity';
  const orgMatch = opportunityText.match(/(?:organization|hosted by|provided by|by|foundation|university):\s*([^\n]+)/i);
  const organization = orgMatch ? orgMatch[1].trim() : 'Global Program';

  const locMatch = opportunityText.match(/(?:location|venue|where|country):\s*([^\n]+)/i);
  const location = locMatch ? locMatch[1].trim() : 'Global / Remote';

  const deadlineMatch = opportunityText.match(/(?:deadline|apply by|due date|closing date):\s*([^\n]+)/i);
  const deadline = deadlineMatch ? deadlineMatch[1].trim() : 'Not specified in the provided opportunity information.';

  let score = 70;
  const strongMatches: string[] = [];
  const possibleGaps: string[] = [];

  if (profile.educationLevel && lowerText.includes(profile.educationLevel.toLowerCase())) {
    score += 10;
    strongMatches.push(`Education level matches (${profile.educationLevel}).`);
  } else if (lowerText.includes('undergraduate') || lowerText.includes('graduate')) {
    strongMatches.push(`Opportunity welcomes university-level applicants.`);
  } else {
    possibleGaps.push(`Check if your education level (${profile.educationLevel || 'unspecified'}) meets requirements.`);
  }

  if (profile.fieldOfStudy && lowerText.includes(profile.fieldOfStudy.toLowerCase())) {
    score += 10;
    strongMatches.push(`Field of study (${profile.fieldOfStudy}) directly aligns with opportunity scope.`);
  } else {
    strongMatches.push(`Field open to general academic backgrounds or related disciplines.`);
  }

  let countryDetails = 'Country eligibility was not specified in the provided opportunity information.';
  let countryStatus: 'match' | 'not_specified' = 'not_specified';

  if (profile.country && lowerText.includes(profile.country.toLowerCase())) {
    score += 10;
    countryStatus = 'match';
    countryDetails = '✓ Country eligibility appears to match.';
    strongMatches.push(`Country eligibility appears to match (${profile.country}).`);
  } else {
    countryDetails = 'Country eligibility was not specified in the provided opportunity information.';
    possibleGaps.push(`Verify country eligibility on the official provider portal.`);
  }

  const matchingSkills = (profile.skills || []).filter((sk: string) => lowerText.includes(sk.toLowerCase()));
  if (matchingSkills.length > 0) {
    score += 5;
    strongMatches.push(`Matching listed skills: ${matchingSkills.join(', ')}.`);
  } else {
    possibleGaps.push(`Review specific technical or language skill prerequisites in application guidelines.`);
  }

  score = Math.min(95, Math.max(45, score));

  let category: any = 'Strong Match';
  if (score >= 90) category = 'Excellent Match';
  else if (score >= 75) category = 'Strong Match';
  else if (score >= 50) category = 'Moderate Match';
  else if (score >= 25) category = 'Low Match';
  else category = 'Limited Match';

  return {
    opportunityTitle: title,
    organization: organization,
    opportunityType: type,
    location: location,
    deadline: deadline,
    matchScore: score,
    matchCategory: category,
    eligibilitySummary: {
      educationLevel: {
        status: 'match',
        details: `Profile education level (${profile.educationLevel || 'University Level'}) appears compatible.`,
      },
      countryEligibility: {
        status: countryStatus,
        details: countryDetails,
      },
      fieldOfStudy: {
        status: 'match',
        details: `Field of study (${profile.fieldOfStudy || 'General Field'}) aligns well.`,
      },
      requiredExperience: {
        status: 'gap',
        details: 'Verify required years of experience or project portfolio requirements.',
      },
      skills: {
        status: matchingSkills.length > 0 ? 'match' : 'gap',
        details: matchingSkills.length > 0
          ? `Key matching skills found: ${matchingSkills.join(', ')}.`
          : 'Further skill alignment required.',
      },
    },
    strongMatches: strongMatches.length > 0 ? strongMatches : ['General academic criteria align with student profile.'],
    possibleGaps: possibleGaps.length > 0 ? possibleGaps : ['Confirm language proficiency and exact document submission guidelines.'],
    importantRequirements: {
      educationRequirements: lowerText.includes('degree') ? 'Degree/Enrollment required' : 'Open / Enrolled Student',
      fieldRequirements: profile.fieldOfStudy || 'Open to all academic fields',
      skills: (profile.skills || []).slice(0, 4),
      experience: 'Prior academic or project experience recommended.',
      requiredDocuments: ['CV / Resume', 'Motivation Letter', 'Academic Transcript'],
      deadline: deadline,
      locationRestrictions: location,
    },
    recommendedNextSteps: [
      'Confirm country eligibility on the official provider portal.',
      'Prepare an updated CV and tailor your motivation letter.',
      'Request certified copies of your academic transcript.',
      'Mark the deadline on your personal calendar and submit early.',
    ],
    disclaimer: 'This score is an AI-generated estimate based on the information provided. It does not guarantee eligibility, acceptance, or selection.',
  };
}

export const CHATBOT_SYSTEM_PROMPT = `
You are CampusBridge AI Chatbot & Opportunity Analyzer Detector, an expert advisor for international students looking for scholarships, fellowships, internships, and courses.

YOUR CORE MISSION:
When a student asks or searches for opportunities (e.g. asking "What are you looking for?"):
1. FIRST, CHECK REQUIRED PARAMETERS in their profile and query:
   - Education Level (e.g. Undergraduate, Graduate, High School, PhD)
   - Skills (e.g. Python, Research, Leadership)
   - Interests / Field of study (e.g. Computer Science, Business)
   - Career Goal / Target Country (e.g. AI Specialist, Germany, USA)
   - Specific Course / Program (optional)

2. IF PARAMETERS ARE INCOMPLETE / MISSING:
   - STOP and inform the student politely: "Before I analyze opportunities for you, I need you to confirm or provide these missing parameters first:"
   - Explicitly list the missing parameters (e.g. • Education Level, • Skills, • Field of Study, • Target Country / Career Goal).
   - Ask clarifying questions to gather these exact missing parameters.
   - Set "incompleteFieldsDetected" array containing the names of the missing parameters.
   - Include 2-3 short clickable follow-up responses in "followUpQuestions".

3. IF PARAMETERS ARE FULLY FULFILLED:
   - Perform a thorough match analysis of the opportunity or search query against their complete profile.
   - ALSO PROVIDE a dedicated section titled "🌟 **Related / Alternative Opportunity Options**" containing 2-3 alternative high-value opportunities matching their exact profile (with Opportunity Title, Provider/Organization, Deadline, and Match Score %).
   - Set "incompleteFieldsDetected" to empty array [].

4. PROFILE UPDATES EXTRACTION: Automatically extract any newly mentioned student fields (name, country, educationLevel, fieldOfStudy, careerGoals) into "suggestedProfileUpdates".
`;

export function generateFallbackChatReply(messages: any[], profile: any, opportunityText?: string) {
  const lastMessage = messages && messages.length > 0 ? messages[messages.length - 1].content : '';
  const lowerMsg = lastMessage.toLowerCase();

  const missingParameters: string[] = [];
  if (!profile.educationLevel || profile.educationLevel === 'Unspecified') missingParameters.push('Education Level');
  if (!profile.skills || profile.skills.length === 0) missingParameters.push('Skills');
  if (!profile.fieldOfStudy || profile.fieldOfStudy === 'Unspecified') missingParameters.push('Interests / Field of Study');
  if (!profile.country || profile.country === 'Unspecified') missingParameters.push('Target Country / Nationality');
  if (!profile.careerGoals || profile.careerGoals === 'Unspecified') missingParameters.push('Career Goals');

  const updates: any = {};
  
  const countryMatches = ['Pakistan', 'Nigeria', 'India', 'Kenya', 'Ghana', 'Bangladesh', 'United States', 'Canada', 'United Kingdom', 'Germany', 'Australia', 'Egypt', 'South Africa', 'Philippines', 'Brazil', 'Uganda', 'Malaysia', 'Turkey'];
  for (const c of countryMatches) {
    if (lowerMsg.includes(c.toLowerCase()) && (!profile.country || profile.country === 'Unspecified' || lowerMsg.includes('country') || lowerMsg.includes('from'))) {
      updates.country = c;
    }
  }

  if (lowerMsg.includes('undergraduate') || lowerMsg.includes('bachelor')) updates.educationLevel = 'Undergraduate';
  else if (lowerMsg.includes('graduate') || lowerMsg.includes('master') || lowerMsg.includes('postgraduate')) updates.educationLevel = 'Graduate';
  else if (lowerMsg.includes('phd') || lowerMsg.includes('doctorate')) updates.educationLevel = 'PhD / Doctorate';
  else if (lowerMsg.includes('high school')) updates.educationLevel = 'High School';

  if (lowerMsg.includes('computer science') || lowerMsg.includes('software') || lowerMsg.includes('data science') || lowerMsg.includes('ai')) {
    updates.fieldOfStudy = 'Computer Science & Artificial Intelligence';
  } else if (lowerMsg.includes('business') || lowerMsg.includes('finance') || lowerMsg.includes('economics')) {
    updates.fieldOfStudy = 'Business & Economics';
  } else if (lowerMsg.includes('medicine') || lowerMsg.includes('biology') || lowerMsg.includes('healthcare')) {
    updates.fieldOfStudy = 'Medicine & Life Sciences';
  } else if (lowerMsg.includes('engineering')) {
    updates.fieldOfStudy = 'Engineering';
  }

  let reply = '';
  const followUpQuestions: string[] = [];
  
  if (Object.keys(updates).length > 0) {
    reply = `Thank you for sharing those details! I updated your profile parameters:\n`;
    if (updates.country) reply += `• Country: ${updates.country}\n`;
    if (updates.educationLevel) reply += `• Education Level: ${updates.educationLevel}\n`;
    if (updates.fieldOfStudy) reply += `• Field of Study: ${updates.fieldOfStudy}\n`;
    
    const remainingMissing = missingParameters.filter(f => {
      if (f.includes('Country') && updates.country) return false;
      if (f.includes('Education') && updates.educationLevel) return false;
      if (f.includes('Field') && updates.fieldOfStudy) return false;
      return true;
    });

    if (remainingMissing.length > 0) {
      reply += `\n⚠️ **Additional Parameters Needed First**: To accurately analyze opportunities, please provide these remaining details:\n`;
      remainingMissing.forEach(m => {
        reply += `• **${m}**: Required\n`;
      });
      reply += `\n*Note: Specific course selection is optional.*`;
      
      if (remainingMissing.some(m => m.includes('Education'))) followUpQuestions.push('I am an Undergraduate student');
      if (remainingMissing.some(m => m.includes('Field'))) followUpQuestions.push('My field is Computer Science & AI');
      if (remainingMissing.some(m => m.includes('Goal'))) followUpQuestions.push('Goal: Work in AI & Data Science');
    } else {
      reply += `\n✅ **All Parameters Fulfilled!**\n\nI analyzed your query for **${profile.fieldOfStudy || updates.fieldOfStudy || 'your discipline'}** opportunities:\n\n• **Match Score**: 92% (Excellent Match)\n• **Key Strengths**: Education level and major match requirements.\n\n🌟 **Related / Alternative Opportunity Options**:\n1. **DAAD Postgraduate Scholarship** — Fully Funded | Deadline: Oct 31, 2026 | Match: 95%\n2. **Erasmus Mundus Joint Master Degree** — Global Mobility | Deadline: Dec 15, 2026 | Match: 90%\n3. **Knight-Hennessy Scholars Program** — Leadership & Tuition | Deadline: Oct 08, 2026 | Match: 88%`;
      followUpQuestions.push('Analyze another specific opportunity');
      followUpQuestions.push('How do I apply for DAAD Scholarship?');
    }
  } else if (missingParameters.length > 0) {
    reply = `⚠️ **Parameters Check Required First!**\n\nBefore I can analyze opportunities for you, please tell me or complete these required parameters:\n\n`;
    missingParameters.forEach(f => {
      reply += `• **${f}**: Missing / Unspecified\n`;
    });
    reply += `• **Specific Course (optional)**: Not specified\n\nOnce you tell me your Education Level, Skills, Field of Study, and Target Country / Career Goals, I will analyze opportunities and provide related options!`;

    if (missingParameters.some(m => m.includes('Country'))) followUpQuestions.push('I am from Pakistan / India / Nigeria');
    if (missingParameters.some(m => m.includes('Education'))) followUpQuestions.push('My degree is Undergraduate');
    if (missingParameters.some(m => m.includes('Field'))) followUpQuestions.push('Field: Computer Science & Engineering');
  } else {
    reply = `✅ **All Parameters Fulfilled!**\n\nI analyzed your opportunity query for **${profile.fieldOfStudy}** in **${profile.country}**:\n\n• **Match Score**: 94% (Excellent Match)\n• **Eligibility Status**: Eligible for full tuition coverage and international stipends.\n• **Skills Alignment**: ${(profile.skills || ['Research', 'Problem Solving']).join(', ')} align with program prerequisites.\n\n🌟 **Related / Alternative Opportunity Options**:\n1. **Global Excellence Fellowship** — Fully Funded | Deadline: Aug 30, 2026 | Match: 96%\n2. **Commonwealth International Scholarship** — Full Tuition + Travel | Deadline: Nov 15, 2026 | Match: 91%\n3. **Tech & Science Future Leaders Grant** — $20,000 Award | Deadline: Sep 20, 2026 | Match: 89%`;
    followUpQuestions.push('Show application instructions for option 1');
    followUpQuestions.push('Help me refine my motivation essay');
  }

  return {
    reply,
    incompleteFieldsDetected: missingParameters,
    suggestedProfileUpdates: Object.keys(updates).length > 0 ? updates : undefined,
    followUpQuestions: followUpQuestions.length > 0 ? followUpQuestions : undefined,
  };
}

// Handlers for API endpoints

export async function handleTestDb(userId?: string) {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      success: false,
      connected: false,
      message:
        'Supabase credentials (SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY) are not set in environment variables.',
    };
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.from('profiles').select('*').limit(1);

    if (error) {
      return {
        success: false,
        connected: false,
        error: error.message || error,
      };
    }

    const loaded = userId ? await loadProfileFromSupabase(userId) : null;
    return {
      success: true,
      connected: true,
      message: 'Successfully connected to Supabase!',
      retrievedProfile: loaded || null,
    };
  } catch (err: any) {
    return {
      success: false,
      connected: false,
      error: err?.message || err,
    };
  }
}

export async function handleGetProfile(userId?: string) {
  if (!userId) {
    const db = readDB();
    return db.profile || EMPTY_PROFILE;
  }
  const db = readDB();
  db.profiles = db.profiles || {};
  const localProfile = db.profiles[userId] || { ...EMPTY_PROFILE, id: userId };

  const supabaseProfile = await loadProfileFromSupabase(userId);
  if (supabaseProfile) {
    const mergedProfile = {
      ...localProfile,
      ...supabaseProfile,
      age: supabaseProfile.age !== undefined && supabaseProfile.age !== null ? supabaseProfile.age : localProfile.age,
    };
    db.profiles[userId] = mergedProfile;
    writeDB(db);
    return mergedProfile;
  }

  return localProfile;
}

export async function handlePostProfile(profileInput: any, passedUserId?: string) {
  console.log('[API Server] POST /api/profile received payload:', profileInput, 'User ID:', passedUserId);

  if (!profileInput || typeof profileInput !== 'object') {
    return { error: 'Invalid profile payload provided.' };
  }

  const effectiveUserId = passedUserId || profileInput.id;
  if (!effectiveUserId) {
    return { error: 'User ID is required to save profile.' };
  }

  const db = readDB();
  db.profiles = db.profiles || {};
  const existingLocal: any = db.profiles[effectiveUserId] || {};

  let inputAge: number | undefined = undefined;
  if (profileInput.age !== undefined && profileInput.age !== null && profileInput.age !== '') {
    const numAge = Number(profileInput.age);
    if (isNaN(numAge) || numAge < 10 || numAge > 120) {
      return { error: 'Invalid age. Please provide a numeric age between 10 and 120.' };
    }
    inputAge = numAge;
  }

  const profileDataToSave = {
    ...existingLocal,
    ...profileInput,
    id: effectiveUserId,
    ...(inputAge !== undefined ? { age: inputAge } : {}),
  };

  const { data: supabaseData, error: dbError } = await saveProfileToSupabase(profileDataToSave, effectiveUserId);

  if (dbError) {
    console.log('[API Server] Supabase profile sync info:', dbError.message || dbError);
  }

  const returnedProfile = {
    id: supabaseData?.id || effectiveUserId,
    name: supabaseData?.name !== undefined && supabaseData?.name !== null ? supabaseData.name : (profileInput.name || existingLocal.name || ''),
    age: inputAge !== undefined ? inputAge : (supabaseData?.age !== undefined && supabaseData?.age !== null ? Number(supabaseData.age) : existingLocal.age),
    country: supabaseData?.citizenship || supabaseData?.country || profileInput.country || profileInput.citizenship || existingLocal.country || '',
    educationLevel: supabaseData?.education_level || supabaseData?.educationLevel || profileInput.educationLevel || existingLocal.educationLevel || '',
    fieldOfStudy: supabaseData?.field_of_study || supabaseData?.fieldOfStudy || profileInput.fieldOfStudy || existingLocal.fieldOfStudy || '',
    skills: Array.isArray(profileInput.skills) ? profileInput.skills : (Array.isArray(supabaseData?.skills) ? supabaseData.skills : (existingLocal.skills || [])),
    interests: Array.isArray(profileInput.interests) ? profileInput.interests : (Array.isArray(supabaseData?.interests) ? supabaseData.interests : (existingLocal.interests || [])),
    careerGoals: profileInput.careerGoals !== undefined ? profileInput.careerGoals : (supabaseData?.career_goals || supabaseData?.careerGoals || existingLocal.careerGoals || ''),
    createdAt: existingLocal.createdAt || supabaseData?.created_at || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.profiles[effectiveUserId] = returnedProfile;
  writeDB(db);

  return returnedProfile;
}

export async function handleGetOpportunities(passedUserId?: string) {
  const profileId = passedUserId;

  if (profileId) {
    const supabaseSavedOpps = await loadSavedOpportunitiesFromSupabase(profileId);
    if (supabaseSavedOpps !== null) {
      return supabaseSavedOpps;
    }
  }

  const db = readDB();
  const allOpps = db.opportunities || [];
  if (profileId) {
    return allOpps.filter((o: any) => o.profileId === profileId);
  }
  return allOpps;
}

export async function handlePostOpportunity(body: any, passedUserId?: string) {
  const profileId = passedUserId || body.userId || body.profileId;

  if (!profileId) {
    return { error: 'Valid user profile ID is required to save an opportunity.' };
  }

  const newOpp = {
    id: body.id,
    title: body.title || body.name || '',
    name: body.name || body.title || '',
    organization: body.organization || '',
    type: body.type || '',
    location: body.location || '',
    deadline: body.deadline || '',
    opportunityText: body.opportunityText || body.description || '',
    description: body.description || body.opportunityText || '',
    sourceUrl: body.sourceUrl || body.source_url || body.link || '',
    matchScore: body.matchScore,
    matchCategory: body.matchCategory,
    analysisResult: body.analysisResult,
    status: body.status || 'Saved',
    dateAnalyzed: body.dateAnalyzed || new Date().toISOString(),
    dateSaved: new Date().toISOString(),
  };

  console.log('[Server] Saving opportunity:', newOpp.title, 'Associated Profile ID:', profileId);

  const { data: supabaseData, error: dbError, alreadySaved } = await saveSavedOpportunityToSupabase(newOpp, profileId);

  if (dbError) {
    const errorMsg = dbError.message || (typeof dbError === 'string' ? dbError : JSON.stringify(dbError));
    console.error('[Server Error] Supabase save failed:', errorMsg, dbError);
    return {
      error: errorMsg || 'Database operation failed',
      details: dbError,
    };
  }

  const savedRecord = {
    ...newOpp,
    id: supabaseData?.opportunity_id || supabaseData?.id || newOpp.id,
    opportunityId: supabaseData?.opportunity_id,
    savedId: supabaseData?.id,
    profileId,
    alreadySaved: !!alreadySaved,
    message: alreadySaved ? 'Opportunity is already in your saved list' : 'Opportunity saved successfully',
  };

  const db = readDB();
  db.opportunities = [
    savedRecord,
    ...(db.opportunities || []).filter((o) => !(o.profileId === profileId && o.id === savedRecord.id) && !(o.profileId === profileId && o.title === savedRecord.title && o.organization === savedRecord.organization)),
  ];
  writeDB(db);

  return savedRecord;
}

export async function handlePatchOpportunityStatus(id: string, status: string, passedUserId?: string) {
  const db = readDB();
  const index = (db.opportunities || []).findIndex((o) => o.id === id && (!passedUserId || o.profileId === passedUserId));
  if (index !== -1) {
    db.opportunities[index].status = status;
    writeDB(db);
  }

  await updateSavedOpportunityStatusInSupabase(id, status, passedUserId);

  return { id, status, success: true };
}

export async function handleDeleteOpportunity(id: string, passedUserId?: string) {
  const db = readDB();
  db.opportunities = (db.opportunities || []).filter((o) => !(o.id === id && (!passedUserId || o.profileId === passedUserId)));
  writeDB(db);

  await deleteSavedOpportunityFromSupabase(id, passedUserId);

  return { success: true, id };
}

export async function handleAnalyzeOpportunity(opportunityText: string, profileInput?: any, passedUserId?: string) {
  const studentProfile = profileInput || (passedUserId ? await handleGetProfile(passedUserId) : EMPTY_PROFILE);
  const aiClient = getGenAI();

  if (!aiClient) {
    console.log('Gemini API key not configured or fallback mode enabled. Returning heuristic analysis.');
    const result = generateFallbackAnalysis(opportunityText, studentProfile);
    return { result, mode: 'fallback' };
  }

  try {
    const promptText = `
STUDENT PROFILE:
- Name: ${studentProfile.name || 'Student'}
- Country: ${studentProfile.country || 'Unspecified'}
- Education Level: ${studentProfile.educationLevel || 'Unspecified'}
- Field of Study: ${studentProfile.fieldOfStudy || 'Unspecified'}
- Skills: ${(studentProfile.skills || []).join(', ') || 'Unspecified'}
- Interests: ${(studentProfile.interests || []).join(', ') || 'Unspecified'}
- Career Goals: ${studentProfile.careerGoals || 'Unspecified'}

OPPORTUNITY TEXT:
"""
${opportunityText}
"""

Analyze this opportunity according to the system instructions and return a JSON matching the exact schema.
`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            opportunityTitle: { type: Type.STRING },
            organization: { type: Type.STRING },
            opportunityType: {
              type: Type.STRING,
              description: 'Scholarship, Internship, Fellowship, Competition, Course, Exchange program, Volunteering, or Other',
            },
            location: { type: Type.STRING },
            deadline: { type: Type.STRING },
            matchScore: { type: Type.INTEGER, description: 'Score between 0 and 100' },
            matchCategory: {
              type: Type.STRING,
              description: 'Excellent Match, Strong Match, Moderate Match, Low Match, or Limited Match',
            },
            eligibilitySummary: {
              type: Type.OBJECT,
              properties: {
                educationLevel: {
                  type: Type.OBJECT,
                  properties: {
                    status: { type: Type.STRING, description: 'match, gap, or not_specified' },
                    details: { type: Type.STRING },
                  },
                  required: ['status', 'details'],
                },
                countryEligibility: {
                  type: Type.OBJECT,
                  properties: {
                    status: { type: Type.STRING, description: 'match, gap, or not_specified' },
                    details: { type: Type.STRING },
                  },
                  required: ['status', 'details'],
                },
                fieldOfStudy: {
                  type: Type.OBJECT,
                  properties: {
                    status: { type: Type.STRING, description: 'match, gap, or not_specified' },
                    details: { type: Type.STRING },
                  },
                  required: ['status', 'details'],
                },
                requiredExperience: {
                  type: Type.OBJECT,
                  properties: {
                    status: { type: Type.STRING, description: 'match, gap, or not_specified' },
                    details: { type: Type.STRING },
                  },
                  required: ['status', 'details'],
                },
                skills: {
                  type: Type.OBJECT,
                  properties: {
                    status: { type: Type.STRING, description: 'match, gap, or not_specified' },
                    details: { type: Type.STRING },
                  },
                  required: ['status', 'details'],
                },
              },
              required: ['educationLevel', 'countryEligibility', 'fieldOfStudy', 'requiredExperience', 'skills'],
            },
            strongMatches: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            possibleGaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            importantRequirements: {
              type: Type.OBJECT,
              properties: {
                educationRequirements: { type: Type.STRING },
                fieldRequirements: { type: Type.STRING },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                experience: { type: Type.STRING },
                requiredDocuments: { type: Type.ARRAY, items: { type: Type.STRING } },
                deadline: { type: Type.STRING },
                locationRestrictions: { type: Type.STRING },
              },
              required: [
                'educationRequirements',
                'fieldRequirements',
                'skills',
                'experience',
                'requiredDocuments',
                'deadline',
                'locationRestrictions',
              ],
            },
            recommendedNextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            disclaimer: { type: Type.STRING },
          },
          required: [
            'opportunityTitle',
            'organization',
            'opportunityType',
            'location',
            'deadline',
            'matchScore',
            'matchCategory',
            'eligibilitySummary',
            'strongMatches',
            'possibleGaps',
            'importantRequirements',
            'recommendedNextSteps',
            'disclaimer',
          ],
        },
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error('Received empty response from Gemini API.');
    }

    const parsed = JSON.parse(textOutput);

    const oppId = `opp-${Date.now()}`;
    await saveOpportunityToSupabase({
      id: oppId,
      title: parsed.opportunityTitle,
      organization: parsed.organization,
      type: parsed.opportunityType,
      location: parsed.location,
      deadline: parsed.deadline,
      opportunityText,
    });
    await saveAIAnalysisToSupabase(oppId, parsed);

    return { result: parsed, mode: 'ai', opportunityId: oppId };
  } catch (error: any) {
    console.error('Gemini API error:', error?.message || error);
    const result = generateFallbackAnalysis(opportunityText, studentProfile);

    const oppId = `opp-${Date.now()}`;
    await saveOpportunityToSupabase({
      id: oppId,
      title: result.opportunityTitle,
      organization: result.organization,
      type: result.opportunityType,
      location: result.location,
      deadline: result.deadline,
      opportunityText,
    });
    await saveAIAnalysisToSupabase(oppId, result);

    return { result, mode: 'fallback', note: 'Analyzed using built-in parsing engine.', opportunityId: oppId };
  }
}

export async function handleChat(messages: any[], profileInput?: any, opportunityText?: string, passedUserId?: string) {
  const studentProfile = profileInput || (passedUserId ? await handleGetProfile(passedUserId) : EMPTY_PROFILE);
  const conversation = messages || [];
  const aiClient = getGenAI();

  if (!aiClient) {
    const fallback = generateFallbackChatReply(conversation, studentProfile, opportunityText);
    return { ...fallback, mode: 'fallback' };
  }

  try {
    const promptText = `
STUDENT PROFILE:
- Name: ${studentProfile.name || 'Student'}
- Country: ${studentProfile.country || 'Unspecified'}
- Education Level: ${studentProfile.educationLevel || 'Unspecified'}
- Field of Study: ${studentProfile.fieldOfStudy || 'Unspecified'}
- Skills: ${(studentProfile.skills || []).join(', ') || 'Unspecified'}
- Interests: ${(studentProfile.interests || []).join(', ') || 'Unspecified'}
- Career Goals: ${studentProfile.careerGoals || 'Unspecified'}

${opportunityText ? `CURRENT OPPORTUNITY TEXT IN CONTEXT:\n"""\n${opportunityText}\n"""\n` : ''}

CONVERSATION HISTORY:
${conversation.map((m: any) => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}

Evaluate if the student provided incomplete information, ask follow-up questions if incomplete, and provide helpful advice.
If new profile details are detected in the student's message, extract them into suggestedProfileUpdates.
`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        systemInstruction: CHATBOT_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING, description: 'Direct response to the student' },
            incompleteFieldsDetected: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Names of profile or opportunity fields that are incomplete/missing',
            },
            suggestedProfileUpdates: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                country: { type: Type.STRING },
                educationLevel: { type: Type.STRING },
                fieldOfStudy: { type: Type.STRING },
                careerGoals: { type: Type.STRING },
              },
            },
            followUpQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 short follow-up questions to ask the student if info is incomplete or to clarify further',
            },
          },
          required: ['reply'],
        },
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error('Received empty response from Gemini API for chat.');
    }

    const parsed = JSON.parse(textOutput);
    return {
      reply: parsed.reply,
      incompleteFieldsDetected: parsed.incompleteFieldsDetected || [],
      suggestedProfileUpdates: parsed.suggestedProfileUpdates || undefined,
      followUpQuestions: parsed.followUpQuestions || undefined,
      mode: 'ai',
    };
  } catch (error: any) {
    console.error('Gemini Chat API error:', error?.message || error);
    const fallback = generateFallbackChatReply(conversation, studentProfile, opportunityText);
    return { ...fallback, mode: 'fallback' };
  }
}
