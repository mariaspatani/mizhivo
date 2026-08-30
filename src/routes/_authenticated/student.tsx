import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell, STUDENT_NAV } from "@/components/app/AppShell";

export const Route = createFileRoute("/_authenticated/student")({
  component: StudentLayout,
});

function StudentLayout() {
  return (
    <AppShell role="student" nav={STUDENT_NAV}>
      <Outlet />
    </AppShell>
  );
}
