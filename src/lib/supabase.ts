import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (supabaseClient) return supabaseClient;

  let url = '';
  let key = '';

  if (typeof process !== 'undefined' && process.env) {
    url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
    key =
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      '';
  }

  if (!url || !key) {
    try {
      const globalEnv = (typeof globalThis !== 'undefined' && (globalThis as any).process?.env) || {};
      url = url || globalEnv.VITE_SUPABASE_URL || globalEnv.SUPABASE_URL || '';
      key =
        key ||
        globalEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
        globalEnv.VITE_SUPABASE_ANON_KEY ||
        globalEnv.SUPABASE_PUBLISHABLE_KEY ||
        globalEnv.SUPABASE_ANON_KEY ||
        '';
    } catch (e) {
      // ignore
    }
  }

  if (!url || !key) {
    return null;
  }

  try {
    supabaseClient = createClient(url, key, {
      auth: {
        persistSession: false,
      },
    });
    return supabaseClient;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}

function isValidUUID(str: any): boolean {
  if (typeof str !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
}

// 1. Save & Load Profile from profiles table
export async function saveProfileToSupabase(profile: any, passedUserId?: string) {
  const supabase = getSupabase();
  if (!supabase) {
    const errorMsg = 'Supabase client is not initialized. SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be configured.';
    console.error('[Supabase DB Error]', errorMsg);
    return { data: null, error: new Error(errorMsg) };
  }

  // Determine user ID (must be a valid UUID)
  let userId = passedUserId || profile?.id;

  if (!isValidUUID(userId)) {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user?.id && isValidUUID(authData.user.id)) {
        userId = authData.user.id;
        console.log('[Supabase DB] Retrieved authenticated user ID from Supabase Auth:', userId);
      }
    } catch (e) {
      console.warn('[Supabase DB] Failed to retrieve user from Supabase Auth:', e);
    }
  }

  console.log('[Supabase DB Debug] User ID validation check:', {
    passedUserId,
    profileId: profile?.id,
    resolvedUserId: userId,
    isValid: isValidUUID(userId)
  });

  if (!isValidUUID(userId)) {
    console.warn('[Supabase DB] Invalid UUID passed for user. Cannot save profile without user ID.');
    return { data: null, error: new Error('Invalid user ID provided for profile.') };
  }

  // Fetch existing profile row in Supabase for THIS user ID only
  let targetRow: any = null;

  try {
    const { data: existingRows } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);

    if (existingRows && existingRows.length > 0) {
      targetRow = existingRows[0];
    }
  } catch (err) {
    console.warn('[Supabase DB] Error checking existing profile row for user:', userId, err);
  }

  // Build exact payload directly from user input, fallback to targetRow if field is undefined
  const payload: any = {
    id: targetRow?.id || userId,
    name: profile.name !== undefined && profile.name !== null 
      ? profile.name 
      : (targetRow?.name || ''),
    citizenship: profile.country !== undefined && profile.country !== null 
      ? profile.country 
      : profile.citizenship !== undefined && profile.citizenship !== null 
      ? profile.citizenship 
      : (targetRow?.citizenship || targetRow?.country || ''),
    education_level: profile.educationLevel !== undefined && profile.educationLevel !== null 
      ? profile.educationLevel 
      : profile.education_level !== undefined && profile.education_level !== null 
      ? profile.education_level 
      : (targetRow?.education_level || targetRow?.educationLevel || ''),
    field_of_study: profile.fieldOfStudy !== undefined && profile.fieldOfStudy !== null 
      ? profile.fieldOfStudy 
      : profile.field_of_study !== undefined && profile.field_of_study !== null 
      ? profile.field_of_study 
      : (targetRow?.field_of_study || targetRow?.fieldOfStudy || ''),
    skills: Array.isArray(profile.skills) 
      ? profile.skills 
      : (Array.isArray(targetRow?.skills) ? targetRow.skills : []),
    interests: Array.isArray(profile.interests) 
      ? profile.interests 
      : (Array.isArray(targetRow?.interests) ? targetRow.interests : []),
    career_goals: profile.careerGoals !== undefined && profile.careerGoals !== null 
      ? profile.careerGoals 
      : profile.career_goals !== undefined && profile.career_goals !== null 
      ? profile.career_goals 
      : (targetRow?.career_goals || targetRow?.careerGoals || ''),
  };

  if (profile.age !== undefined && profile.age !== null && profile.age !== '') {
    payload.age = Number(profile.age);
  } else if (targetRow?.age !== undefined && targetRow?.age !== null) {
    payload.age = targetRow.age;
  }

  console.log('[Supabase DB] Upserting profile record for user ID:', userId, 'payload:', payload);
  try {
    let { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (error && payload.age !== undefined) {
      console.warn('[Supabase DB] Primary profile upsert failed, retrying without age column in case remote schema lacks it:', error.message || error);
      const payloadWithoutAge = { ...payload };
      delete payloadWithoutAge.age;

      const retryResult = await supabase
        .from('profiles')
        .upsert(payloadWithoutAge, { onConflict: 'id' })
        .select()
        .single();

      if (!retryResult.error) {
        data = retryResult.data;
        error = null;
      }
    }

    if (error) {
      console.warn('[Supabase DB] Profile upsert issue:', error.message || error);
      return { data: null, error };
    }
    console.log('[Supabase DB] Profile saved successfully for user:', userId, data);
    return { data, error: null };
  } catch (err: any) {
    console.warn('[Supabase DB] Profile upsert exception:', err?.message || err);
    return { data: null, error: err };
  }
}

