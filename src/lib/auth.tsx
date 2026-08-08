import type { Session, User } from "@supabase/supabase-js";
import { useRouter } from "@tanstack/react-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePrefs, type Prefs } from "./prefs";

export type Role = "student" | "parent" | "teacher";

export type Profile = { id: string; full_name: string; email: string };

export type StudentProfile = {
  user_id: string;
  age: number | null;
  preferred_language: string;
  support_needs: string[];
  learning_preferences: string[];
  interests: string[];
  connection_code: string;
  onboarded: boolean;
  accessibility: Record<string, unknown>;
  streak_days: number;
  last_active_date: string | null;
  stars: number;
  rainbow_points: number;
};

type AuthContextValue = {
  loading: boolean;
  session: Session | null;
  user: User | null;
  role: Role | null;
  profile: Profile | null;
  student: StudentProfile | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

/**
 * Creates the role + profile rows for a freshly confirmed account using the
 * metadata captured at signup. Safe to call on every load: it only fills gaps.
 */
async function bootstrapProfile(user: User) {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const role = (typeof meta['role'] === "string" ? meta['role'] : "student") as Role;
  const fullName = typeof meta['full_name'] === "string" ? meta['full_name'] : "Learner";

  await supabase
    .from("profiles")
    .upsert({ id: user.id, full_name: fullName, email: user.email ?? "" }, { onConflict: "id" });

  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  if (!roles?.length) {
    await supabase.from("user_roles").insert({ user_id: user.id, role });
  }
  const effectiveRole = (roles?.[0]?.role as Role | undefined) ?? role;

  if (effectiveRole === "student") {
    const { data: existing } = await supabase
      .from("student_profiles")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!existing) {
      const needs = Array.isArray(meta['support_needs']) ? (meta['support_needs'] as string[]) : [];
      const ageValue = Number(meta['age']);
      for (let attempt = 0; attempt < 6; attempt++) {
        const { error } = await supabase.from("student_profiles").insert({
          user_id: user.id,
          age: Number.isFinite(ageValue) && ageValue > 0 ? Math.round(ageValue) : null,
          preferred_language: typeof meta['preferred_language'] === "string" ? meta['preferred_language'] : "en",
          support_needs: needs,
          connection_code: randomCode(),
        });
        if (!error) break;
        if (!error.message.toLowerCase().includes("connection_code")) break;
      }
    }
  } else if (effectiveRole === "parent") {
    await supabase.from("parent_profiles").upsert({ user_id: user.id }, { onConflict: "user_id" });
  } else {
    const { data: existing } = await supabase
      .from("teacher_profiles")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!existing) {
      await supabase.from("teacher_profiles").insert({
        user_id: user.id,
        institution: typeof meta['institution'] === "string" ? meta['institution'] : "",
        teacher_code: `TCH-${Math.floor(10000 + Math.random() * 89999)}`,
      });
    }
  }
  return effectiveRole;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { hydrate } = usePrefs();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [student, setStudent] = useState<StudentProfile | null>(null);

  const load = useCallback(
    async (activeSession: Session | null) => {
      if (!activeSession?.user) {
        setRole(null);
        setProfile(null);
        setStudent(null);
        setLoading(false);
        return;
      }
      const resolvedRole = await bootstrapProfile(activeSession.user);
      const [{ data: profileRow }, { data: studentRow }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", activeSession.user.id).maybeSingle(),
        supabase.from("student_profiles").select("*").eq("user_id", activeSession.user.id).maybeSingle(),
      ]);
      setRole(resolvedRole);
      setProfile((profileRow as Profile | null) ?? null);
      const typedStudent = (studentRow as StudentProfile | null) ?? null;
      setStudent(typedStudent);
      if (typedStudent?.accessibility && Object.keys(typedStudent.accessibility).length) {
        hydrate(typedStudent.accessibility as Partial<Prefs>);
      }
      setLoading(false);
    },
    [hydrate],
  );

  useEffect(() => {
    let cancelled = false;
    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (cancelled) return;
      setSession(nextSession);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED" || event === "INITIAL_SESSION") {
        void load(nextSession);
      }
    });
    void supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      setSession(data.session);
      void load(data.session);
    });
    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, [load]);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    await load(data.session);
  }, [load]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setRole(null);
    setProfile(null);
    setStudent(null);
    await router.navigate({ to: "/login", replace: true });
  }, [router]);

  const value = useMemo(
    () => ({
      loading,
      session,
      user: session?.user ?? null,
      role,
      profile,
      student,
      refresh,
      signOut,
    }),
    [loading, session, role, profile, student, refresh, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function homePathForRole(role: Role | null): string {
  if (role === "parent") return "/parent";
  if (role === "teacher") return "/teacher";
  return "/student";
}