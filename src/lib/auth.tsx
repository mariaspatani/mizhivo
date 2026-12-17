import { useRouter } from "@tanstack/react-router";
import type { Session, User, AuthError } from "@supabase/supabase-js";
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
};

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

export function mapSupabaseAuthError(error: AuthError | Error | unknown): string {
  if (!(error instanceof Error)) return "Something went wrong. Please try again.";
  const msg = error.message.toLowerCase();

  if (
    msg.includes("invalid login") ||
    msg.includes("invalid credentials") ||
    msg.includes("wrong password") ||
    msg.includes("invalid password") ||
    (error as AuthError).status === 400
  ) {
    if (msg.includes("email not confirmed") || msg.includes("email not verified")) {
      return "Please verify your email first.";
    }
    return "Email or password is incorrect.";
  }

  if (msg.includes("email not confirmed") || msg.includes("email not verified")) {
    return "Please verify your email first.";
  }

  if (
    msg.includes("already registered") ||
    msg.includes("email already") ||
    msg.includes("already exists") ||
    msg.includes("unique constraint") ||
    msg.includes("duplicate")
  ) {
    return "This email already has an account.";
  }

  if (msg.includes("password") && (msg.includes("too short") || msg.includes("at least") || msg.includes("minimum"))) {
    return "Password must contain at least 8 characters.";
  }

  if (msg.includes("network") || msg.includes("fetch") || msg.includes("timeout") || msg.includes("connection")) {
    return "Network error. Please check your connection and try again.";
  }

  return error.message || "Something went wrong. Please try again.";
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
    return localStorage.getItem(ROLE_STORAGE_KEY) as Role | null;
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

function buildProfile(user: User | null, demo: DemoStoredAuth | null): Profile | null {
  if (demo) {
    return {
      id: `demo-${demo.role}-${btoa(demo.email).slice(0, 12)}`,
      full_name: demo.name,
      email: demo.email,
    };
  }
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  const fullName =
    (meta["full_name"] as string) ||
    (meta["fullName"] as string) ||
    (meta["child_name"] as string) ||
    user.email?.split("@")[0] ||
    "User";
  return {
    id: user.id,
    full_name: fullName,
    email: user.email ?? "",
  };
}

function buildStudent(user: User | null, demo: DemoStoredAuth | null, role: Role | null): StudentProfile | null {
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
    onboarded: true,
    accessibility: {},
    streak_days: 0,
    last_active_date: new Date().toISOString().split("T")[0] ?? null,
    stars: 0,
    rainbow_points: 0,
  };
}

export function dashboardPathForRole(role: Role): string {
  return `/${role}/dashboard`;
}

export function homePathForRole(role: Role | null): string {
  if (role === "parent") return "/parent/dashboard";
  if (role === "teacher") return "/teacher/dashboard";
  return "/student/dashboard";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [demo, setDemo] = useState<DemoStoredAuth | null>(null);
  const [role, setRole] = useState<Role | null>(null);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        const savedRole = readRoleStorage();
        const savedDemo = readDemoStorage();

        const { data } = await supabase.auth.getSession();
        const s = data.session;

        if (!mounted) return;

        if (s) {
          setSession(s);
          setUser(s.user);
          const meta = s.user.user_metadata ?? {};
          const userRole = (meta["role"] as Role) || savedRole || "student";
          setRole(userRole);
          writeRoleStorage(userRole);
          writeDemoStorage(null);
          setDemo(null);
        } else if (savedDemo) {
          setSession(null);
          setUser(null);
          setDemo(savedDemo);
          setRole(savedDemo.role);
          writeRoleStorage(savedDemo.role);
        } else {
          setSession(null);
          setUser(null);
          setDemo(null);
          setRole(savedRole);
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

      if (s) {
        setSession(s);
        setUser(s.user);
        const meta = s.user.user_metadata ?? {};
        const userRole = (meta["role"] as Role) || readRoleStorage() || "student";
        setRole(userRole);
        writeRoleStorage(userRole);
        writeDemoStorage(null);
        setDemo(null);
      } else {
        setSession(null);
        setUser(null);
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
  }, []);

  const signUp = useCallback(async (data: SignUpData) => {
    const full_name = data.fullName;
    const child_name = data.role === "student" ? data.fullName : undefined;
    const fcode = familyCode();

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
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
      const friendly = mapSupabaseAuthError(error);
      throw new Error(friendly);
    }

    const createdUser = authData.user;
    const createdSession = authData.session;
    const emailConfirmationRequired = !createdSession && !!createdUser;

    if (createdUser) {
      try {
        const { error: insertError } = await supabase.from("profiles").insert({
          id: createdUser.id,
          full_name,
          role: data.role,
          child_name: child_name ?? null,
          family_code: fcode,
        });
        if (insertError) {
          console.warn("[Auth] Could not create profile row (table may not exist yet):", insertError);
        }
      } catch (insertErr) {
        console.warn("[Auth] Profile insert exception:", insertErr);
      }

      if (data.role === "student") {
        try {
          const qrValue = JSON.stringify({ familyCode: fcode });
          const { error: familyError } = await supabase.from("families").insert({
            family_code: fcode,
            student_id: createdUser.id,
            qr_value: qrValue,
          });
          if (familyError) {
            console.warn("[Auth] Could not create families row (table may not exist yet):", familyError);
          }
        } catch (familyErr) {
          console.warn("[Auth] Families insert exception:", familyErr);
        }
      }
    }

    return {
      session: createdSession,
      user: createdUser,
      emailConfirmationRequired,
    };
  }, []);

  const signIn = useCallback(async (data: SignInData): Promise<Role> => {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      const friendly = mapSupabaseAuthError(error);
      throw new Error(friendly);
    }

    const s = authData.session;
    if (!s || !s.user) {
      throw new Error("Login failed. Please try again.");
    }

    const meta = s.user.user_metadata ?? {};
    const userRole = (meta["role"] as Role) || readRoleStorage() || "student";
    writeRoleStorage(userRole);
    setRole(userRole);

    return userRole;
  }, []);

  const login = useCallback(
    async (email: string, password: string, role: Role) => {
      const resolvedRole = await signIn({ email, password });
      if (resolvedRole !== role) {
        writeRoleStorage(role);
        setRole(role);
      }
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
  }, []);

  const switchRole = useCallback(async (newRole: Role) => {
    writeRoleStorage(newRole);
    setRole(newRole);
  }, []);

  const signOut = useCallback(async () => {
    writeDemoStorage(null);
    writeRoleStorage(null);
    setDemo(null);
    setRole(null);
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("[Auth] SignOut error:", err);
    }
    setSession(null);
    setUser(null);
    await router.navigate({ to: "/", replace: true });
  }, [router]);

  const refresh = useCallback(async () => {
    const savedRole = readRoleStorage();
    const savedDemo = readDemoStorage();
    try {
      const { data } = await supabase.auth.refreshSession();
      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
        const meta = data.session.user.user_metadata ?? {};
        const userRole = (meta["role"] as Role) || savedRole || "student";
        setRole(userRole);
        writeRoleStorage(userRole);
      }
    } catch {
      if (savedDemo) {
        setDemo(savedDemo);
        setRole(savedDemo.role);
      }
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const isLoggedIn = !!user || !!demo;
    const profile = buildProfile(user, demo);
    const student = buildStudent(user, demo, role);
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
      signOut,
      login,
      signup,
      demoLogin,
      switchRole,
      refresh,
    };
  }, [loading, session, user, demo, role, signUp, signIn, signOut, login, signup, demoLogin, switchRole, refresh]);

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
};
