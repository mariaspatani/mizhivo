import { createFileRoute } from "@tanstack/react-router";
import { StaffPortalWorkspace } from "@/components/app/StaffPortalWorkspace";

export const Route = createFileRoute("/_authenticated/special-educator/dashboard")({
  component: SpecialEducatorDashboard,
});

function SpecialEducatorDashboard() {
  return (
    <StaffPortalWorkspace
      portalRole="special_educator"
      emoji="🧩"
      title="Special Educator Portal"
      subtitle="Individualized learning plans, adapted materials & teacher collaboration"
      disclaimer="Educational learning-support portal — accommodations and observations support classroom learning and are not clinical or medical diagnoses."
      focusLabel="Individualized Learning"
      aiPlaceholder="e.g., First-Then visual schedule for phonics practice"
      resources={[
        {
          id: "se-routine",
          title: "Visual Daily Schedule & First–Then",
          category: "Autism Support",
          emoji: "🗓️",
          description: "Predictable step-by-step routine cards with calm transitions.",
          kind: "module",
          refSlug: "/student/modules",
        },
        {
          id: "se-phonics",
          title: "Adapted Phonics & Word Building",
          category: "Dyslexia Support",
          emoji: "📖",
          description: "OpenDyslexic-friendly reading with highlighted audio cues.",
          kind: "activity",
          refSlug: "reading-practice",
        },
        {
          id: "se-focus",
          title: "Short Focus Sprint & Memory Game",
          category: "ADHD Support",
          emoji: "⚡",
          description: "Bite-sized 5-minute interactive attention challenges.",
          kind: "activity",
          refSlug: "focus-activity",
        },
        {
          id: "se-social",
          title: "Feelings & Social Story Check",
          category: "Social & Emotional",
          emoji: "😊",
          description: "Gentle emotion recognition and calm-down choices.",
          kind: "activity",
          refSlug: "emotion-recognition",
        },
      ]}
    />
  );
}
