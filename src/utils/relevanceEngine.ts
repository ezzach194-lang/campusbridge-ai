import { StudentProfile } from '../types';
import { BrowseItem } from '../data/browseOpportunities';

export interface MatchScoreResult {
  score: number; // 0 to 100
  tier: 'Excellent Match' | 'Strong Match' | 'Good Match' | 'Low Match';
  badgeColor: string;
  badgeBg: string;
  reasons: string[];
  isEligible: boolean; // >= 60
}

function normalizeText(str: string): string {
  return (str || '').toLowerCase().trim();
}

/**
 * Domain-based matching logic that pairs student fields of study with opportunities
 */
function checkDomainMatch(userFieldRaw: string, item: BrowseItem): { isMatch: boolean; isDirect: boolean; isDisqualified: boolean; reason?: string } {
  const userField = normalizeText(userFieldRaw);
  if (!userField || userField === 'unspecified') {
    return { isMatch: true, isDirect: false, isDisqualified: false };
  }

  // 1. Check explicit relevantFields on item
  if (item.relevantFields && item.relevantFields.length > 0) {
    if (item.relevantFields.includes('All')) {
      return { isMatch: true, isDirect: true, isDisqualified: false, reason: 'Open to all academic fields' };
    }

    for (const rf of item.relevantFields) {
      const rfLower = normalizeText(rf);
      if (rfLower === userField || userField.includes(rfLower) || rfLower.includes(userField)) {
        return { isMatch: true, isDirect: true, isDisqualified: false, reason: `Matches Field: ${rf}` };
      }
    }
  }

  const fullText = normalizeText(`${item.title} ${item.description} ${item.tags?.join(' ') || ''} ${item.fullText} ${item.eligibilitySnippet}`);

  // Define specialized domain keyword groups
  const domainGroups = [
    {
      name: 'Computer Science & Tech',
      keywords: ['computer', 'software', 'data science', 'ai', 'artificial intelligence', 'coding', 'web dev', 'cybersecurity', 'cloud', 'it', 'algorithm', 'machine learning', 'deepmind', 'open source', 'gsoc', 'cern'],
    },
    {
      name: 'Medicine & Healthcare',
      keywords: ['medicine', 'medical', 'clinical', 'nursing', 'healthcare', 'laboratory', 'diagnostics', 'biotechnology', 'public health', 'pharmacy', 'who', 'hospital', 'patient', 'doctor', 'bio-scientist', 'cdc'],
    },
    {
      name: 'Business & Finance',
      keywords: ['business', 'finance', 'economics', 'marketing', 'accounting', 'management', 'entrepreneurship', 'startup', 'techstars', 'world bank', 'mba', 'commerce', 'investor'],
    },
    {
      name: 'Law & Public Policy',
      keywords: ['law', 'legal', 'public policy', 'human rights', 'governance', 'advocacy', 'harvard law', 'jurist', 'constitutional'],
    },
    {
      name: 'Arts & Design',
      keywords: ['art', 'design', 'graphic', 'fine art', 'media art', 'visual', 'creative grant', 'rca', 'architecture', 'fashion'],
    },
    {
      name: 'Engineering',
      keywords: ['civil engineering', 'mechanical engineering', 'electrical engineering', 'robotics', 'structural', 'cad', 'construction', 'engineering'],
    },
    {
      name: 'Social Sciences & Education',
      keywords: ['social impact', 'education', 'teaching', 'psychology', 'sociology', 'unicef', 'youth leadership', 'climate resilience', 'sustainability'],
    },
  ];

  const userGroup = domainGroups.find((d) => d.keywords.some((kw) => userField.includes(kw)));
  const itemGroup = domainGroups.find((d) => d.keywords.some((kw) => fullText.includes(kw)));

  if (userGroup) {
    const hasUserKwInItem = userGroup.keywords.some((kw) => fullText.includes(kw));
    if (hasUserKwInItem) {
      return { isMatch: true, isDirect: true, isDisqualified: false, reason: `Matches ${userGroup.name}` };
    }

    // Disqualify if item clearly belongs to a DIFFERENT domain and isn't marked for 'All'
    if (itemGroup && itemGroup.name !== userGroup.name && (!item.relevantFields || !item.relevantFields.includes('All'))) {
      return { isMatch: false, isDirect: false, isDisqualified: true, reason: `Unrelated field (${itemGroup.name})` };
    }
  }

  // Fallback word match
  const words = userField.split(/[\s,/-]+/).filter((w) => w.length > 2);
  const matched = words.filter((w) => fullText.includes(w));
  if (matched.length > 0) {
    return { isMatch: true, isDirect: false, isDisqualified: false, reason: `Field match: ${matched.join(', ')}` };
  }

  return { isMatch: false, isDirect: false, isDisqualified: true, reason: 'Field of study mismatch' };
}