export async function loadProfileFromSupabase(passedUserId?: string) {
  const supabase = getSupabase();
  if (!supabase) return null;

  let userId = passedUserId;

  if (!userId || !isValidUUID(userId)) {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user?.id && isValidUUID(authData.user.id)) {
        userId = authData.user.id;
      }
    } catch (e) {
      // ignore
    }
  }

  if (!userId || !isValidUUID(userId)) {
    console.warn('[Supabase DB] Cannot load profile without a valid user ID.');
    return null;
  }

  try {
    console.log('[Supabase DB] Fetching profile for user ID:', userId);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);

    if (error || !data || data.length === 0) {
      if (error) console.warn('[Supabase DB] Error loading profile from Supabase:', error);
      return null;
    }

    const row = data[0];
    console.log('[Supabase DB] Profile row retrieved for user:', passedUserId, row);

    return {
      id: row.id,
      name: row.name || '',
      age: row.age !== undefined && row.age !== null ? Number(row.age) : undefined,
      country: row.citizenship || row.country || '',
      educationLevel: row.education_level || row.educationLevel || '',
      fieldOfStudy: row.field_of_study || row.fieldOfStudy || '',
      skills: Array.isArray(row.skills)
        ? row.skills
        : typeof row.skills === 'string'
        ? JSON.parse(row.skills)
        : [],
      interests: Array.isArray(row.interests)
        ? row.interests
        : typeof row.interests === 'string'
        ? JSON.parse(row.interests)
        : [],
      careerGoals: row.career_goals || row.careerGoals || '',
      createdAt: row.created_at || row.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn('[Supabase DB] Exception loading profile from Supabase:', err);
    return null;
  }
}

// 2. Save Opportunity to opportunities table
export async function saveOpportunityToSupabase(opp: {
  id?: string;
  title?: string;
  name?: string;
  organization?: string;
  type?: string;
  location?: string;
  deadline?: string;
  opportunityText?: string;
  description?: string;
  sourceUrl?: string;
}) {
  const supabase = getSupabase();
  if (!supabase) return { data: null, error: new Error('Supabase client is not configured') };

  const oppName = (opp.name || opp.title || '').trim();
  if (!oppName) {
    return { data: null, error: new Error('Opportunity name is required.') };
  }

  // 1. Search opportunities table for an existing opportunity using the opportunity's name
  console.log('[Supabase DB] Searching opportunities table for name:', oppName);
  const { data: foundOpps, error: searchError } = await supabase
    .from('opportunities')
    .select('id, name, organization, type, description, deadline, location')
    .eq('name', oppName)
    .limit(1);

  if (searchError) {
    console.error('[Supabase DB Error] Search opportunities failed:', searchError);
    return { data: null, error: searchError };
  }

  if (foundOpps && foundOpps.length > 0) {
    console.log('[Supabase DB] Found existing opportunity record:', foundOpps[0]);
    return { data: foundOpps[0], error: null };
  }

  // 2. If it does not exist, insert into opportunities using ONLY exact columns: name, organization, type, description, deadline, location
  const insertPayload: any = {
    name: oppName,
    organization: opp.organization || '',
    type: opp.type || '',
    description: opp.description || opp.opportunityText || '',
    deadline: opp.deadline || '',
    location: opp.location || '',
  };

  if (isValidUUID(opp.id)) {
    insertPayload.id = opp.id;
  }

  console.log('[Supabase DB] Inserting into opportunities table:', insertPayload);
  const { data: insertedData, error: insertError } = await supabase
    .from('opportunities')
    .insert(insertPayload)
    .select('id, name, organization, type, description, deadline, location')
    .single();

  if (insertError) {
    console.error('[Supabase DB Error] Insert into opportunities failed:', insertError);
    return { data: null, error: insertError };
  }

  console.log('[Supabase DB] Successfully inserted opportunity record:', insertedData);
  return { data: insertedData, error: null };
}

