import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell, TEACHER_NAV } from "@/components/app/AppShell";

export const Route = createFileRoute("/_authenticated/teacher")({
  component: TeacherLayout,
});

function TeacherLayout() {
  return (
    <AppShell role="teacher" nav={TEACHER_NAV} tone="pro">
      <Outlet />
    </AppShell>
  );
}