export function calculateOpportunityRelevance(
  item: BrowseItem,
  profile: StudentProfile | null
): MatchScoreResult {
  // Baseline if no profile exists
  if (!profile || (!profile.fieldOfStudy && !profile.educationLevel && !profile.skills?.length && !profile.country)) {
    return {
      score: 75,
      tier: 'Strong Match',
      badgeColor: 'text-teal-900',
      badgeBg: 'bg-teal-100 border-teal-300',
      reasons: ['General Recommendation'],
      isEligible: true,
    };
  }

  let totalScore = 0;
  const reasons: string[] = [];

  // 1. Field of Study (Max 50 pts)
  const domainRes = checkDomainMatch(profile.fieldOfStudy || '', item);

  if (domainRes.isDisqualified) {
    return {
      score: 25,
      tier: 'Low Match',
      badgeColor: 'text-slate-600',
      badgeBg: 'bg-slate-100 border-slate-200',
      reasons: [domainRes.reason || 'Unrelated Field of Study'],
      isEligible: false,
    };
  }

  if (domainRes.isDirect) {
    totalScore += 50;
    if (domainRes.reason) reasons.push(domainRes.reason);
  } else if (domainRes.isMatch) {
    totalScore += 35;
    if (domainRes.reason) reasons.push(domainRes.reason);
  } else {
    totalScore += 20;
  }

  const fullText = normalizeText(`${item.title} ${item.description} ${item.tags?.join(' ') || ''} ${item.fullText} ${item.eligibilitySnippet}`);

  // 2. Education Level (Max 15 pts)
  const userEdu = normalizeText(profile.educationLevel || '');
  if (userEdu && userEdu !== 'unspecified') {
    if (
      fullText.includes(userEdu) ||
      (userEdu.includes('undergrad') && (fullText.includes('bachelor') || fullText.includes('undergraduate') || fullText.includes('student'))) ||
      (userEdu.includes('grad') && (fullText.includes('master') || fullText.includes('phd') || fullText.includes('postgraduate') || fullText.includes('graduate'))) ||
      fullText.includes('open to all') ||
      fullText.includes('open to students')
    ) {
      totalScore += 15;
      reasons.push(`Education Level (${profile.educationLevel})`);
    } else {
      totalScore += 5;
    }
  } else {
    totalScore += 10;
  }

  // 3. Skills Overlap (Max 15 pts)
  if (profile.skills && profile.skills.length > 0) {
    const matchedSkills = profile.skills.filter((skill) => {
      const s = normalizeText(skill);
      return s.length > 2 && fullText.includes(s);
    });

    if (matchedSkills.length > 0) {
      const skillBonus = Math.min(15, matchedSkills.length * 5);
      totalScore += skillBonus;
      reasons.push(`Skills: ${matchedSkills.slice(0, 3).join(', ')}`);
    }
  } else {
    totalScore += 8;
  }

  // 4. Interests & Career Goals (Max 10 pts)
  const userInterests = normalizeText(`${profile.interests || ''} ${profile.careerGoals || ''}`);
  if (userInterests) {
    const words = userInterests.split(/[\s,/-]+/).filter((w) => w.length > 3);
    const matchedWords = words.filter((w) => fullText.includes(w));
    if (matchedWords.length > 0) {
      totalScore += 10;
      reasons.push('Career Goals Match');
    } else {
      totalScore += 4;
    }
  } else {
    totalScore += 5;
  }

  // 5. Country / Regional Eligibility (Max 5 pts)
  const userCountry = normalizeText(profile.country || '');
  if (userCountry && userCountry !== 'unspecified') {
    if (
      fullText.includes(userCountry) ||
      fullText.includes('international') ||
      fullText.includes('global') ||
      fullText.includes('worldwide') ||
      fullText.includes('remote')
    ) {
      totalScore += 5;
      reasons.push('Country Eligible');
    }
  } else {
    totalScore += 3;
  }

  // 6. Age Factor (Max 5 pts)
  if (profile.age && typeof profile.age === 'number' && profile.age > 0) {
    const age = profile.age;
    let ageMatches = true;

    const ageUnderMatch = fullText.match(/under\s*(\d{2})/i);
    if (ageUnderMatch && age >= parseInt(ageUnderMatch[1], 10)) {
      ageMatches = false;
    }

    const ageRangeMatch = fullText.match(/age[s]?\s*(\d{2})[–\-to]+\s*(\d{2})/i);
    if (ageRangeMatch) {
      const minAge = parseInt(ageRangeMatch[1], 10);
      const maxAge = parseInt(ageRangeMatch[2], 10);
      if (age < minAge || age > maxAge) {
        ageMatches = false;
      }
    }

    if (ageMatches) {
      totalScore += 5;
      reasons.push(`Age Eligible (${age} yrs)`);
    } else {
      totalScore = Math.max(0, totalScore - 25);
      reasons.push(`Exceeds Age Limit (${age} yrs)`);
    }
  }

  const finalScore = Math.min(100, Math.max(0, Math.round(totalScore)));

  if (finalScore >= 90) {
    return {
      score: finalScore,
      tier: 'Excellent Match',
      badgeColor: 'text-emerald-900',
      badgeBg: 'bg-emerald-100 border-emerald-300',
      reasons,
      isEligible: true,
    };
  }

  if (finalScore >= 75) {
    return {
      score: finalScore,
      tier: 'Strong Match',
      badgeColor: 'text-teal-900',
      badgeBg: 'bg-teal-100 border-teal-300',
      reasons,
      isEligible: true,
    };
  }

  if (finalScore >= 60) {
    return {
      score: finalScore,
      tier: 'Good Match',
      badgeColor: 'text-blue-900',
      badgeBg: 'bg-blue-100 border-blue-300',
      reasons,
      isEligible: true,
    };
  }

  return {
    score: finalScore,
    tier: 'Low Match',
    badgeColor: 'text-slate-600',
    badgeBg: 'bg-slate-100 border-slate-200',
    reasons,
    isEligible: false,
  };
}