// 3. Save AI Analysis Result to ai_analyses table
export async function saveAIAnalysisToSupabase(
  opportunityId: string,
  profileIdOrAnalysis: any,
  analysisInput?: any
) {
  const supabase = getSupabase();
  if (!supabase) return { data: null, error: new Error('Supabase client is not configured') };

  let profileId: string | undefined = undefined;
  let analysis: any = {};

  if (typeof profileIdOrAnalysis === 'string') {
    profileId = profileIdOrAnalysis;
    analysis = analysisInput || {};
  } else {
    analysis = profileIdOrAnalysis || {};
  }

  if (!isValidUUID(opportunityId)) {
    console.warn('[Supabase DB Warning] Cannot save AI analysis: opportunityId is not a valid UUID:', opportunityId);
    return { data: null, error: new Error('Invalid opportunity ID for AI analysis') };
  }

  // Extract array fields as JavaScript string arrays for text[] columns
  const strengthsArray = Array.isArray(analysis?.strongMatches)
    ? analysis.strongMatches.map((s: any) => String(s))
    : Array.isArray(analysis?.strengths)
    ? analysis.strengths.map((s: any) => String(s))
    : [];

  const gapsArray = Array.isArray(analysis?.possibleGaps)
    ? analysis.possibleGaps.map((g: any) => String(g))
    : Array.isArray(analysis?.gaps)
    ? analysis.gaps.map((g: any) => String(g))
    : [];

  const nextStepsArray = Array.isArray(analysis?.recommendedNextSteps)
    ? analysis.recommendedNextSteps.map((n: any) => String(n))
    : Array.isArray(analysis?.next_steps)
    ? analysis.next_steps.map((n: any) => String(n))
    : [];

  // Extract citizenship eligibility summary
  const citizenshipEligibility =
    typeof analysis?.eligibilitySummary?.countryEligibility?.details === 'string'
      ? analysis.eligibilitySummary.countryEligibility.details
      : typeof analysis?.eligibilitySummary?.countryEligibility === 'string'
      ? analysis.eligibilitySummary.countryEligibility
      : typeof analysis?.citizenship_eligibility === 'string'
      ? analysis.citizenship_eligibility
      : 'Evaluated';

  const payload: any = {
    opportunity_id: opportunityId,
    match_score:
      typeof analysis?.matchScore === 'number'
        ? analysis.matchScore
        : parseInt(analysis?.matchScore, 10) || 0,
    strengths: strengthsArray,
    gaps: gapsArray,
    next_steps: nextStepsArray,
    citizenship_eligibility: citizenshipEligibility,
  };

  if (profileId && isValidUUID(profileId)) {
    payload.profile_id = profileId;
  }

  console.log('[Supabase DB] Inserting into ai_analyses table:', payload);
  const { data, error } = await supabase
    .from('ai_analyses')
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error('[Supabase DB Error] Insert into ai_analyses failed:', error.message || error, error);
    return { data: null, error };
  }

  console.log('[Supabase DB] AI analysis inserted successfully:', data);
  return { data, error: null };
}

