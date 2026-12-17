import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, OT_NAV } from "@/components/app/AppShell";
import { homePathForRole } from "@/lib/auth";
import { getCurrentRole } from "@/utils/auth";

export const Route = createFileRoute("/_authenticated/occupational-therapist")({
  beforeLoad: async () => {
    const role = await getCurrentRole();
    if (role !== "occupational_therapist") {
      throw redirect({ to: homePathForRole(role) });
    }
  },
  component: OtLayout,
});

function OtLayout() {
  return (
    <AppShell role="occupational_therapist" nav={OT_NAV} tone="pro">
      <Outlet />
    </AppShell>
  );
}
