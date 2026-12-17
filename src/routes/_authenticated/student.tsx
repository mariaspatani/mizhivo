import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, STUDENT_NAV } from "@/components/app/AppShell";
import { getCurrentRole } from "@/utils/auth";

export const Route = createFileRoute("/_authenticated/student")({
  beforeLoad: async () => {
    const role = await getCurrentRole();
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
