import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, TEACHER_NAV } from "@/components/app/AppShell";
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

export const Route = createFileRoute("/_authenticated/teacher")({
  beforeLoad: async () => {
    const role = await resolveCurrentRole();
    if (role !== "teacher") {
      throw redirect({ to: `/${role}/dashboard` });
    }
  },
  component: TeacherLayout,
});

function TeacherLayout() {
  return (
    <AppShell role="teacher" nav={TEACHER_NAV} tone="pro">
      <Outlet />
    </AppShell>
  );
}