import { supabase } from "@/integrations/supabase/client";
import { ACHIEVEMENT_CATALOG, SKILLS } from "./catalog";

export type PracticeResult = {
  id: string;
  student_id: string;
  activity_slug: string;
  activity_title: string;
  category: string;
  score: number;
  total: number;
  accuracy: number;
  duration_seconds: number;
  attempts: number;
  difficulty: number;
  created_at: string;
};

export type AssessmentResult = {
  id: string;
  student_id: string;
  assessment_slug: string;
  category: string;
  title: string;
  score: number;
  total: number;
  percent: number;
  details: Record<string, unknown>;
  created_at: string;
};

export type Achievement = {
  id: string;
  student_id: string;
  code: string;
  title: string;
  emoji: string;
  unlocked_at: string;
};

export type StudyMaterial = {
  id: string;
  slug: string;
  category: string;
  title: string;
  title_ml: string;
  description: string;
  difficulty: string;
  minutes: number;
  emoji: string;
  content: { word: string; ml: string; emoji: string }[];
};

export type ActivityQuestion = {
  q: string;
  ml?: string;
  options: string[];
  answer: number;
  hint?: string;
};

export type Activity = {
  id: string;
  slug: string;
  kind: string;
  category: string;
  title: string;
  description: string;
  emoji: string;
  difficulty: number;
  questions: ActivityQuestion[];
};

export type Assessment = {
  id: string;
  slug: string;
  category: string;
  title: string;
  description: string;
  emoji: string;
  questions: { q: string; options: string[]; answer: number }[];
};

export type Notification = {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
};

export async function fetchMaterials() {
  const { data, error } = await supabase.from("study_materials").select("*").order("category");
  if (error) throw error;
  return (data ?? []) as unknown as StudyMaterial[];
}

export async function fetchActivities() {
  const { data, error } = await supabase.from("activities").select("*").order("title");
  if (error) throw error;
  return (data ?? []) as unknown as Activity[];
}

export async function fetchAssessments() {
  const { data, error } = await supabase.from("assessments").select("*").order("category");
  if (error) throw error;
  return (data ?? []) as unknown as Assessment[];
}

export async function fetchPracticeResults(studentId: string) {
  const { data, error } = await supabase
    .from("practice_results")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as PracticeResult[];
}

export async function fetchAssessmentResults(studentId: string) {
  const { data, error } = await supabase
    .from("assessment_results")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as AssessmentResult[];
}

export async function fetchAchievements(studentId: string) {
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .eq("student_id", studentId)
    .order("unlocked_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Achievement[];
}

export async function notify(userId: string, title: string, body: string, kind = "info") {
  await supabase.from("notifications").insert({ user_id: userId, title, body, kind });
}

/** Notifies every connected parent of a student. */
export async function notifyParents(studentId: string, title: string, body: string) {
  const { data } = await supabase
    .from("family_connections")
    .select("parent_id")
    .eq("student_id", studentId)
    .eq("status", "accepted");
  for (const row of data ?? []) {
    await notify(row.parent_id as string, title, body, "child-activity");
  }
}

export async function unlockAchievement(studentId: string, code: string) {
  const meta = ACHIEVEMENT_CATALOG.find((a) => a.code === code);
  if (!meta) return false;
  const { error } = await supabase.from("achievements").insert({
    student_id: studentId,
    code: meta.code,
    title: meta.title,
    emoji: meta.emoji,
  });
  if (error) return false;
  await notify(studentId, `Achievement unlocked ${meta.emoji}`, meta.title, "achievement");
  await notifyParents(studentId, "New achievement 🏆", `${meta.title} unlocked`);
  return true;
}

/** Adds stars + rainbow points and keeps the daily streak up to date. */
export async function rewardStudent(studentId: string, stars: number, points: number) {
  const { data } = await supabase
    .from("student_profiles")
    .select("stars, rainbow_points, streak_days, last_active_date")
    .eq("user_id", studentId)
    .maybeSingle();
  if (!data) return null;
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const last = data.last_active_date as string | null;
  let streak = data.streak_days as number;
  if (last !== today) streak = last === yesterday ? streak + 1 : 1;
  const next = {
    stars: (data.stars as number) + stars,
    rainbow_points: (data.rainbow_points as number) + points,
    streak_days: streak,
    last_active_date: today,
  };
  await supabase.from("student_profiles").update(next).eq("user_id", studentId);
  if (streak >= 5) await unlockAchievement(studentId, "streak-5");
  return next;
}

export type SkillScore = { skill: string; value: number; samples: number };

/** Blends assessment percentages with practice accuracy per skill area. */
export function computeSkillScores(
  practice: PracticeResult[],
  assessments: AssessmentResult[],
): SkillScore[] {
  return SKILLS.map((skill) => {
    const p = practice.filter((r) => r.category === skill);
    const a = assessments.filter((r) => r.category === skill);
    const values = [...p.map((r) => r.accuracy), ...a.map((r) => r.percent)];
    const value = values.length
      ? Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)
      : 0;
    return { skill, value, samples: values.length };
  });
}

export function weakestSkills(scores: SkillScore[], count = 3) {
  return scores
    .filter((s) => s.samples > 0)
    .sort((a, b) => a.value - b.value)
    .slice(0, count);
}

export function strongestSkills(scores: SkillScore[], count = 3) {
  return scores
    .filter((s) => s.samples > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, count);
}

/** Adaptive difficulty: struggle lowers it, success raises it, bounded 1..3. */
export function nextDifficulty(current: number, accuracy: number) {
  if (accuracy >= 80) return Math.min(3, current + 1);
  if (accuracy < 50) return Math.max(1, current - 1);
  return current;
}

export function totalStudyMinutes(practice: PracticeResult[]) {
  return Math.round(practice.reduce((sum, r) => sum + r.duration_seconds, 0) / 60);
}

export function weeklySeries(practice: PracticeResult[]) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.now() - (6 - i) * 86_400_000);
    return { key: date.toISOString().slice(0, 10), label: date.toLocaleDateString(undefined, { weekday: "short" }) };
  });
  return days.map((day) => {
    const rows = practice.filter((r) => r.created_at.slice(0, 10) === day.key);
    const accuracy = rows.length
      ? Math.round(rows.reduce((s, r) => s + r.accuracy, 0) / rows.length)
      : 0;
    return { day: day.label, activities: rows.length, accuracy };
  });
}