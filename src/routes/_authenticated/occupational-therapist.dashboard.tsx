import { createFileRoute } from "@tanstack/react-router";
import { StaffPortalWorkspace } from "@/components/app/StaffPortalWorkspace";

export const Route = createFileRoute("/_authenticated/occupational-therapist/dashboard")({
  component: OtDashboard,
});

function OtDashboard() {
  return (
    <StaffPortalWorkspace
      portalRole="occupational_therapist"
      emoji="🖐️"
      title="Occupational Therapist Portal"
      subtitle="Fine motor practice, accessible interaction, daily living skills & progress notes"
      disclaimer="Learning-support and accessibility workspace only — not an automated clinical assessment tool."
      focusLabel="Motor & Daily Living Skills"
      aiPlaceholder="e.g., Large-target hand-eye coordination activity without small dragging"
      resources={[
        {
          id: "ot-large-targets",
          title: "Large-Target Switch & Tap Practice",
          category: "Cerebral Palsy / Motor Access",
          emoji: "🖱️",
          description: "Reduced-precision tap activities with keyboard Tab/Enter support.",
          kind: "module",
          refSlug: "/student/modules",
        },
        {
          id: "ot-daily-living",
          title: "Everyday Daily Living Routines",
          category: "Daily Living Skills",
          emoji: "🪥",
          description: "Visual step-by-step morning, mealtime, and school bag checklists.",
          kind: "module",
          refSlug: "/student/modules",
        },
        {
          id: "ot-colors-shapes",
          title: "Colours, Shapes & Hand-Eye Matching",
          category: "Hand-Eye Coordination",
          emoji: "🎨",
          description: "Calm visual matching with large accessible cards.",
          kind: "activity",
          refSlug: "colors-shapes",
        },
        {
          id: "ot-memory",
          title: "Memory Garden Pattern Practice",
          category: "Cognitive & Motor",
          emoji: "🧠",
          description: "Paced visual memory cards with zero time pressure.",
          kind: "activity",
          refSlug: "memory-game",
        },
      ]}
    />
  );
}
