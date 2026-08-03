import { motion } from "framer-motion";
import { Reveal, SectionHeading } from "./motion";

const groups = [
  { emoji: "🧠", title: "Autism", note: "Calm, predictable lessons with sensory-safe pacing.", tone: "bg-sky/15 text-primary" },
  { emoji: "📖", title: "Dyslexia", note: "Letter games, read-aloud and friendly fonts.", tone: "bg-coral/20 text-coral-foreground" },
  { emoji: "🎯", title: "ADHD", note: "Short bursts, movement breaks and instant rewards.", tone: "bg-sun/25 text-sun-foreground" },
  { emoji: "💬", title: "Speech Delay", note: "Voice practice with a patient AI listener.", tone: "bg-mint/25 text-mint-foreground" },
  { emoji: "👂", title: "Hearing Impairment", note: "Captions, sign videos and visual cues.", tone: "bg-grape/20 text-grape-foreground" },
  { emoji: "👁", title: "Visual Impairment", note: "Audio-first lessons and screen-reader support.", tone: "bg-sky/15 text-primary" },
  { emoji: "🦽", title: "Physical Disabilities", note: "Switch, keyboard and single-tap play.", tone: "bg-mint/25 text-mint-foreground" },
  { emoji: "❤️", title: "Down Syndrome", note: "Gentle repetition and lots of celebration.", tone: "bg-coral/20 text-coral-foreground" },
];

export function Support() {
  return (
    <section id="support" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Who We Support"
          title="Built with love for every kind of learner"
          subtitle="AbleVerse adapts to each child instead of asking the child to adapt."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map((group, i) => (
            <Reveal key={group.title} delay={i * 0.06}>
              <motion.article
                whileHover={{ y: -10, rotate: i % 2 ? 1.2 : -1.2 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className="glass h-full rounded-[1.5rem] p-6"
              >
                <span
                  className={`grid size-16 place-items-center rounded-[1.25rem] text-3xl ${group.tone}`}
                  aria-hidden="true"
                >
                  {group.emoji}
                </span>
                <h3 className="mt-5 text-xl font-extrabold text-foreground">{group.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{group.note}</p>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}