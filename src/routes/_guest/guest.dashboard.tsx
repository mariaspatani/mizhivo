import { Link, createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Panel } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { LEARNING_ZONES } from "@/lib/learning-content";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_guest/guest/dashboard")({
  component: GuestDashboard,
});

const DEMO_SKILLS = [
  { skill: "Reading", value: 72 },
  { skill: "Counting", value: 85 },
  { skill: "Phonics", value: 60 },
  { skill: "Writing", value: 45 },
];

const DEMO_ACHIEVEMENTS = [
  { emoji: "🌟", title: "First Activity", status: "DEMO" },
  { emoji: "⭐", title: "Practice Star", status: "DEMO" },
  { emoji: "📖", title: "Reading Champion", status: "DEMO" },
];

const DEMO_PRACTICE_ITEMS = [
  {
    q: "How many apples are here? 🍎 🍎 🍎",
    options: [
      { label: "2", emoji: "2️⃣", correct: false },
      { label: "3", emoji: "3️⃣", correct: true },
      { label: "5", emoji: "5️⃣", correct: false },
    ],
  },
  {
    q: "Which animal starts with E?",
    options: [
      { label: "Elephant", emoji: "🐘", correct: true },
      { label: "Cat", emoji: "🐱", correct: false },
      { label: "Dog", emoji: "🐶", correct: false },
    ],
  },
];

type Msg = { role: "user" | "assistant"; content: string };

const MAX_GUEST_MSGS = 5;

const LUMI_RESPONSES = [
  "Hi there! I'm Lumi 🌈 I love helping children learn. What would you like to explore today?",
  "That's wonderful! 🌟 Create a free account and I can remember everything we learn together!",
  "Great question! 🎉 Sign up to unlock all my stories, games and activities!",
  "You're doing amazing! 🚀 Join AbleVerse and I'll be your personal learning guide every day.",
  "I've really enjoyed chatting with you! 💛 Create an account so we can keep going — I'll be waiting!",
];

