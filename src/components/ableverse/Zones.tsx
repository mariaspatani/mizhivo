import { motion } from "framer-motion";
import { Reveal, SectionHeading } from "./motion";

const zones = [
  { emoji: "📖", name: "Story Forest", x: 8, y: 12, tone: "bg-mint" },
  { emoji: "🎨", name: "Art Studio", x: 30, y: 40, tone: "bg-coral" },
  { emoji: "🎵", name: "Music Mountain", x: 52, y: 8, tone: "bg-grape" },
  { emoji: "🧩", name: "Puzzle Park", x: 70, y: 44, tone: "bg-sun" },
  { emoji: "🚀", name: "Space Explorer", x: 18, y: 72, tone: "bg-sky" },
  { emoji: "🔤", name: "Letter Garden", x: 46, y: 78, tone: "bg-mint" },
  { emoji: "🏆", name: "Reward Castle", x: 84, y: 74, tone: "bg-coral" },
];

export function Zones() {
  return (
    <section id="zones" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Fun Learning Zones"
          title="Follow the adventure map"
          subtitle="Seven magical places to explore — hop between them any way you like."
        />
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[2.5rem] p-6 sm:p-10">
            <div className="absolute inset-0 bg-[image:var(--gradient-sky)] opacity-60" />
            <div className="relative h-[38rem] sm:h-[32rem]">
              <svg
                className="absolute inset-0 size-full text-primary/35"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M12 18 C28 26 26 44 34 46 C48 48 48 16 56 14 C68 12 66 44 74 50 C82 56 30 60 22 76 C16 88 44 86 50 82 C62 74 78 74 88 78"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 2.4, ease: "easeInOut" }}
                />
              </svg>
              {zones.map((zone, i) => (
                <motion.button
                  key={zone.name}
                  type="button"
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${zone.x + 6}%`, top: `${zone.y + 6}%` }}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12, type: "spring", stiffness: 260, damping: 14 }}
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <span className="flex flex-col items-center gap-2">
                    <span
                      className={`grid size-20 place-items-center rounded-[1.5rem] text-4xl shadow-[var(--shadow-soft)] ${zone.tone} animate-float`}
                      style={{ animationDelay: `${i * 0.5}s` }}
                      aria-hidden="true"
                    >
                      {zone.emoji}
                    </span>
                    <span className="glass rounded-full px-4 py-1.5 text-sm font-extrabold whitespace-nowrap">
                      {zone.name}
                    </span>
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}