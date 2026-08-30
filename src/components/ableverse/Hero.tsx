import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import { Rocket, Bot } from "lucide-react";
import heroImage from "@/assets/hero-children.png";
import { PlayButton } from "./PlayButton";

const badges = [
  { emoji: "🧠", label: "Autism friendly" },
  { emoji: "🎯", label: "ADHD ready" },
  { emoji: "📖", label: "Dyslexia support" },
  { emoji: "🦽", label: "Fully accessible" },
];

export function Hero() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, reduced ? 0 : 90]);

  return (
    <section id="top" className="relative px-4 pt-36 pb-20 sm:pt-44">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 80, damping: 18 }}
        >
          <span className="glass inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-primary">
            <span aria-hidden="true">🌈</span> A magical world built for every ability
          </span>
          <h1 className="mt-6 font-display text-5xl leading-[1.05] font-extrabold text-foreground sm:text-6xl xl:text-7xl">
            Every Ability Matters.
            <span className="text-gradient block">Every Child Shines.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            An AI-powered inclusive learning platform where children, parents, teachers and
            therapists learn, grow and celebrate together.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <PlayButton tone="sky" size="lg" onClick={() => void navigate({ to: "/login" })}>
              <Rocket className="size-5" aria-hidden="true" />
              Start Learning
            </PlayButton>
            <PlayButton tone="glass" size="lg" onClick={() => void navigate({ to: "/login" })}>
              <Bot className="size-5" aria-hidden="true" />
              Meet AI Buddy
            </PlayButton>
          </div>
          <ul className="mt-10 flex flex-wrap gap-3">
            {badges.map((badge, i) => (
              <motion.li
                key={badge.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.09, type: "spring", stiffness: 220 }}
                className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold"
              >
                <span aria-hidden="true">{badge.emoji}</span>
                {badge.label}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div style={{ y }} className="relative">
          <div className="absolute inset-6 rounded-[3rem] bg-[image:var(--gradient-fresh)] opacity-25 blur-2xl" />
          <div className="glass relative rounded-[2.5rem] p-4 sm:p-8">
            <motion.img
              src={heroImage}
              alt="Children with different abilities learning together with a friendly AI robot: a child in a wheelchair, a child with a hearing aid, a child with headphones, a child reading and a child with a white cane"
              width={1536}
              height={1152}
              className="w-full drop-shadow-xl"
              animate={reduced ? {} : { y: [0, -12, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="glass absolute -top-5 left-6 rounded-2xl px-4 py-2 text-sm font-extrabold text-primary"
              animate={reduced ? {} : { y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            >
              ⭐ 12 stars earned today
            </motion.div>
            <motion.div
              className="glass absolute -bottom-6 right-4 rounded-2xl px-4 py-2 text-sm font-extrabold text-secondary-foreground"
              animate={reduced ? {} : { y: [0, 10, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            >
              🎵 Music Mountain unlocked!
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}