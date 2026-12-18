import { supabase } from './supabase';

function requireSupabase() {
  if (!supabase) throw new Error('Database is not configured yet.');
}

function throwIfError(error) {
  if (error) throw new Error(error.message || 'The request could not be completed.');
}

const toChild = (row) => ({
  id: row.id,
  name: row.name,
  age: row.age,
  avatar: row.avatar,
  createdAt: row.created_at,
});

const toActivity = (row) => ({
  id: row.id,
  childId: row.child_id,
  domain: row.curriculum_domain,
  skill: row.skill,
  subject: row.subject,
  description: row.description,
  completedAt: row.completed_at,
  status: row.status,
  correctCount: row.correct_count,
  questionCount: row.question_count,
  attemptCount: row.attempt_count,
  durationSeconds: row.duration_seconds,
  practiceCount: 1,
});

async function getChild(childId) {
  const { data, error } = await supabase.from('children').select('*').eq('id', childId).maybeSingle();
  throwIfError(error);
  return data ? toChild(data) : null;
}

async function getActivities(childId, from, to) {
  let query = supabase.from('learning_activities').select('*').eq('child_id', childId).order('completed_at', { ascending: false });
  if (from) query = query.gte('completed_at', from);
  if (to) query = query.lt('completed_at', to);
  const { data, error } = await query;
  throwIfError(error);
  return (data || []).map(toActivity);
}

function makeOpportunity(activities, realWorldActivities) {
  if (!activities.length) return null;
  const target = activities.find((item) => item.status === 'needs_more_practice') || activities[0];
  const matched = realWorldActivities.find((item) => item.skill === target.skill);
  const activity = matched || realWorldActivities[0];
  return {
    skill: target.skill,
    activityId: activity?.id || null,
    status: target.status,
    reason: `Your child practiced ${target.skill.toLowerCase()}. Try a short, hands-on activity to explore it together.`,
    note: target.status === 'needs_more_practice' ? 'Offer encouragement and another chance to practice.' : 'Invite your child to explain or demonstrate what they learned.',
    activity: activity || null,
  };
}

async function getHomeActivities() {
  const { data, error } = await supabase.from('real_world_activities').select('*');
  throwIfError(error);
  return (data || []).map((item) => ({ ...item, instructions: item.instructions || [] }));
}

export async function fetchChildren() {
  requireSupabase();
  const { data, error } = await supabase.from('children').select('*').order('created_at');
  throwIfError(error);
  return (data || []).map(toChild);
}

export async function createChild({ name, age }) {
  requireSupabase();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  throwIfError(userError);
  if (!userData.user) throw new Error('Please sign in again.');
  const { data, error } = await supabase.from('children').insert({
    parent_id: userData.user.id,
    name: name.trim(),
    age: Number(age),
    avatar: 'default',
  }).select('*').single();
  throwIfError(error);
  const { error: progressError } = await supabase.from('course_progress').upsert({ child_id: data.id }, { onConflict: 'child_id' });
  throwIfError(progressError);
  return toChild(data);
}

export async function fetchChild(childId) {
  requireSupabase();
  return getChild(childId);
}

export async function recordLearningActivity(childId, activityData) {
  requireSupabase();
  const payload = {
    child_id: childId,
    curriculum_domain: activityData.domain || activityData.subject || 'Learning',
    subject: activityData.subject || 'General Learning',
    skill: activityData.skill,
    description: activityData.description || '',
    status: activityData.status || 'practiced',
    correct_count: Math.max(0, Number(activityData.correctCount) || 0),
    question_count: Math.max(0, Number(activityData.questionCount) || 0),
    attempt_count: Math.max(1, Number(activityData.attemptCount) || 1),
    duration_seconds: Math.max(0, Number(activityData.durationSeconds) || 0),
  };
  const { data, error } = await supabase.from('learning_activities').insert(payload).select('*').single();
  throwIfError(error);
  return { success: true, activity: toActivity(data) };
}

