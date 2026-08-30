import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, STUDENT_NAV } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";

async function resolveCurrentRole(): Promise<"student" | "parent" | "teacher"> {
  const fallback = ((): "student" | "parent" | "teacher" => {
    try {
      const saved = localStorage.getItem("ableverse_role");
      if (saved === "student" || saved === "parent" || saved === "teacher") return saved;
    } catch { /* ignore */ }
    const demoRaw = localStorage.getItem("ableverse_demo_auth");
    if (demoRaw) {
      try {
        const d = JSON.parse(demoRaw) as { role: "student" | "parent" | "teacher" };
        if (d.role === "student" || d.role === "parent" || d.role === "teacher") return d.role;
      } catch { /* ignore */ }
    }
    return "student";
  })();

  try {
    const { data } = await supabase.auth.getSession();
    const s = data.session;
    if (s?.user) {
      const meta = s.user.user_metadata ?? {};
      const r = meta["role"] as unknown;
      if (r === "student" || r === "parent" || r === "teacher") return r;
    }
  } catch { /* ignore */ }

  return fallback;
}

export const Route = createFileRoute("/_authenticated/student")({
  beforeLoad: async () => {
    const role = await resolveCurrentRole();
    if (role !== "student") {
      throw redirect({ to: `/${role}/dashboard` });
    }
  },
  component: StudentLayout,
});

function StudentLayout() {
  return (
    <AppShell role="student" nav={STUDENT_NAV}>
      <Outlet />
    </AppShell>
  );
}