// 4. Save to saved_opportunities table (Exact Schema Implementation)
export async function saveSavedOpportunityToSupabase(opp: any, profileIdInput?: string) {
  const supabase = getSupabase();
  if (!supabase) {
    return { data: null, error: new Error('Supabase client is not configured') };
  }

  let targetProfileId = profileIdInput;
  if (!isValidUUID(targetProfileId)) {
    console.error('[Supabase DB Error] Valid profile ID is required to save an opportunity.');
    return { data: null, error: new Error('Valid profile ID is required to save an opportunity.') };
  }

  let activeProfile = await loadProfileFromSupabase(targetProfileId);
  if (!activeProfile) {
    console.log('[Supabase DB] Creating initial profile row for user:', targetProfileId);
    const newProfileRes = await saveProfileToSupabase({
      id: targetProfileId,
      name: '',
      country: '',
      educationLevel: '',
      fieldOfStudy: '',
    }, targetProfileId);
    if (newProfileRes.error) {
      console.error('[Supabase DB Error] Profile creation failed:', newProfileRes.error);
      return { data: null, error: newProfileRes.error };
    }
  }

  console.log('[Supabase DB] Step 1 complete. Current Profile ID (UUID):', targetProfileId);

  // STEP 2, 3 & 4: Find or create record in opportunities table & get its UUID
  const oppResult = await saveOpportunityToSupabase({
    id: opp.id,
    name: opp.name || opp.title || '',
    organization: opp.organization || '',
    type: opp.type || '',
    location: opp.location || '',
    deadline: opp.deadline || '',
    description: opp.description || opp.opportunityText || '',
  });

  if (oppResult.error || !oppResult.data?.id) {
    const oppErr = oppResult.error || new Error('Failed to locate or insert opportunity in opportunities table.');
    console.error('[Supabase DB Error] Opportunities step failed:', oppErr);
    return { data: null, error: oppErr };
  }

  const opportunityId = oppResult.data.id;
  console.log('[Supabase DB] Step 2-4 complete. Opportunity UUID:', opportunityId);

  // Save AI analysis if provided
  if (opp.analysisResult) {
    try {
      console.log('[Supabase DB] Inserting AI analysis for opportunity:', opportunityId, 'profile:', targetProfileId);
      const aiRes = await saveAIAnalysisToSupabase(opportunityId, targetProfileId, opp.analysisResult);
      if (aiRes.error) {
        console.error('[Supabase DB Error] AI analysis insert failed:', aiRes.error.message || aiRes.error, aiRes.error);
      }
    } catch (e) {
      console.warn('[Supabase DB Notice] Optional AI analysis insert exception:', e);
    }
  }

  // STEP 5: Check whether profile_id and opportunity_id combination already exists in saved_opportunities
  const { data: existingSaved, error: checkError } = await supabase
    .from('saved_opportunities')
    .select('*')
    .eq('profile_id', targetProfileId)
    .eq('opportunity_id', opportunityId);

  if (checkError) {
    console.error('[Supabase DB Error] Checking saved_opportunities failed:', checkError);
    return { data: null, error: checkError };
  }

  if (existingSaved && existingSaved.length > 0) {
    console.log('[Supabase DB] Opportunity already saved for this profile:', existingSaved[0]);
    return { data: existingSaved[0], error: null, alreadySaved: true };
  }

  // STEP 5 CONTINUED: Insert into saved_opportunities using ONLY exact columns: profile_id, opportunity_id
  const savedPayload: any = {
    profile_id: targetProfileId,
    opportunity_id: opportunityId,
  };

  console.log('[Supabase DB] Step 5: Inserting into saved_opportunities table:', savedPayload);
  const { data: savedData, error: insertSavedError } = await supabase
    .from('saved_opportunities')
    .insert(savedPayload)
    .select('*')
    .single();

  if (insertSavedError) {
    console.error('[Supabase DB Error] Insert into saved_opportunities failed:', insertSavedError);
    return { data: null, error: insertSavedError };
  }

  console.log('[Supabase DB Success] Saved opportunity record created:', savedData);
  return { data: savedData, error: null };
}

