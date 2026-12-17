import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell, SPEECH_SPECIALIST_NAV } from "@/components/app/AppShell";
import { homePathForRole } from "@/lib/auth";
import { getCurrentRole } from "@/utils/auth";

export const Route = createFileRoute("/_authenticated/speech-specialist")({
  beforeLoad: async () => {
    const role = await getCurrentRole();
    if (role !== "speech_specialist") {
      throw redirect({ to: homePathForRole(role) });
    }
  },
  component: SpeechSpecialistLayout,
});

function SpeechSpecialistLayout() {
  return (
    <AppShell role="speech_specialist" nav={SPEECH_SPECIALIST_NAV} tone="pro">
      <Outlet />
    </AppShell>
  );
}
