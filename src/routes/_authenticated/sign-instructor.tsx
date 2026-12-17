import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, SIGN_INSTRUCTOR_NAV } from "@/components/app/AppShell";
import { homePathForRole } from "@/lib/auth";
import { getCurrentRole } from "@/utils/auth";

export const Route = createFileRoute("/_authenticated/sign-instructor")({
  beforeLoad: async () => {
    const role = await getCurrentRole();
    if (role !== "sign_instructor") {
      throw redirect({ to: homePathForRole(role) });
    }
  },
  component: SignInstructorLayout,
});

function SignInstructorLayout() {
  return (
    <AppShell role="sign_instructor" nav={SIGN_INSTRUCTOR_NAV} tone="pro">
      <Outlet />
    </AppShell>
  );
}
