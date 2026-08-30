import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export async function isAuthenticated(): Promise<boolean> {
  if (typeof window !== "undefined") {
    try {
      const demoRaw = localStorage.getItem("ableverse_demo_auth");
      if (demoRaw) {
        const demo = JSON.parse(demoRaw) as { isDemo: boolean };
        if (demo?.isDemo) return true;
      }
    } catch {
      // ignore parse errors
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

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Authentication required");
  }
  return user;
}