function GuestDashboard() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", content: LUMI_RESPONSES[0]! },
  ]);
  const [input, setInput] = useState("");
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);

  const [demoZoneIdx, setDemoZoneIdx] = useState(0);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [practicePicked, setPracticePicked] = useState<number | null>(null);

  const userMsgCount = msgs.filter((m) => m.role === "user").length;
  const limitReached = userMsgCount >= MAX_GUEST_MSGS;
  const sampleZones = LEARNING_ZONES.slice(0, 3);
  const activeDemoZone = sampleZones[demoZoneIdx]!;
  const activeSlide = activeDemoZone.slides[0]!;
  const activePractice = DEMO_PRACTICE_ITEMS[practiceIdx]!;

  function send() {
    const text = input.trim();
    if (!text || limitReached) return;
    const nextIndex = Math.min(userMsgCount + 1, LUMI_RESPONSES.length - 1);
    const lumiReply = LUMI_RESPONSES[nextIndex]!;
    setMsgs((m) => [
      ...m,
      { role: "user", content: text },
      { role: "assistant", content: lumiReply },
    ]);
    setInput("");
    if (nextIndex >= MAX_GUEST_MSGS - 1) setShowSignupPrompt(true);
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[image:var(--gradient-sky)] px-4 py-8">
      {/* Guest Banner */}
      <div className="mx-auto mb-6 max-w-4xl rounded-[1.5rem] bg-sun/30 px-6 py-4 text-center font-bold text-foreground">
        <span className="text-lg">🌈 You&apos;re exploring AbleVerse in Guest Mode (DEMO).</span>
        <br />
        <span className="text-sm font-semibold text-muted-foreground">
          Sample data below is for preview only — create a free account to save your real learning journey!
        </span>{" "}
        <Link
          to="/signup"
          className="ml-2 inline-flex items-center gap-1 rounded-full bg-sky px-4 py-1 text-sm font-extrabold text-primary-foreground hover:brightness-105"
        >
          Sign up free →
        </Link>
      </div>

      <div className="mx-auto grid max-w-4xl gap-6">
        {/* Header */}
        <div className="text-center">
          <img src="/lumi.png" alt="Lumi" className="mx-auto size-24 drop-shadow-xl" />
          <h1 className="mt-3 font-display text-3xl font-extrabold text-foreground">
            Welcome to AbleVerse! 🌈
          </h1>
          <p className="mt-1 font-semibold text-muted-foreground">
            Try Lumi, explore sample Learning Zones, or play a demo Practice activity.
          </p>
        </div>

        {/* Demo Learning Zones */}
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold">📚 Sample Learning Zones</h2>
            <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {sampleZones.map((z, i) => (
              <button
                key={z.slug}
                type="button"
                onClick={() => setDemoZoneIdx(i)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-extrabold transition",
                  i === demoZoneIdx ? "bg-sky text-primary-foreground" : "bg-card hover:bg-accent",
                )}
              >
                {z.emoji} {z.title}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-5 rounded-[1.5rem] bg-card p-5">
            <span className="text-6xl" aria-hidden="true">
              {activeSlide.visual}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-xl font-extrabold">{activeSlide.title}</h3>
              <p className="font-bold text-grape">{activeSlide.titleMl}</p>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">{activeSlide.instruction}</p>
            </div>
            <PlayButton tone="mint" onClick={() => speak(activeSlide.spokenText, "en")}>
              <Volume2 className="size-4" aria-hidden="true" /> Hear Lesson
            </PlayButton>
          </div>
        </Panel>

        {/* Demo Practice Game */}
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold">🎯 Sample Practice Activity</h2>
            <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
          </div>
          <p className="mt-2 font-display text-lg font-extrabold">{activePractice.q}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {activePractice.options.map((opt, idx) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  setPracticePicked(idx);
                  toast[opt.correct ? "success" : "info"](
                    opt.correct ? "Amazing job! ⭐ Sign up to save your stars!" : "Good try! Try another one 🌱",
                  );
                }}
                className={cn(
                  "flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-card px-4 font-extrabold transition",
                  practicePicked === idx && opt.correct && "bg-mint text-mint-foreground",
                  practicePicked === idx && !opt.correct && "bg-coral/30",
                )}
              >
                <span className="text-2xl" aria-hidden="true">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setPracticeIdx((i) => (i + 1) % DEMO_PRACTICE_ITEMS.length);
                setPracticePicked(null);
              }}
              className="text-sm font-extrabold text-primary hover:underline"
            >
              Try next demo question →
            </button>
          </div>
        </Panel>

        {/* Demo Achievements & Demo Progress */}
        <div className="grid gap-6 md:grid-cols-2">
          <Panel>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">📊 Sample Progress</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <p className="mb-4 mt-1 text-sm font-semibold text-muted-foreground">
              Sign up to track your real progress!
            </p>
            <ul className="grid gap-3">
              {DEMO_SKILLS.map((s) => (
                <li key={s.skill}>
                  <div className="flex justify-between text-sm font-bold">
                    <span>{s.skill}</span>
                    <span>{s.value}%</span>
                  </div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[image:var(--gradient-cool)]"
                      style={{ width: `${s.value}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">🏆 Sample Achievements</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <p className="mb-4 mt-1 text-sm font-semibold text-muted-foreground">
              Earn real stars & badges with a free account.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {DEMO_ACHIEVEMENTS.map((a) => (
                <div key={a.title} className="rounded-2xl bg-[image:var(--gradient-warm)] p-3 text-center text-sun-foreground">
                  <p className="text-3xl" aria-hidden="true">{a.emoji}</p>
                  <p className="mt-1 font-display text-xs font-extrabold">{a.title}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Lumi Mini-Chat */}
        <Panel>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold">
              💬 Try Lumi Chat{" "}
              <span className="text-sm font-bold text-muted-foreground">
                ({MAX_GUEST_MSGS - userMsgCount} messages left)
              </span>
            </h2>
            <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
          </div>

          <div className="mb-3 h-56 space-y-3 overflow-y-auto pr-1">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] rounded-[1.5rem] px-4 py-2.5 text-sm font-semibold leading-relaxed",
                  m.role === "user"
                    ? "ml-auto bg-sky text-primary-foreground"
                    : "bg-card text-foreground shadow-[var(--shadow-soft)]",
                )}
              >
                <p>{m.content}</p>
                {m.role === "assistant" ? (
                  <button
                    type="button"
                    onClick={() => speak(m.content, "en")}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground"
                  >
                    <Volume2 className="size-3" aria-hidden="true" /> Listen
                  </button>
                ) : null}
              </div>
            ))}
          </div>

          {showSignupPrompt || limitReached ? (
            <div className="rounded-2xl bg-mint/25 p-4 text-center">
              <p className="font-bold text-foreground">
                🌟 You&apos;ve reached the guest demo limit!
              </p>
              <p className="mb-3 text-sm font-semibold text-muted-foreground">
                Create a free account to chat with Lumi AI anytime!
              </p>
              <Link to="/signup">
                <PlayButton tone="mint" size="lg">
                  Create Free Account 🎉
                </PlayButton>
              </Link>
            </div>
          ) : (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Say hello to Lumi…"
                className="min-h-12 flex-1 rounded-full bg-card px-4 text-sm font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
              />
              <PlayButton tone="grape" type="submit">
                Send
              </PlayButton>
            </form>
          )}
        </Panel>

        {/* CTA */}
        <div className="flex flex-wrap justify-center gap-3 pb-8">
          <Link to="/signup">
            <PlayButton tone="sky" size="lg">✨ Create Free Account</PlayButton>
          </Link>
          <Link to="/login">
            <PlayButton tone="glass" size="lg">Log In</PlayButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
