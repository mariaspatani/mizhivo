import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, TEACHER_NAV } from "@/components/app/AppShell";
import { homePathForRole } from "@/lib/auth";
import { getCurrentRole } from "@/utils/auth";

export const Route = createFileRoute("/_authenticated/teacher")({
  beforeLoad: async () => {
    const role = await getCurrentRole();
    if (role !== "teacher") {
      throw redirect({ to: homePathForRole(role) });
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
