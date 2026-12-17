import { useRouter } from "@tanstack/react-router";
import type { Session, User, AuthError } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createAuthedSupabaseClient, supabase } from "@/integrations/supabase/client";
import { ensureUserProfileServer } from "@/lib/profile.functions";
import { usePrefs, type Prefs } from "@/lib/prefs";

export type Role =
  | "student"
  | "parent"
  | "teacher"
  | "special_educator"
  | "speech_specialist"
  | "sign_instructor"
  | "occupational_therapist";

export const ALL_ROLES: Role[] = [
  "student",
  "parent",
  "teacher",
  "special_educator",
  "speech_specialist",
  "sign_instructor",
  "occupational_therapist",
];

export function isEducatorRole(role: Role | null | undefined): boolean {
  return (
    role === "teacher" ||
    role === "special_educator" ||
    role === "speech_specialist" ||
    role === "sign_instructor" ||
    role === "occupational_therapist"
  );
}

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

export type DemoUser = {
  role: Role;
  name: string;
  email: string;
  language: string;
  age?: number;
  institution?: string;
};

export type SignUpData = {
  email: string;
  password: string;
  fullName: string;
  role: Role;
  age?: number | undefined;
  language?: string | undefined;
  institution?: string | undefined;
};

export type SignInData = {
  email: string;
  password: string;
  role?: Role | undefined;
};

export type AuthErrorCode =
  | "invalid_credentials"
  | "email_not_confirmed"
  | "user_not_found"
  | "rate_limit"
  | "network"
  | "profile_missing"
  | "config"
  | "unknown";

export class AuthFlowError extends Error {
  code: AuthErrorCode;

  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = "AuthFlowError";
    this.code = code;
  }
}

export type AuthContextValue = {
  loading: boolean;
  isLoggedIn: boolean;
  role: Role | null;
  profile: Profile | null;
  student: StudentProfile | null;
  user: User | null;
  currentUser: User | null;
  session: Session | null;
  signUp: (data: SignUpData) => Promise<{ session: Session | null; user: User | null; emailConfirmationRequired: boolean }>;
  signIn: (data: SignInData) => Promise<Role>;
  resendVerificationEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  login: (email: string, password: string, role: Role) => Promise<void>;
  signup: (data: {
    role: Role;
    fullName: string;
    email: string;
    password: string;
    age: number | undefined;
    language: string | undefined;
    institution: string | undefined;
  }) => Promise<void>;
  demoLogin: (demoUser: DemoUser) => Promise<void>;
  switchRole: (role: Role) => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const ROLE_STORAGE_KEY = "ableverse_role";
const DEMO_STORAGE_KEY = "ableverse_demo_auth";

type DemoStoredAuth = {
  isDemo: true;
  role: Role;
  name: string;
  email: string;
  language: string;
  age: number | undefined;
  institution: string | undefined;
};

type DbProfileRow = {
  id: string;
  full_name: string;
  email: string;
  role: string | null;
  child_name: string | null;
  family_code: string | null;
  avatar: string | null;
};

function normalizeRole(value: unknown): Role | null {
  if (typeof value === "string" && (ALL_ROLES as string[]).includes(value)) {
    return value as Role;
  }
  return null;
}

function isNetworkMessage(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("load failed") ||
    lower.includes("network") ||
    lower.includes("fetch") ||
    lower.includes("timeout") ||
    lower.includes("connection") ||
    lower.includes("err_name_not_resolved")
  );
}

