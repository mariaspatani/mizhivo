import { motion } from "framer-motion";
import parentChild from "@/assets/parent-child.png";
import { Reveal, SectionHeading } from "./motion";

const cards = [
  { emoji: "📊", title: "Child Progress", note: "Daily learning progress in bright, easy circles.", tone: "bg-sky/15" },
  { emoji: "📅", title: "Daily Routine", note: "A visual schedule for study, play, therapy and sleep.", tone: "bg-mint/25" },
  { emoji: "🌼", title: "Lumi for Parents", note: "Ask Lumi anything about learning, emotions, routines and daily parenting questions.", tone: "bg-grape/20" },
  { emoji: "📚", title: "Resource Library", note: "Articles, videos, activities and printable guides.", tone: "bg-sun/25" },
  { emoji: "👩‍⚕️", title: "Therapist Connect", note: "Book sessions and chat with professionals.", tone: "bg-coral/20" },
  { emoji: "💬", title: "Parent Community", note: "Share stories and cheer each other on.", tone: "bg-sky/15" },
  { emoji: "🏆", title: "Milestones", note: "Badges, stars and certificates for every win.", tone: "bg-sun/25" },
  { emoji: "📄", title: "Weekly Reports", note: "Download a beautiful summary every Sunday.", tone: "bg-mint/25" },
];

const rings = [
  { label: "Speech", value: 78, tone: "text-sky" },
  { label: "Reading", value: 64, tone: "text-coral" },
  { label: "Focus", value: 91, tone: "text-mint" },
];

function ProgressRing({ value, label, tone }: { value: number; label: string; tone: string }) {
  const circumference = 2 * Math.PI * 32;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative size-24">
        <svg viewBox="0 0 80 80" className={`size-full -rotate-90 ${tone}`} aria-hidden="true">
          <circle cx="40" cy="40" r="32" strokeWidth="10" className="stroke-muted" fill="none" />
          <motion.circle
            cx="40"
            cy="40"
            r="32"
            strokeWidth="10"
            stroke="currentColor"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            whileInView={{ strokeDashoffset: circumference * (1 - value / 100) }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center font-display text-xl font-extrabold">
          {value}%
        </span>
      </div>
      <span className="text-sm font-bold text-muted-foreground">{label}</span>
    </div>
  );
}

export function ParentsCorner() {
  return (
    <section id="parents" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Parents Corner"
          title="You are part of the adventure too"
          subtitle="Everything you need to understand, support and celebrate your child — in one warm place."
        />

        <Reveal className="mb-10">
          <div className="glass grid items-center gap-8 rounded-[2.5rem] p-8 lg:grid-cols-[1fr_1fr] sm:p-12">
            <img
              src={parentChild}
              alt="A smiling parent sitting with their child, looking together at a colourful progress screen"
              width={1024}
              height={1024}
              loading="lazy"
              className="mx-auto w-72 animate-float-slow sm:w-96"
            />
            <div>
              <h3 className="font-display text-2xl font-extrabold sm:text-3xl">
                This week with Aarav 🌟
              </h3>
              <p className="mt-2 text-muted-foreground">
                Playful snapshots instead of spreadsheets — always in plain, friendly language.
              </p>
              <div className="mt-8 flex flex-wrap justify-between gap-6">
                {rings.map((ring) => (
                  <ProgressRing key={ring.label} {...ring} />
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, i) => (
            <Reveal key={card.title} delay={i * 0.05}>
              <motion.article
                whileHover={{ y: -10 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className={`glass h-full rounded-[1.5rem] p-6 ${card.tone}`}
              >
                <span className="text-4xl" aria-hidden="true">
                  {card.emoji}
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-foreground">{card.title}</h3>
                <p className="mt-2 text-base text-muted-foreground">{card.note}</p>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}