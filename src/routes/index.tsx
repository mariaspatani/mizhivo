import { createFileRoute } from "@tanstack/react-router";
import { Ambience } from "@/components/ableverse/Ambience";
import { Nav } from "@/components/ableverse/Nav";
import { Hero } from "@/components/ableverse/Hero";
import { Support } from "@/components/ableverse/Support";
import { Zones } from "@/components/ableverse/Zones";
import { LumiTeacher } from "@/components/ableverse/AiBuddy";
import { ParentsCorner } from "@/components/ableverse/ParentsCorner";
import { Portals } from "@/components/ableverse/Portals";
import { Rewards } from "@/components/ableverse/Rewards";
import { Testimonials } from "@/components/ableverse/Testimonials";
import { Faq } from "@/components/ableverse/Faq";
import { Footer } from "@/components/ableverse/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AbleVerse — Every Ability Matters, Every Child Shines" },
      {
        name: "description",
        content:
          "AbleVerse is an AI-powered inclusive learning world for children with autism, ADHD, dyslexia, speech delay and more — with tools for parents, teachers and therapists.",
      },
      { property: "og:title", content: "AbleVerse — Every Ability Matters, Every Child Shines" },
      {
        property: "og:description",
        content:
          "A magical, accessible learning world where every child learns, grows and celebrates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-sky focus:px-6 focus:py-3 focus:font-bold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Ambience />
      <Nav />
      <main id="main">
        <Hero />
        <Support />
        <Zones />
        <LumiTeacher />
        <ParentsCorner />
        <Portals />
        <Rewards />
        <Testimonials />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
