import { createFileRoute } from "@tanstack/react-router";
import { StaffPortalWorkspace } from "@/components/app/StaffPortalWorkspace";

export const Route = createFileRoute("/_authenticated/speech-specialist/dashboard")({
  component: SpeechSpecialistDashboard,
});

function SpeechSpecialistDashboard() {
  return (
    <StaffPortalWorkspace
      portalRole="speech_specialist"
      emoji="🗣️"
      title="Speech & Language Specialist Portal"
      subtitle="Communication goals, picture naming, listening & pronunciation practice"
      disclaimer="Educational communication-practice workspace only — does not provide clinical speech-language diagnosis or therapy."
      focusLabel="Communication & Speech"
      aiPlaceholder="e.g., 5-minute picture-naming activity for everyday words"
      resources={[
        {
          id: "sp-naming",
          title: "Picture Naming & Repetition",
          category: "Vocabulary",
          emoji: "🍎",
          description: "Audio-supported everyday words with optional microphone check.",
          kind: "module",
          refSlug: "/student/pronunciation",
        },
        {
          id: "sp-words",
          title: "Bilingual Word Matching (EN + ML)",
          category: "Communication",
          emoji: "🔤",
          description: "Picture-to-word matching in English and Malayalam.",
          kind: "activity",
          refSlug: "word-matching",
        },
        {
          id: "sp-feelings",
          title: "Expressing Feelings & Requests",
          category: "Social Communication",
          emoji: "💬",
          description: "Practice kind everyday phrases like Thank You and Please.",
          kind: "activity",
          refSlug: "emotion-recognition",
        },
        {
          id: "sp-listen",
          title: "Gentle Listening & Sound Matching",
          category: "Listening",
          emoji: "🎧",
          description: "Listen to Lumi pronounce words clearly and match pictures.",
          kind: "material",
          refSlug: "first-words",
        },
      ]}
    />
  );
}