export async function fetchDailySummary(childId = '', dateStr) {
  requireSupabase();
  const child = await getChild(childId);
  if (!child) throw new Error('Learner not found.');
  const today = new Date().toISOString().slice(0, 10);
  let date = dateStr || today;
  if (!dateStr) {
    const todayRows = await getActivities(childId, `${today}T00:00:00.000Z`, `${addDays(today, 1)}T00:00:00.000Z`);
    if (!todayRows.length) {
      const latest = await getActivities(childId);
      date = latest[0]?.completedAt?.slice(0, 10) || today;
    }
  }
  const activities = await getActivities(childId, `${date}T00:00:00.000Z`, `${addDays(date, 1)}T00:00:00.000Z`);
  const realWorldActivities = await getHomeActivities();
  return {
    child,
    date,
    activities,
    practiceOpportunity: makeOpportunity(activities, realWorldActivities),
  };
}

export async function fetchPracticeOpportunity(childId = '', dateStr) {
  const summary = await fetchDailySummary(childId, dateStr);
  return { childId, date: summary.date, practiceOpportunity: summary.practiceOpportunity };
}

export async function fetchActivityDetails(activityId) {
  requireSupabase();
  const { data, error } = await supabase.from('real_world_activities').select('*').eq('id', activityId).single();
  throwIfError(error);
  return { ...data, instructions: data.instructions || [] };
}

export async function saveObservation(childId, { activityId, observation, note }) {
  requireSupabase();
  const { data, error } = await supabase.from('parent_observations').insert({
    child_id: childId,
    activity_id: activityId || null,
    observation,
    note: (note || '').trim(),
  }).select('*').single();
  throwIfError(error);
  return { message: 'Note saved.', observation: data };
}

export async function fetchObservations(childId = '') {
  requireSupabase();
  const { data, error } = await supabase.from('parent_observations')
    .select('*, real_world_activities(title, skill)')
    .eq('child_id', childId).order('created_at', { ascending: false });
  throwIfError(error);
  return (data || []).map((row) => ({
    ...row,
    childId: row.child_id,
    activityId: row.activity_id,
    createdAt: row.created_at,
    activityTitle: row.real_world_activities?.title || '',
    activitySkill: row.real_world_activities?.skill || '',
  }));
}

export async function fetchAnalytics(childId = '') {
  requireSupabase();
  const child = await getChild(childId);
  if (!child) throw new Error('Learner not found.');
  const activities = await getActivities(childId);
  const dayLabels = [];
  const today = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const date = day.toISOString().slice(0, 10);
    const items = activities.filter((item) => item.completedAt?.slice(0, 10) === date);
    dayLabels.push({
      date,
      day: day.toLocaleDateString('en-US', { weekday: 'short' }),
      sessions: items.length,
      minutes: Math.round(items.reduce((sum, item) => sum + item.durationSeconds, 0) / 60),
    });
  }
  const subjectMap = new Map();
  activities.forEach((item) => {
    const current = subjectMap.get(item.subject) || { subject: item.subject, totalSessions: 0, correct: 0, questions: 0, skills: new Set() };
    current.totalSessions += 1;
    current.correct += item.correctCount;
    current.questions += item.questionCount;
    current.skills.add(item.skill);
    subjectMap.set(item.subject, current);
  });
  const subjectBreakdown = Array.from(subjectMap.values()).map((item) => ({
    subject: item.subject,
    totalSessions: item.totalSessions,
    accuracyPercent: item.questions ? Math.round((item.correct / item.questions) * 100) : null,
    distinctSkillsCount: item.skills.size,
    skills: Array.from(item.skills),
  }));
  const questions = activities.reduce((sum, item) => sum + item.questionCount, 0);
  const correct = activities.reduce((sum, item) => sum + item.correctCount, 0);
  const completedIds = (await fetchCourseProgress(childId)).completedLevelIds;
  const activeDays = new Set(activities.map((item) => item.completedAt?.slice(0, 10)).filter(Boolean));
  const streakToday = new Date().toISOString().slice(0, 10);
  let streak = 0;
  let streakDate = activeDays.has(streakToday) ? streakToday : addDays(streakToday, -1);
  while (activeDays.has(streakDate)) {
    streak += 1;
    streakDate = addDays(streakDate, -1);
  }
  return {
    child,
    metrics: {
      totalActivities: activities.length,
      totalPracticeSessions: activities.length,
      estimatedMinutes: Math.round(activities.reduce((sum, item) => sum + item.durationSeconds, 0) / 60),
      accuracyPercent: questions ? Math.round((correct / questions) * 100) : null,
      milestonesUnlocked: completedIds.length,
      milestonesTotal: 12,
      currentStreakDays: streak,
    },
    subjectBreakdown,
    trend7Days: dayLabels,
    milestones: [],
  };
}