export function classifySupabaseAuthError(
  error: AuthError | Error | unknown,
): { code: AuthErrorCode; message: string } {
  if (error instanceof AuthFlowError) {
    return { code: error.code, message: error.message };
  }
  if (!(error instanceof Error)) {
    return { code: "unknown", message: "Something went wrong. Please try again." };
  }

  const msg = error.message.toLowerCase();
  const errWithMeta = error as AuthError & { code?: string };
  const errCode = (errWithMeta.code ?? "").toLowerCase();
  const status = errWithMeta.status;

  if (
    errCode === "email_not_confirmed" ||
    msg.includes("email not confirmed") ||
    msg.includes("email not verified") ||
    msg.includes("confirm your email")
  ) {
    return {
      code: "email_not_confirmed",
      message:
        "Please verify your email before logging in. Check your inbox (and spam folder), or resend the verification link below.",
    };
  }

  if (msg.includes("missing supabase environment")) {
    return {
      code: "config",
      message: "Authentication is not configured for this deployment. Please check Supabase environment variables.",
    };
  }

  if (
    msg.includes("invalid api key") ||
    msg.includes("no api key") ||
    status === 401
  ) {
    return {
      code: "config",
      message: "Authentication service rejected the project key. Please verify the Supabase URL and anon key.",
    };
  }

  if (isNetworkMessage(msg) || status === 0) {
    return {
      code: "network",
      message: "Network error — could not reach the authentication server. Please check your connection and try again.",
    };
  }

  if (
    status === 429 ||
    errCode === "over_request_rate_limit" ||
    msg.includes("rate limit") ||
    msg.includes("too many requests")
  ) {
    return {
      code: "rate_limit",
      message: "Too many login attempts right now. Please wait a minute and try again.",
    };
  }

  if (
    errCode === "user_not_found" ||
    msg.includes("user not found")
  ) {
    return {
      code: "user_not_found",
      message: "No account was found with this email. Please create an account first.",
    };
  }

  if (
    errCode === "invalid_credentials" ||
    msg.includes("invalid login") ||
    msg.includes("invalid credentials") ||
    msg.includes("wrong password") ||
    msg.includes("invalid password")
  ) {
    return {
      code: "invalid_credentials",
      message: "Email or password is incorrect. Please check your details and try again.",
    };
  }

  if (
    errCode === "user_already_exists" ||
    msg.includes("already registered") ||
    msg.includes("email already") ||
    msg.includes("already exists") ||
    msg.includes("unique constraint") ||
    msg.includes("duplicate")
  ) {
    return {
      code: "unknown",
      message: "This email already has an account. Try logging in instead.",
    };
  }

  if (msg.includes("password") && (msg.includes("too short") || msg.includes("at least") || msg.includes("minimum"))) {
    return {
      code: "unknown",
      message: "Password must contain at least 8 characters.",
    };
  }

  return {
    code: "unknown",
    message: error.message || "Something went wrong. Please try again.",
  };
}

export function mapSupabaseAuthError(error: AuthError | Error | unknown): string {
  return classifySupabaseAuthError(error).message;
}

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

function familyCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `ABL-${out}`;
}

