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
  login: (email: string, password: string, role: Role) => Promise<void>;
  signup: (data: {
    role: Role;
    fullName: string;
    email: string;
    password: string;
    age?: number;
    language?: string;
    institution?: string;
  }) => Promise<void>;
  demoLogin: (demoUser: DemoUser) => Promise<void>;
  switchRole: (role: Role) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "ableverse_auth";

type StoredAuth = {
  isLoggedIn: boolean;
  role: Role;
  name: string;
  email: string;
  language: string;
  age?: number;
  institution?: string;
};

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

function readStorage(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAuth;
  } catch {
    return null;
  }
}

function writeStorage(data: StoredAuth | null) {
  try {
    if (data === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore
  }
}

function buildProfile(data: StoredAuth): Profile {
  return {
    id: `demo-${data.role}-${btoa(data.email).slice(0, 12)}`,
    full_name: data.name,
    email: data.email,
  };
}

function buildStudent(data: StoredAuth): StudentProfile {
  return {
    user_id: `demo-student-${btoa(data.email).slice(0, 12)}`,
    age: data.age ?? 8,
    preferred_language: data.language ?? "en",
    support_needs: [],
    learning_preferences: [],
    interests: [],
    connection_code: randomCode(),
    onboarded: true,
    accessibility: {},
    streak_days: 3,
    last_active_date: new Date().toISOString().split("T")[0],
    stars: 120,
    rainbow_points: 45,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stored, setStored] = useState<StoredAuth | null>(null);

  useEffect(() => {
    const data = readStorage();
    setStored(data);
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string, role: Role) => {
    const names: Record<Role, string> = {
      student: "Aarav",
      parent: "Priya",
      teacher: "Ms. Lakshmi",
    };
    const data: StoredAuth = {
      isLoggedIn: true,
      role,
      name: names[role],
      email,
      language: "en",
      age: role === "student" ? 8 : undefined,
    };
    writeStorage(data);
    setStored(data);
  }, []);

  const signup = useCallback(
    async (data: {
      role: Role;
      fullName: string;
      email: string;
      password: string;
      age?: number;
      language?: string;
      institution?: string;
    }) => {
      const stored: StoredAuth = {
        isLoggedIn: true,
        role: data.role,
        name: data.fullName,
        email: data.email,
        language: data.language ?? "en",
        age: data.age,
        institution: data.institution,
      };
      writeStorage(stored);
      setStored(stored);
    },
    [],
  );

  const demoLogin = useCallback(async (demoUser: DemoUser) => {
    const data: StoredAuth = {
      isLoggedIn: true,
      role: demoUser.role,
      name: demoUser.name,
      email: demoUser.email,
      language: demoUser.language,
      age: demoUser.age,
      institution: demoUser.institution,
    };
    writeStorage(data);
    setStored(data);
  }, []);

  const switchRole = useCallback(async (role: Role) => {
    if (!stored) return;
    const names: Record<Role, string> = {
      student: "Aarav",
      parent: "Priya",
      teacher: "Ms. Lakshmi",
    };
    const updated: StoredAuth = {
      ...stored,
      role,
      name: names[role],
      age: role === "student" ? 8 : undefined,
    };
    writeStorage(updated);
    setStored(updated);
  }, [stored]);

  const signOut = useCallback(async () => {
    writeStorage(null);
    setStored(null);
    await router.navigate({ to: "/", replace: true });
  }, [router]);

  const refresh = useCallback(async () => {
    const data = readStorage();
    setStored(data);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const isLoggedIn = stored?.isLoggedIn ?? false;
    const role = stored?.role ?? null;
    const profile = stored ? buildProfile(stored) : null;
    const student = stored && stored.role === "student" ? buildStudent(stored) : null;
    return {
      loading,
      isLoggedIn,
      role,
      profile,
      student,
      login,
      signup,
      demoLogin,
      switchRole,
      signOut,
      refresh,
    };
  }, [loading, stored, login, signup, demoLogin, switchRole, signOut, refresh]);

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