export async function fetchWeeklySummary(childId = '') {
  requireSupabase();
  const today = new Date().toISOString().slice(0, 10);
  const weekStart = addDays(today, -6);
  const activities = await getActivities(childId, `${weekStart}T00:00:00.000Z`, `${addDays(today, 1)}T00:00:00.000Z`);
  const observations = (await fetchObservations(childId)).filter((item) => item.createdAt >= `${weekStart}T00:00:00.000Z`);
  const questions = activities.reduce((sum, item) => sum + item.questionCount, 0);
  const correct = activities.reduce((sum, item) => sum + item.correctCount, 0);
  const domains = Array.from(new Set(activities.map((item) => item.domain || item.subject)));
  return {
    weekStart,
    weekEnd: today,
    activityCount: activities.length,
    learningMinutes: Math.round(activities.reduce((sum, item) => sum + item.durationSeconds, 0) / 60),
    accuracyPercent: questions ? Math.round((correct / questions) * 100) : null,
    subjects: domains,
    activities,
    recentNotes: observations.slice(0, 5),
  };
}

export async function fetchActivityLog(childId = '', { subject = 'all', status = 'all', search = '' } = {}) {
  let rows = await getActivities(childId);
  if (subject && subject !== 'all') rows = rows.filter((row) => row.subject === subject);
  if (status && status !== 'all') rows = rows.filter((row) => row.status === status);
  if (search?.trim()) rows = rows.filter((row) => `${row.skill} ${row.description}`.toLowerCase().includes(search.trim().toLowerCase()));
  const realWorld = await getHomeActivities();
  return { childId, total: rows.length, activities: rows.map((row) => ({
    ...row,
    realWorldActivity: realWorld.find((activity) => activity.skill === row.skill) || null,
  })) };
}

export async function fetchCourseProgress(childId) {
  requireSupabase();
  const { data, error } = await supabase.from('course_progress').select('*').eq('child_id', childId).maybeSingle();
  throwIfError(error);
  return data ? {
    completedLevelIds: data.completed_level_ids || [],
    currentLevelNum: data.current_level_num || 1,
    isGraduated: data.is_graduated,
    allUnlocked: data.all_unlocked,
    stars: data.stars,
  } : { completedLevelIds: [], currentLevelNum: 1, isGraduated: false, allUnlocked: false, stars: 18 };
}

export async function saveCourseProgress(childId, progress) {
  requireSupabase();
  const { error } = await supabase.from('course_progress').upsert({
    child_id: childId,
    completed_level_ids: progress.completedLevelIds || [],
    current_level_num: progress.currentLevelNum || 1,
    is_graduated: Boolean(progress.isGraduated),
    all_unlocked: Boolean(progress.allUnlocked),
    ...(Number.isFinite(progress.stars) ? { stars: Math.max(0, progress.stars) } : {}),
    updated_at: new Date().toISOString(),
  }, { onConflict: 'child_id' });
  throwIfError(error);
}

export async function updateStars(childId, stars) {
  requireSupabase();
  const { error } = await supabase.from('course_progress').update({ stars: Math.max(0, stars), updated_at: new Date().toISOString() }).eq('child_id', childId);
  throwIfError(error);
}

export async function fetchEmailPreferences() {
  requireSupabase();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  throwIfError(userError);
  if (!userData.user) throw new Error('Please sign in again.');
  const { data, error } = await supabase.from('parent_profiles').select('email,daily_email,weekly_email').eq('id', userData.user.id).single();
  throwIfError(error);
  return data;
}

export async function updateEmailPreferences(preferences) {
  requireSupabase();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  throwIfError(userError);
  if (!userData.user) throw new Error('Please sign in again.');
  const { error } = await supabase.from('parent_profiles').update({
    daily_email: Boolean(preferences.daily_email),
    weekly_email: Boolean(preferences.weekly_email),
  }).eq('id', userData.user.id);
  throwIfError(error);
}

export async function fetchVersionConfig() { return { version: 'V1' }; }
export async function setVersionConfig(version) { return { success: true, version }; }
export async function resetDemoData() { throw new Error('Demo reset is disabled to protect saved learner records.'); }

function addDays(dateString, count) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