function readRoleStorage(): Role | null {
  try {
    return normalizeRole(localStorage.getItem(ROLE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function writeRoleStorage(role: Role | null) {
  try {
    if (role === null) {
      localStorage.removeItem(ROLE_STORAGE_KEY);
    } else {
      localStorage.setItem(ROLE_STORAGE_KEY, role);
    }
  } catch {
    // ignore
  }
}

function readDemoStorage(): DemoStoredAuth | null {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoStoredAuth;
  } catch {
    return null;
  }
}

function writeDemoStorage(data: DemoStoredAuth | null) {
  try {
    if (data === null) {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    } else {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore
  }
}

function resolveFullNameFromUser(user: User, dbProfile: DbProfileRow | null): string {
  const meta = user.user_metadata ?? {};
  return (
    dbProfile?.full_name ||
    (meta["full_name"] as string) ||
    (meta["fullName"] as string) ||
    (meta["child_name"] as string) ||
    user.email?.split("@")[0] ||
    "User"
  );
}

function buildProfile(user: User | null, demo: DemoStoredAuth | null, dbProfile: DbProfileRow | null): Profile | null {
  if (demo) {
    return {
      id: `demo-${demo.role}-${btoa(demo.email).slice(0, 12)}`,
      full_name: demo.name,
      email: demo.email,
    };
  }
  if (!user) return null;
  return {
    id: user.id,
    full_name: resolveFullNameFromUser(user, dbProfile),
    email: dbProfile?.email || user.email || "",
  };
}

function buildStudent(
  user: User | null,
  demo: DemoStoredAuth | null,
  role: Role | null,
  dbStudent: StudentProfile | null,
): StudentProfile | null {
  if (role !== "student") return null;
  if (demo) {
    return {
      user_id: `demo-student-${btoa(demo.email).slice(0, 12)}`,
      age: demo.age ?? 8,
      preferred_language: demo.language ?? "en",
      support_needs: [],
      learning_preferences: [],
      interests: [],
      connection_code: randomCode(),
      onboarded: true,
      accessibility: {},
      streak_days: 3,
      last_active_date: new Date().toISOString().split("T")[0] ?? null,
      stars: 120,
      rainbow_points: 45,
    };
  }
  if (!user) return null;
  if (dbStudent && dbStudent.user_id === user.id) {
    return dbStudent;
  }
  const meta = user.user_metadata ?? {};
  const ageRaw = meta["age"] as number | undefined;
  return {
    user_id: user.id,
    age: ageRaw ?? null,
    preferred_language: (meta["language"] as string) ?? (meta["preferred_language"] as string) ?? "en",
    support_needs: [],
    learning_preferences: [],
    interests: [],
    connection_code: (meta["family_code"] as string) ?? randomCode(),
    onboarded: false,
    accessibility: {},
    streak_days: 0,
    last_active_date: null,
    stars: 0,
    rainbow_points: 0,
  };
}

/**
 * Ensures the authenticated user has a profile row, user_roles entry, and
 * role-specific profile row (student_profiles/families, parent_profiles, or
 * teacher_profiles). Handles accounts created while email confirmation was
 * pending (where signUp ran without a session).
 */
async function syncUserProfileAndRole(
  authUser: User,
  options: { fallbackRole?: Role | undefined; strictProfile?: boolean; accessToken?: string | undefined } = {},
): Promise<{ role: Role; dbProfile: DbProfileRow | null; dbStudent: StudentProfile | null }> {
  const db = options.accessToken ? createAuthedSupabaseClient(options.accessToken) : supabase;
  const meta = authUser.user_metadata ?? {};
  const metaRole = normalizeRole(meta["role"]);

  let { data: existingProfile, error: profileReadError } = await db
    .from("profiles")
    .select("id, full_name, email, role, child_name, family_code, avatar")
    .eq("id", authUser.id)
    .maybeSingle();

  if (profileReadError) {
    console.error("[Auth] profiles SELECT failed:", {
      table: "profiles",
      operation: "SELECT",
      userId: authUser.id,
      code: profileReadError.code,
      message: profileReadError.message,
      details: profileReadError.details,
      hint: profileReadError.hint,
    });
    if (isNetworkMessage(profileReadError.message)) {
      throw new AuthFlowError(
        "network",
        "Network error while loading your profile. Please check your connection and try again.",
      );
    }
    // Fallback for schemas missing newer columns
    if (profileReadError.code === "42703" || profileReadError.code === "PGRST204") {
      const minimalRes = await db
        .from("profiles")
        .select("id, full_name, email")
        .eq("id", authUser.id)
        .maybeSingle();
      if (minimalRes.data) {
        existingProfile = {
          ...minimalRes.data,
          role: null,
          child_name: null,
          family_code: null,
          avatar: null,
        };
        profileReadError = null;
      }
    } else if (
      options.strictProfile &&
      (profileReadError.code === "42501" ||
        profileReadError.message.toLowerCase().includes("row-level security") ||
        profileReadError.message.toLowerCase().includes("permission denied"))
    ) {
      throw new AuthFlowError(
        "profile_missing",
        `Profile SELECT blocked on public.profiles (${profileReadError.code ?? "RLS"}): ${profileReadError.message}`,
      );
    }
  }

  let dbRole: Role | null = normalizeRole(existingProfile?.role);
  if (!dbRole) {
    const { data: userRoleRow, error: userRoleReadError } = await db
      .from("user_roles")
      .select("role")
      .eq("user_id", authUser.id)
      .maybeSingle();
    if (userRoleReadError) {
      console.warn("[Auth] user_roles SELECT failed:", {
        table: "user_roles",
        operation: "SELECT",
        code: userRoleReadError.code,
        message: userRoleReadError.message,
      });
    }
    dbRole = normalizeRole(userRoleRow?.role);
  }

  const resolvedRole: Role = metaRole ?? dbRole ?? options.fallbackRole ?? "student";
  let profileRow = (existingProfile as DbProfileRow | null) ?? null;

  const fullName = resolveFullNameFromUser(authUser, profileRow);
  const fcode = profileRow?.family_code || (meta["family_code"] as string) || familyCode();
  const childName =
    resolvedRole === "student" ? (profileRow?.child_name || (meta["child_name"] as string) || fullName) : null;

  if (!profileRow) {
    const { data: createdProfile, error: profileInsertError } = await db
      .from("profiles")
      .insert({
        id: authUser.id,
        email: authUser.email ?? "",
        full_name: fullName,
        role: resolvedRole,
        child_name: childName,
        family_code: fcode,
      })
      .select("id, full_name, email, role, child_name, family_code, avatar")
      .single();

    if (profileInsertError) {
      console.error("[Auth] profiles INSERT failed:", {
        table: "profiles",
        operation: "INSERT",
        userId: authUser.id,
        code: profileInsertError.code,
        message: profileInsertError.message,
        details: profileInsertError.details,
        hint: profileInsertError.hint,
      });
      if (profileInsertError.code === "23505") {
        // Row already exists — re-read without overwriting existing data
        const { data: refetched } = await db
          .from("profiles")
          .select("id, full_name, email, role, child_name, family_code, avatar")
          .eq("id", authUser.id)
          .maybeSingle();
        if (refetched) {
          profileRow = refetched as DbProfileRow;
        }
      } else if (isNetworkMessage(profileInsertError.message)) {
        throw new AuthFlowError(
          "network",
          "Network error while setting up your profile. Please check your connection and try again.",
        );
      }

      // Server-side recovery fallback when client RLS/insert fails and accessToken is present
      if (!profileRow && options.accessToken) {
        try {
          const recovered = await ensureUserProfileServer({
            data: { accessToken: options.accessToken, preferredRole: resolvedRole },
          });
          if (recovered.ok && recovered.dbProfile) {
            return {
              role: recovered.role,
              dbProfile: recovered.dbProfile as DbProfileRow,
              dbStudent: (recovered.dbStudent as unknown as StudentProfile | null) ?? null,
            };
          }
        } catch (serverErr) {
          console.warn("[Auth] Server profile recovery failed:", serverErr);
        }
      }

      if (!profileRow && options.strictProfile) {
        throw new AuthFlowError(
          "profile_missing",
          `Profile INSERT failed on public.profiles (${profileInsertError.code ?? "DB"}): ${profileInsertError.message}`,
        );
      }
    } else {
      profileRow = createdProfile as DbProfileRow;
    }
  } else if (!profileRow.role || (!profileRow.email && authUser.email)) {
    // Backfill role/email if an older profile row is missing them
    await db
      .from("profiles")
      .update({
        role: profileRow.role ?? resolvedRole,
        email: profileRow.email || authUser.email || "",
      })
      .eq("id", authUser.id);
  }

  // Ensure user_roles entry exists (non-blocking if duplicate)
  try {
    const { data: existingRole } = await db
      .from("user_roles")
      .select("id")
      .eq("user_id", authUser.id)
      .eq("role", resolvedRole)
      .maybeSingle();
    if (!existingRole) {
      const { error: roleInsertError } = await db
        .from("user_roles")
        .insert({ user_id: authUser.id, role: resolvedRole });
      if (roleInsertError && roleInsertError.code !== "23505") {
        console.warn("[Auth] Could not ensure user_roles row:", roleInsertError);
      }
    }
  } catch (err) {
    console.warn("[Auth] user_roles check failed:", err);
  }

  let dbStudent: StudentProfile | null = null;

  // Ensure role-specific profile row exists and hydrate student_profiles
  try {
    if (resolvedRole === "student") {
      const { data: sp, error: spReadErr } = await db
        .from("student_profiles")
        .select("*")
        .eq("user_id", authUser.id)
        .maybeSingle();
      if (spReadErr) {
        console.warn("[Auth] student_profiles SELECT failed:", spReadErr);
      }
      if (!sp) {
        const ageVal = typeof meta["age"] === "number" ? meta["age"] : null;
        const langVal = (meta["language"] as string) || "en";
        const { data: insertedSp, error: spErr } = await db
          .from("student_profiles")
          .insert({
            user_id: authUser.id,
            age: ageVal,
            preferred_language: langVal,
            connection_code: randomCode(),
          })
          .select("*")
          .maybeSingle();
        if (spErr) {
          if (spErr.code === "23505") {
            const { data: existingAfterConflict } = await db
              .from("student_profiles")
              .select("*")
              .eq("user_id", authUser.id)
              .maybeSingle();
            if (existingAfterConflict) {
              dbStudent = existingAfterConflict as unknown as StudentProfile;
            }
          } else {
            console.warn("[Auth] Could not ensure student_profiles row:", spErr);
          }
        } else if (insertedSp) {
          dbStudent = insertedSp as unknown as StudentProfile;
        }
      } else {
        dbStudent = sp as unknown as StudentProfile;
      }

      const { data: fam } = await db
        .from("families")
        .select("id")
        .eq("student_id", authUser.id)
        .maybeSingle();
      if (!fam) {
        const { error: famErr } = await db.from("families").insert({
          family_code: fcode,
          student_id: authUser.id,
          qr_value: JSON.stringify({ familyCode: fcode }),
        });
        if (famErr && famErr.code !== "23505") {
          console.warn("[Auth] Could not ensure families row:", famErr);
        }
      }
    } else if (resolvedRole === "parent") {
      const { data: pp } = await db
        .from("parent_profiles")
        .select("user_id")
        .eq("user_id", authUser.id)
        .maybeSingle();
      if (!pp) {
        const { error: ppErr } = await db.from("parent_profiles").insert({ user_id: authUser.id });
        if (ppErr && ppErr.code !== "23505") {
          console.warn("[Auth] Could not ensure parent_profiles row:", ppErr);
        }
      }
    } else if (isEducatorRole(resolvedRole)) {
      const { data: tp } = await db
        .from("teacher_profiles")
        .select("user_id")
        .eq("user_id", authUser.id)
        .maybeSingle();
      if (!tp) {
        const { error: tpErr } = await db.from("teacher_profiles").insert({
          user_id: authUser.id,
          institution: (meta["institution"] as string) || "",
          specialization: resolvedRole,
          teacher_code: randomCode(),
        });
        if (tpErr && tpErr.code !== "23505") {
          console.warn("[Auth] Could not ensure teacher_profiles row:", tpErr);
        }
      }
    }
  } catch (err) {
    console.warn("[Auth] Role profile check failed:", err);
  }

  // Keep user_metadata.role in sync for route-level session guards
  if (!metaRole) {
    void supabase.auth.updateUser({ data: { role: resolvedRole } }).catch(() => {
      /* ignore non-critical metadata sync */
    });
  }

  return { role: resolvedRole, dbProfile: profileRow, dbStudent };
}

export function dashboardPathForRole(role: Role): string {
  switch (role) {
    case "parent":
      return "/parent/dashboard";
    case "teacher":
      return "/teacher/dashboard";
    case "special_educator":
      return "/special-educator/dashboard";
    case "speech_specialist":
      return "/speech-specialist/dashboard";
    case "sign_instructor":
      return "/sign-instructor/dashboard";
    case "occupational_therapist":
      return "/occupational-therapist/dashboard";
    default:
      return "/student/dashboard";
  }
}

export function homePathForRole(role: Role | null): string {
  return role ? dashboardPathForRole(role) : "/student/dashboard";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { switchScope } = usePrefs();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [dbProfile, setDbProfile] = useState<DbProfileRow | null>(null);
  const [dbStudent, setDbStudent] = useState<StudentProfile | null>(null);
  const [demo, setDemo] = useState<DemoStoredAuth | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const signingInRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        const savedRole = readRoleStorage();
        const savedDemo = readDemoStorage();

        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.error("[Auth] getSession error:", error);
        }
        const s = data.session;

        if (!mounted) return;

        if (s) {
          const metaRole = normalizeRole(s.user.user_metadata?.["role"]);
          let resolvedRole: Role = metaRole ?? savedRole ?? "student";
          let syncedProfile: DbProfileRow | null = null;
          let syncedStudent: StudentProfile | null = null;
          try {
            const synced = await syncUserProfileAndRole(s.user, {
              fallbackRole: savedRole ?? undefined,
              accessToken: s.access_token,
            });
            resolvedRole = synced.role;
            syncedProfile = synced.dbProfile;
            syncedStudent = synced.dbStudent;
          } catch (syncErr) {
            console.warn("[Auth] Session profile sync error:", syncErr);
          }
          if (!mounted) return;
          setSession(s);
          setUser(s.user);
          setDbProfile(syncedProfile);
          setDbStudent(syncedStudent);
          setRole(resolvedRole);
          writeRoleStorage(resolvedRole);
          writeDemoStorage(null);
          setDemo(null);
          switchScope(s.user.id, (syncedStudent?.accessibility as Partial<Prefs> | undefined) ?? null);
        } else if (savedDemo) {
          setSession(null);
          setUser(null);
          setDbProfile(null);
          setDbStudent(null);
          setDemo(savedDemo);
          setRole(savedDemo.role);
          writeRoleStorage(savedDemo.role);
          switchScope("guest");
        } else {
          setSession(null);
          setUser(null);
          setDbProfile(null);
          setDbStudent(null);
          setDemo(null);
          setRole(savedRole);
          switchScope("guest");
        }
      } catch (err) {
        console.error("[Auth] Initialization error:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!mounted) return;
      // signIn handles its own atomic state update after verifying profile & role
      if (signingInRef.current) return;

      if (s) {
        setSession(s);
        setUser(s.user);
        const meta = s.user.user_metadata ?? {};
        const userRole = normalizeRole(meta["role"]) || readRoleStorage() || "student";
        setRole(userRole);
        writeRoleStorage(userRole);
        writeDemoStorage(null);
        setDemo(null);

        void syncUserProfileAndRole(s.user, {
          fallbackRole: userRole,
          accessToken: s.access_token,
        })
          .then((synced) => {
            if (!mounted || signingInRef.current) return;
            setDbProfile(synced.dbProfile);
            setDbStudent(synced.dbStudent);
            setRole(synced.role);
            writeRoleStorage(synced.role);
            switchScope(s.user.id, (synced.dbStudent?.accessibility as Partial<Prefs> | undefined) ?? null);
          })
          .catch((err) => {
            console.warn("[Auth] Background profile sync error:", err);
          });
      } else {
        setSession(null);
        setUser(null);
        setDbProfile(null);
        setDbStudent(null);
        switchScope("guest");
        const savedDemo = readDemoStorage();
        if (savedDemo) {
          setDemo(savedDemo);
          setRole(savedDemo.role);
          writeRoleStorage(savedDemo.role);
        } else {
          setRole(readRoleStorage());
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [switchScope]);

  const signUp = useCallback(async (data: SignUpData) => {
    const cleanEmail = data.email.trim();
    const full_name = data.fullName.trim();
    const child_name = data.role === "student" ? full_name : undefined;
    const fcode = familyCode();
    const emailRedirectTo = typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;

    const { data: authData, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: data.password,
      options: {
        ...(emailRedirectTo ? { emailRedirectTo } : {}),
        data: {
          full_name,
          fullName: full_name,
          child_name,
          family_code: fcode,
          role: data.role,
          age: data.age,
          language: data.language,
          institution: data.institution,
        },
      },
    });

    if (error) {
      const classified = classifySupabaseAuthError(error);
      throw new AuthFlowError(classified.code, classified.message);
    }

    const createdUser = authData.user;
    const createdSession = authData.session;
    const emailConfirmationRequired = !createdSession && !!createdUser;

    // Only write RLS-protected profile rows when an authenticated session is immediately available.
    // When email confirmation is required, syncUserProfileAndRole() creates them on first verified sign-in.
    if (createdUser && createdSession) {
      await syncUserProfileAndRole(createdUser, {
        fallbackRole: data.role,
        accessToken: createdSession.access_token,
      });
    }

    return {
      session: createdSession,
      user: createdUser,
      emailConfirmationRequired,
    };
  }, []);

  const signIn = useCallback(async (data: SignInData): Promise<Role> => {
    const cleanEmail = data.email.trim();
    signingInRef.current = true;
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: data.password,
      });

      if (error) {
        const classified = classifySupabaseAuthError(error);
        throw new AuthFlowError(classified.code, classified.message);
      }

      const s = authData.session;
      if (!s || !s.user) {
        throw new AuthFlowError("unknown", "Login succeeded without an active session. Please try again.");
      }

      let synced: { role: Role; dbProfile: DbProfileRow | null; dbStudent: StudentProfile | null };
      try {
        synced = await syncUserProfileAndRole(s.user, {
          fallbackRole: data.role,
          strictProfile: true,
          accessToken: s.access_token,
        });
      } catch (profileErr) {
        // Clear partial session if profile loading/creation failed so user isn't half-logged-in
        try {
          await supabase.auth.signOut();
        } catch {
          /* ignore */
        }
        throw profileErr;
      }

      writeDemoStorage(null);
      setDemo(null);
      setSession(s);
      setUser(s.user);
      setDbProfile(synced.dbProfile);
      setDbStudent(synced.dbStudent);
      writeRoleStorage(synced.role);
      setRole(synced.role);
      switchScope(s.user.id, (synced.dbStudent?.accessibility as Partial<Prefs> | undefined) ?? null);

      return synced.role;
    } catch (err) {
      const classified = classifySupabaseAuthError(err);
      throw new AuthFlowError(classified.code, classified.message);
    } finally {
      signingInRef.current = false;
    }
  }, [switchScope]);

  const resendVerificationEmail = useCallback(async (email: string) => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      throw new AuthFlowError("unknown", "Please enter your email address first.");
    }
    const emailRedirectTo = typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
      ...(emailRedirectTo ? { options: { emailRedirectTo } } : {}),
    });
    if (error) {
      const classified = classifySupabaseAuthError(error);
      throw new AuthFlowError(classified.code, classified.message);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string, selectedRole: Role) => {
      await signIn({ email, password, role: selectedRole });
    },
    [signIn],
  );

  const signup = useCallback(
    async (data: {
      role: Role;
      fullName: string;
      email: string;
      password: string;
      age: number | undefined;
      language: string | undefined;
      institution: string | undefined;
    }) => {
      await signUp({
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        role: data.role,
        age: data.age,
        language: data.language,
        institution: data.institution,
      });
    },
    [signUp],
  );

  const demoLogin = useCallback(async (demoUser: DemoUser) => {
    const data: DemoStoredAuth = {
      isDemo: true,
      role: demoUser.role,
      name: demoUser.name,
      email: demoUser.email,
      language: demoUser.language,
      age: demoUser.age,
      institution: demoUser.institution,
    };
    writeDemoStorage(data);
    setDemo(data);
    setRole(demoUser.role);
    writeRoleStorage(demoUser.role);
    try {
      await supabase.auth.signOut();
    } catch {
      /* ignore */
    }
    setSession(null);
    setUser(null);
    setDbProfile(null);
    setDbStudent(null);
    switchScope("guest");
  }, [switchScope]);

  const switchRole = useCallback(async (newRole: Role) => {
    writeRoleStorage(newRole);
    setRole(newRole);
  }, []);

  const signOut = useCallback(async () => {
    writeDemoStorage(null);
    writeRoleStorage(null);
    setDemo(null);
    setRole(null);
    setDbProfile(null);
    setDbStudent(null);
    switchScope("guest");
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("[Auth] SignOut error:", err);
    }
    setSession(null);
    setUser(null);
    await router.navigate({ to: "/", replace: true });
  }, [router, switchScope]);

  const refresh = useCallback(async () => {
    const savedRole = readRoleStorage();
    const savedDemo = readDemoStorage();
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
        const synced = await syncUserProfileAndRole(data.session.user, {
          fallbackRole: savedRole ?? undefined,
          accessToken: data.session.access_token,
        });
        setDbProfile(synced.dbProfile);
        setDbStudent(synced.dbStudent);
        setRole(synced.role);
        writeRoleStorage(synced.role);
        switchScope(
          data.session.user.id,
          (synced.dbStudent?.accessibility as Partial<Prefs> | undefined) ?? null,
        );
      }
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn("[Auth] refresh() failed:", err);
      }
      if (savedDemo) {
        setDemo(savedDemo);
        setRole(savedDemo.role);
      }
    }
  }, [switchScope]);

  const value = useMemo<AuthContextValue>(() => {
    const isLoggedIn = !!user || !!demo;
    const profile = buildProfile(user, demo, dbProfile);
    const student = buildStudent(user, demo, role, dbStudent);
    return {
      loading,
      isLoggedIn,
      role,
      profile,
      student,
      user,
      currentUser: user,
      session,
      signUp,
      signIn,
      resendVerificationEmail,
      signOut,
      login,
      signup,
      demoLogin,
      switchRole,
      refresh,
    };
  }, [
    loading,
    session,
    user,
    dbProfile,
    dbStudent,
    demo,
    role,
    signUp,
    signIn,
    resendVerificationEmail,
    signOut,
    login,
    signup,
    demoLogin,
    switchRole,
    refresh,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export const DEMO_USERS: Record<Role, DemoUser> = {
  student: {
    role: "student",
    name: "Aarav",
    email: "aarav@ableverse.demo",
    language: "ml",
    age: 8,
  },
  parent: {
    role: "parent",
    name: "Priya",
    email: "priya@ableverse.demo",
    language: "en",
  },
  teacher: {
    role: "teacher",
    name: "Ms. Lakshmi",
    email: "lakshmi@ableverse.demo",
    language: "en",
    institution: "Bright Stars Academy",
  },
  special_educator: {
    role: "special_educator",
    name: "Ms. Meera",
    email: "meera@ableverse.demo",
    language: "en",
    institution: "Inclusive Support Center",
  },
  speech_specialist: {
    role: "speech_specialist",
    name: "Mr. Arun",
    email: "arun@ableverse.demo",
    language: "en",
    institution: "Voice & Speech Studio",
  },
  sign_instructor: {
    role: "sign_instructor",
    name: "Ms. Ananya",
    email: "ananya@ableverse.demo",
    language: "en",
    institution: "ISL Learning Hub",
  },
  occupational_therapist: {
    role: "occupational_therapist",
    name: "Dr. Rohan",
    email: "rohan@ableverse.demo",
    language: "en",
    institution: "Motor Skills Studio",
  },
};
