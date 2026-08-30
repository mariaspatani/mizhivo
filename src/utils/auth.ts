import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Role } from "@/lib/auth";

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
          const demo = JSON.parse(demoRaw) as { role: Role };
          if (demo.role === "student" || demo.role === "parent" || demo.role === "teacher") {
            return demo.role;
          }
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* ignore */
    }

    try {
      const saved = localStorage.getItem("ableverse_role");
      if (saved === "student" || saved === "parent" || saved === "teacher") {
        return saved;
      }
    } catch {
      /* ignore */
    }
  }

  try {
    const { data } = await supabase.auth.getSession();
    const meta = data.session?.user?.user_metadata;
    const r = meta?.["role"] as unknown;
    if (r === "student" || r === "parent" || r === "teacher") return r;
  } catch {
    /* ignore */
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
