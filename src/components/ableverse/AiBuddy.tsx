import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import { Mic, MessageCircleHeart } from "lucide-react";
import { PlayButton } from "./PlayButton";
import { Reveal } from "./motion";

export function LumiTeacher() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [listening, setListening] = useState(false);

  return (
    <section id="buddy" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[2.5rem] p-8 sm:p-14">
            <div className="absolute -top-24 -right-16 size-72 rounded-full bg-[image:var(--gradient-cool)] opacity-25 blur-3xl" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="relative mx-auto w-64 sm:w-80">
                <motion.img
                  src="/lumi.png"
                  alt="Lumi by Mizhivo, the friendly learning guide, waving hello"
                  width={1024}
                  height={1024}
                  loading="lazy"
                  className="w-full drop-shadow-2xl"
                  animate={reduced ? {} : { y: [0, -14, 0], rotate: [-2, 2, -2] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                />
                <span className="absolute top-4 -left-4 animate-twinkle text-3xl" aria-hidden="true">
                  ✨
                </span>
                <span
                  className="absolute bottom-10 -right-2 animate-twinkle text-2xl"
                  style={{ animationDelay: "1.2s" }}
                  aria-hidden="true"
                >
                  ⭐
                </span>
              </div>

              <div>
                <span className="glass inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-primary">
                  <span aria-hidden="true">🌈</span> Meet Lumi by Mizhivo
                </span>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 180, damping: 14 }}
                  className="relative mt-6 rounded-[1.5rem] rounded-bl-md bg-card p-6 shadow-[var(--shadow-soft)]"
                >
                  <p className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                    "Hi! I&apos;m Lumi 🌈 Your friendly learning guide. Let&apos;s learn together at your own pace."
                  </p>
                </motion.div>
                <p className="mt-6 max-w-lg text-lg text-muted-foreground">
                  Lumi reads stories aloud, explains lessons with pictures and voice, helps you practise, celebrates your progress, and speaks in the language you&apos;re most comfortable with.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <PlayButton tone="grape" size="lg" onClick={() => void navigate({ to: "/login" })}>
                    <MessageCircleHeart className="size-5" aria-hidden="true" />
                    💜 Chat with Lumi
                  </PlayButton>
                  <PlayButton
                    tone="mint"
                    size="lg"
                    onClick={() => setListening((v) => !v)}
                    aria-pressed={listening}
                  >
                    <span className="relative grid place-items-center">
                      <Mic className="size-5" aria-hidden="true" />
                      {listening ? (
                        <span className="absolute size-5 animate-pulse-ring rounded-full bg-mint-foreground/40" />
                      ) : null}
                    </span>
                    {listening ? "Listening…" : "🎤 Talk with Lumi"}
                  </PlayButton>
                </div>
                {listening ? (
                  <div className="mt-6 flex items-end gap-1.5" aria-live="polite">
                    <span className="sr-only">Lumi is listening</span>
                    {Array.from({ length: 14 }).map((_, i) => (
                      <motion.span
                        key={i}
                        className="w-2 rounded-full bg-sky"
                        animate={{ height: [8, 28 + (i % 5) * 8, 8] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.06 }}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
