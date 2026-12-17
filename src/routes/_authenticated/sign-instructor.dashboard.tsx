import { createFileRoute } from "@tanstack/react-router";
import { StaffPortalWorkspace } from "@/components/app/StaffPortalWorkspace";

export const Route = createFileRoute("/_authenticated/sign-instructor/dashboard")({
  component: SignInstructorDashboard,
});

function SignInstructorDashboard() {
  return (
    <StaffPortalWorkspace
      portalRole="sign_instructor"
      emoji="🤟"
      title="Sign Language Instructor Portal"
      subtitle="Indian Sign Language (ISL) A–Z, vocabulary, captioned videos & camera practice"
      disclaimer="Includes curated ISL educational references and experimental MediaPipe hand-landmark practice for supported alphabet shapes."
      focusLabel="Indian Sign Language"
      aiPlaceholder="e.g., Visual ISL greeting lesson for beginners"
      resources={[
        {
          id: "isl-az",
          title: "ISL A–Z Alphabet & Hand Guides",
          category: "ISL Alphabet",
          emoji: "🔤",
          description: "Step-by-step finger position cues for all 26 letters.",
          kind: "module",
          refSlug: "/student/sign-language",
        },
        {
          id: "isl-vocab",
          title: "Everyday ISL Vocabulary (10 Signs)",
          category: "ISL Vocabulary",
          emoji: "👋",
          description: "Hello, Thank You, Please, Sorry, Water, Food, Family, Help, Happy, School.",
          kind: "module",
          refSlug: "/student/sign-language",
        },
        {
          id: "isl-videos",
          title: "Captioned ISL Educational Videos",
          category: "Video Lessons",
          emoji: "🎬",
          description: "Curated ISLRTC & Deaf Enabled Foundation alphabet lessons.",
          kind: "material",
          refSlug: "/student/sign-language",
        },
        {
          id: "isl-camera",
          title: "MediaPipe Camera Practice (Supported Signs)",
          category: "Interactive Practice",
          emoji: "📷",
          description: "Practice A, B, C, D, F, I, L, O, U, V, W, Y with live hand landmarks.",
          kind: "module",
          refSlug: "/student/sign-language",
        },
      ]}
    />
  );
}
