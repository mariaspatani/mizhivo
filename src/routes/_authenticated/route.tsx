import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

async function hasAuthenticatedSession(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  try {
    const demoRaw = localStorage.getItem("ableverse_demo_auth");
    if (demoRaw) {
      const demo = JSON.parse(demoRaw) as { isDemo: boolean };
      if (demo?.isDemo) return true;
    }
  } catch {
    // ignore parse errors
  }

  try {
    const { data } = await supabase.auth.getSession();
    return !!data.session;
  } catch {
    return false;
  }
}

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    if (typeof window === "undefined") return { user: null };

    const authed = await hasAuthenticatedSession();
    if (!authed) {
      throw redirect({ to: "/login" });
    }
    return { user: authed };
  },
  component: () => <Outlet />,
});
