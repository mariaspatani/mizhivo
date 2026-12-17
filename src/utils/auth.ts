import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { ALL_ROLES, type Role } from "@/lib/auth";

export function isValidRole(value: unknown): value is Role {
  return typeof value === "string" && (ALL_ROLES as string[]).includes(value);
}

export async function isAuthenticated(): Promise<boolean> {
  if (typeof window !== "undefined") {
    try {
      const demoRaw = localStorage.getItem("ableverse_demo_auth");
      if (demoRaw) {
        try {
          const demo = JSON.parse(demoRaw) as { isDemo: boolean };
          if (demo?.isDemo) return true;
        } catch {
          /* ignore parse errors */
        }
      }
    } catch {
      /* ignore */
    }
  }

  try {
    const { data } = await supabase.auth.getSession();
    return !!data.session;
  } catch {
    return false;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data } = await supabase.auth.getUser();
    return data.user;
  } catch {
    return null;
  }
}

export async function getCurrentRole(): Promise<Role> {
  if (typeof window !== "undefined") {
    try {
      const demoRaw = localStorage.getItem("ableverse_demo_auth");
      if (demoRaw) {
        try {
          const demo = JSON.parse(demoRaw) as { role: unknown };
          if (isValidRole(demo.role)) {
            return demo.role;
          }
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* ignore */
    }
  }

  try {
    const { data } = await supabase.auth.getSession();
    const meta = data.session?.user?.user_metadata;
    const r = meta?.["role"] as unknown;
    if (isValidRole(r)) return r;
  } catch {
    /* ignore */
  }

  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem("ableverse_role");
      if (isValidRole(saved)) {
        return saved;
      }
    } catch {
      /* ignore */
    }
  }

  return "student";
}

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Authentication required");
  }
  return user;
}
