import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, PARENT_NAV } from "@/components/app/AppShell";
import { homePathForRole } from "@/lib/auth";
import { getCurrentRole } from "@/utils/auth";

export const Route = createFileRoute("/_authenticated/parent")({
  beforeLoad: async () => {
    const role = await getCurrentRole();
    if (role !== "parent") {
      throw redirect({ to: homePathForRole(role) });
    }
  },
  component: ParentLayout,
});

function ParentLayout() {
  return (
    <AppShell role="parent" nav={PARENT_NAV}>
      <Outlet />
    </AppShell>
  );
}
