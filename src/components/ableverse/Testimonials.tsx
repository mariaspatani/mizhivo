import { motion } from "framer-motion";
import { Reveal, SectionHeading } from "./motion";

const quotes = [
  {
    quote:
      "My son used to hide from screens. Now he asks for Story Forest every evening and reads three pages out loud.",
    name: "Priya",
    role: "Parent of a 7-year-old with autism",
    emoji: "👩",
    tone: "bg-sky/15",
  },
  {
    quote:
      "The visual routine cards changed our mornings completely. No more meltdowns before school.",
    name: "Daniel",
    role: "Parent of a child with ADHD",
    emoji: "🧑",
    tone: "bg-sun/25",
  },
  {
    quote:
      "I can adapt one lesson for eleven different learners in minutes. It respects every child's pace.",
    name: "Ms. Rekha",
    role: "Special educator",
    emoji: "👩‍🏫",
    tone: "bg-mint/25",
  },
  {
    quote:
      "Session notes, goals and family updates finally live in one place. Parents feel included again.",
    name: "Arjun",
    role: "Speech therapist",
    emoji: "👨‍⚕️",
    tone: "bg-grape/20",
  },
];

export function Testimonials() {
  return (
    <section id="stories" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Happy Families"
          title="Little wins, big smiles"
          subtitle="Stories from the parents, teachers and therapists who grow with us."
        />
        <div className="grid gap-8 sm:grid-cols-2">
          {quotes.map((item, i) => (
            <Reveal key={item.name} delay={i * 0.08}>
              <motion.figure
                whileHover={{ y: -8, rotate: i % 2 ? 0.8 : -0.8 }}
                transition={{ type: "spring", stiffness: 250, damping: 16 }}
                className="h-full"
              >
                <blockquote
                  className={`glass relative rounded-[1.75rem] rounded-bl-md p-7 text-lg leading-relaxed ${item.tone}`}
                >
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3 pl-2">
                  <span
                    className="grid size-12 place-items-center rounded-full bg-card text-2xl shadow-[var(--shadow-soft)]"
                    aria-hidden="true"
                  >
                    {item.emoji}
                  </span>
                  <span>
                    <span className="block font-extrabold">{item.name}</span>
                    <span className="block text-sm text-muted-foreground">{item.role}</span>
                  </span>
                </figcaption>
              </motion.figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}