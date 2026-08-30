import { useRouter } from "@tanstack/react-router";
import type { Session, User } from "@supabase/supabase-js";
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

type AuthContextValue = {
  loading: boolean;
  isLoggedIn: boolean;
  role: Role | null;
  profile: Profile | null;
  student: StudentProfile | null;
  currentUser: User | null;
  user: User | null;
  session: Session | null;
  login: (email: string, password: string, role: Role) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signup: (data: {
    role: Role;
    fullName: string;
    email: string;
    password: string;
    age: number | undefined;
    language: string | undefined;
    institution: string | undefined;
  }) => Promise<void>;
  signUp: (data: {
    email: string;
    password: string;
    fullName: string;
    role: Role;
    age: number | undefined;
    language: string | undefined;
    institution: string | undefined;
  }) => Promise<void>;
  demoLogin: (demoUser: DemoUser) => Promise<void>;
  switchRole: (role: Role) => Promise<void>;
  signOut: () => Promise<void>;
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

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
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
    preferred_language: (meta["language"] as string) ?? "en",
    support_needs: [],
    learning_preferences: [],
    interests: [],
    connection_code: randomCode(),
    onboarded: true,
    accessibility: {},
    streak_days: 0,
    last_active_date: new Date().toISOString().split("T")[0] ?? null,
    stars: 0,
    rainbow_points: 0,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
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
          setCurrentUser(s.user);
          const meta = s.user.user_metadata ?? {};
          const userRole = (meta["role"] as Role) || savedRole || "student";
          setRole(userRole);
          writeRoleStorage(userRole);
          writeDemoStorage(null);
          setDemo(null);
        } else if (savedDemo) {
          setCurrentUser(null);
          setSession(null);
          setDemo(savedDemo);
          setRole(savedDemo.role);
          writeRoleStorage(savedDemo.role);
        } else {
          setSession(null);
          setCurrentUser(null);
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
        setCurrentUser(s.user);
        const meta = s.user.user_metadata ?? {};
        const userRole = (meta["role"] as Role) || readRoleStorage() || "student";
        setRole(userRole);
        writeRoleStorage(userRole);
        writeDemoStorage(null);
        setDemo(null);
      } else {
        setSession(null);
        setCurrentUser(null);
        const savedDemo = readDemoStorage();
        if (savedDemo) {
          setDemo(savedDemo);
          setRole(savedDemo.role);
          writeRoleStorage(savedDemo.role);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.status === 400) {
        throw new Error("Invalid credentials. Please check your email and password.");
      }
      if (error.message?.toLowerCase().includes("network")) {
        throw new Error("Network error. Please check your connection and try again.");
      }
      throw error;
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string, role: Role) => {
      await signIn(email, password);
      writeRoleStorage(role);
      setRole(role);
    },
    [signIn],
  );

  const signUp = useCallback(
    async (data: {
      email: string;
      password: string;
      fullName: string;
      role: Role;
      age: number | undefined;
      language: string | undefined;
      institution: string | undefined;
    }) => {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            fullName: data.fullName,
            role: data.role,
            age: data.age,
            language: data.language,
            institution: data.institution,
          },
        },
      });
      if (error) {
        const msg = error.message?.toLowerCase() ?? "";
        if (msg.includes("already registered") || msg.includes("email already") || msg.includes("unique")) {
          throw new Error("This email is already registered. Please log in instead.");
        }
        if (msg.includes("network")) {
          throw new Error("Network error. Please check your connection and try again.");
        }
        throw error;
      }
      writeRoleStorage(data.role);
      setRole(data.role);
    },
    [],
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
    await supabase.auth.signOut().catch(() => {});
    setSession(null);
    setCurrentUser(null);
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
    setCurrentUser(null);
    await router.navigate({ to: "/", replace: true });
  }, [router]);

  const refresh = useCallback(async () => {
    const savedRole = readRoleStorage();
    const savedDemo = readDemoStorage();
    try {
      const { data } = await supabase.auth.refreshSession();
      if (data.session) {
        setSession(data.session);
        setCurrentUser(data.session.user);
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
    const isLoggedIn = !!session?.user || !!demo;
    const profile = buildProfile(currentUser, demo);
    const student = buildStudent(currentUser, demo, role);
    return {
      loading,
      isLoggedIn,
      role,
      profile,
      student,
      currentUser,
      user: currentUser,
      session,
      login,
      signIn,
      signup,
      signUp,
      demoLogin,
      switchRole,
      signOut,
      refresh,
    };
  }, [loading, session, currentUser, demo, role, login, signIn, signup, signUp, demoLogin, switchRole, signOut, refresh]);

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
