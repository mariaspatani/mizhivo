import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AppShell, STUDENT_NAV } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/student")({
  component: StudentLayout,
});

function StudentLayout() {
  const { student, role, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const onOnboarding = location.pathname.startsWith("/student/onboarding");

  useEffect(() => {
    if (loading || role !== "student" || !student) return;
    if (!student.onboarded && !onOnboarding) {
      void navigate({ to: "/student/onboarding", replace: true });
    }
  }, [loading, role, student, onOnboarding, navigate]);

  return (
    <AppShell role="student" nav={STUDENT_NAV}>
      <Outlet />
    </AppShell>
  );
}