// 5. Load Saved Opportunities from Supabase
export async function loadSavedOpportunitiesFromSupabase(passedProfileId?: string) {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    let targetProfileId = passedProfileId;
    if (!targetProfileId || !isValidUUID(targetProfileId)) {
      console.log('[Supabase DB] No valid profile ID passed to load saved opportunities.');
      return [];
    }

    console.log('[Supabase DB] Loading saved opportunities for profile_id:', targetProfileId);
    const { data: savedList, error: savedErr } = await supabase
      .from('saved_opportunities')
      .select('*')
      .eq('profile_id', targetProfileId)
      .order('created_at', { ascending: false });

    if (savedErr || !savedList) {
      if (savedErr) {
        console.warn('[Supabase DB Notice] Loading saved_opportunities:', savedErr.message || savedErr);
      }
      return [];
    }

    if (savedList.length === 0) {
      return [];
    }

    console.log('[Supabase DB] Saved opportunities count for profile:', savedList.length);

    // Fetch details from opportunities table using opportunity_id
    const oppIds = savedList.map((s: any) => s.opportunity_id).filter(Boolean);
    let oppsMap = new Map();
    if (oppIds.length > 0) {
      const { data: oppsData, error: oppsErr } = await supabase
        .from('opportunities')
        .select('*')
        .in('id', oppIds);

      if (oppsErr) {
        console.warn('[Supabase DB Warning] Fetching opportunity details failed:', oppsErr);
      } else if (oppsData) {
        oppsMap = new Map(oppsData.map((o: any) => [o.id, o]));
      }
    }

    // Fetch optional AI analysis results
    let analysesMap = new Map();
    if (oppIds.length > 0) {
      try {
        const { data: analysesData } = await supabase
          .from('ai_analyses')
          .select('*')
          .in('opportunity_id', oppIds);
        if (analysesData) {
          analysesMap = new Map(analysesData.map((a: any) => [a.opportunity_id, a]));
        }
      } catch (e) {
        // optional table
      }
    }

    return savedList.map((saved: any) => {
      const opp = oppsMap.get(saved.opportunity_id) || {};
      const ai = analysesMap.get(saved.opportunity_id);

      const title = opp.name || opp.title || 'Saved Opportunity';
      const desc = opp.description || opp.opportunity_text || '';

      return {
        id: opp.id || saved.opportunity_id || saved.id,
        savedId: saved.id,
        opportunityId: saved.opportunity_id,
        profileId: saved.profile_id,
        title: title,
        organization: opp.organization || 'Verified Provider',
        type: opp.type || 'Scholarship',
        location: opp.location || 'Global',
        deadline: opp.deadline || 'Ongoing',
        opportunityText: desc,
        description: desc,
        sourceUrl: opp.source_url || '',
        matchScore: ai?.match_score || 85,
        matchCategory: 'Strong Match',
        status: saved.status || 'Saved',
        dateAnalyzed: saved.created_at || new Date().toISOString(),
        dateSaved: saved.created_at || new Date().toISOString(),
        analysisResult: ai?.full_result || null,
      };
    });
  } catch (err) {
    console.error('[Supabase DB Error] Exception loading saved opportunities:', err);
    return null;
  }
}

// 6. Update Saved Opportunity Status in Supabase
export async function updateSavedOpportunityStatusInSupabase(id: string, status: string, profileId?: string) {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    console.log(`[Supabase DB] Updating status for opportunity ${id} to ${status}`);
    let query = supabase.from('saved_opportunities').update({ status }).eq('id', id);
    if (profileId && isValidUUID(profileId)) {
      query = query.eq('profile_id', profileId);
    }
    const { data, error } = await query.select();

    if (error) {
      console.warn('[Supabase DB Error] Update status warning:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error('[Supabase DB Error] Exception updating status:', err);
    return null;
  }
}

// 7. Delete Saved Opportunity from Supabase
export async function deleteSavedOpportunityFromSupabase(id: string, profileId?: string) {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    console.log(`[Supabase DB] Deleting opportunity ${id} from saved_opportunities`);
    let query = supabase.from('saved_opportunities').delete();
    if (profileId && isValidUUID(profileId)) {
      query = query.eq('profile_id', profileId).or(`id.eq.${id},opportunity_id.eq.${id}`);
    } else {
      query = query.or(`id.eq.${id},opportunity_id.eq.${id}`);
    }
    const { error } = await query;

    if (error) {
      console.warn('[Supabase DB Error] Delete warning:', error.message);
    }
    return true;
  } catch (err) {
    console.error('[Supabase DB Error] Exception deleting saved opportunity:', err);
    return false;
  }
}
