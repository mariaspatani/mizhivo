import { motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import teacher from "@/assets/teacher.png";
import therapist from "@/assets/therapist.png";
import { PlayButton } from "./PlayButton";
import { Reveal, SectionHeading } from "./motion";

const portals = [
  {
    title: "Teacher Dashboard",
    image: teacher,
    alt: "A cheerful cartoon teacher pointing at a colourful board covered in stars",
    tone: "bg-grape/15",
    button: "grape" as const,
    points: [
      "Class view with each child's pace and mood",
      "One-tap lesson adaptations per ability",
      "Shared notes with parents and therapists",
      "Printable inclusive activity packs",
    ],
  },
  {
    title: "Therapist Dashboard",
    image: therapist,
    alt: "A kind cartoon therapist doing a play session with a small child and soft toys",
    tone: "bg-mint/20",
    button: "mint" as const,
    points: [
      "Goal tracking for speech, motor and social skills",
      "Session planner with AI activity suggestions",
      "Secure video consults with families",
      "Progress timelines you can export",
    ],
  },
];

export function Portals() {
  const navigate = useNavigate();
  return (
    <section id="portals" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Teacher & Therapist Portal"
          title="Grown-up superpowers, kid-friendly design"
          subtitle="Two dedicated spaces that keep everyone around the child perfectly in sync."
        />
        <div className="grid gap-8 lg:grid-cols-2">
          {portals.map((portal, i) => (
            <Reveal key={portal.title} delay={i * 0.1}>
              <motion.article
                whileHover={{ y: -12 }}
                transition={{ type: "spring", stiffness: 240, damping: 18 }}
                className={`glass h-full overflow-hidden rounded-[2rem] p-8 ${portal.tone}`}
              >
                <img
                  src={portal.image}
                  alt={portal.alt}
                  width={900}
                  height={900}
                  loading="lazy"
                  className="mx-auto w-56 animate-float sm:w-64"
                />
                <h3 className="mt-6 font-display text-2xl font-extrabold sm:text-3xl">
                  {portal.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {portal.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-base text-foreground">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-card text-sm">
                        ✓
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <PlayButton tone={portal.button} className="mt-8" onClick={() => void navigate({ to: "/login" })}>
                  Open {portal.title.split(" ")[0]} Portal
                </PlayButton>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}