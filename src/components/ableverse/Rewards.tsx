import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import rewardIsland from "@/assets/reward-island.png";
import { PlayButton } from "./PlayButton";
import { Reveal, SectionHeading } from "./motion";

const rewards = [
  { emoji: "⭐", title: "Stars", note: "Earned for every finished activity." },
  { emoji: "🏅", title: "Badges", note: "Milestones for bravery and practice." },
  { emoji: "🎁", title: "Treasure Box", note: "Surprise unlocks every Friday." },
  { emoji: "🧸", title: "New Characters", note: "Collect friends for your world." },
  { emoji: "🌈", title: "Rainbow Points", note: "Trade them for new adventures." },
];

const confettiTones = ["bg-sky", "bg-mint", "bg-sun", "bg-coral", "bg-grape"];

function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 46 }).map((_, i) => (
        <motion.span
          key={i}
          className={`absolute top-0 size-3 rounded-sm ${confettiTones[i % confettiTones.length]}`}
          style={{ left: `${(i * 97) % 100}%` }}
          initial={{ y: -40, opacity: 0, rotate: 0 }}
          animate={{ y: ["-10%", "115%"], opacity: [0, 1, 1, 0], rotate: 540 }}
          transition={{ duration: 2.4 + (i % 5) * 0.35, ease: "easeIn", delay: (i % 9) * 0.06 }}
        />
      ))}
    </div>
  );
}

export function Rewards() {
  const [celebrating, setCelebrating] = useState(false);
  const [stars, setStars] = useState(120);

  const celebrate = () => {
    setStars((s) => s + 10);
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 2800);
  };

  return (
    <section id="rewards" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Rewards"
          title="Welcome to Reward Island"
          subtitle="Every bit of effort counts here — progress is always worth a party."
        />
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[2.5rem] p-8 sm:p-12">
            <AnimatePresence>{celebrating ? <Confetti /> : null}</AnimatePresence>
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
              <img
                src={rewardIsland}
                alt="A floating island with a castle, treasure chest of gold stars, medals, balloons and a rainbow"
                width={1280}
                height={960}
                loading="lazy"
                className="mx-auto w-full max-w-lg animate-float-slow"
              />
              <div>
                <p className="font-display text-5xl font-extrabold text-gradient">{stars} ⭐</p>
                <p className="mt-2 text-lg text-muted-foreground">Rainbow points collected</p>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                  {rewards.map((reward, i) => (
                    <motion.li
                      key={reward.title}
                      whileHover={{ y: -8, scale: 1.03 }}
                      transition={{ type: "spring", stiffness: 280, damping: 15 }}
                      className="rounded-[1.5rem] bg-card p-4 shadow-[var(--shadow-soft)]"
                    >
                      <span
                        className="text-3xl animate-float"
                        style={{ animationDelay: `${i * 0.4}s` }}
                        aria-hidden="true"
                      >
                        {reward.emoji}
                      </span>
                      <h3 className="mt-2 font-extrabold">{reward.title}</h3>
                      <p className="text-sm text-muted-foreground">{reward.note}</p>
                    </motion.li>
                  ))}
                </ul>
                <PlayButton tone="sun" size="lg" className="mt-8" onClick={celebrate}>
                  🎉 Open Treasure Box
                </PlayButton>
                <p className="sr-only" aria-live="polite">
                  {celebrating ? `Hooray! You now have ${stars} rainbow points.` : ""}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}