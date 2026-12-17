import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, SPECIAL_EDUCATOR_NAV } from "@/components/app/AppShell";
import { homePathForRole } from "@/lib/auth";
import { getCurrentRole } from "@/utils/auth";

export const Route = createFileRoute("/_authenticated/special-educator")({
  beforeLoad: async () => {
    const role = await getCurrentRole();
    if (role !== "special_educator") {
      throw redirect({ to: homePathForRole(role) });
    }
  },
  component: SpecialEducatorLayout,
});

function SpecialEducatorLayout() {
  return (
    <AppShell role="special_educator" nav={SPECIAL_EDUCATOR_NAV} tone="pro">
      <Outlet />
    </AppShell>
  );
}
