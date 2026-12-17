import { useNavigate } from "@tanstack/react-router";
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
  const navigate = useNavigate();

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
                  d="M14 18 C22 30 30 40 36 46 C44 34 50 20 58 14 C66 24 70 40 76 50 C58 54 34 62 24 78 C34 86 44 86 52 84 C68 78 80 78 90 80"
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
                  onClick={() => void navigate({ to: "/guest/dashboard" })}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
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