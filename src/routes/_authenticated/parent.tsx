import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell, PARENT_NAV } from "@/components/app/AppShell";

export const Route = createFileRoute("/_authenticated/parent")({
  component: ParentLayout,
});

function ParentLayout() {
  return (
    <AppShell role="parent" nav={PARENT_NAV}>
      <Outlet />
    </AppShell>
  );
}