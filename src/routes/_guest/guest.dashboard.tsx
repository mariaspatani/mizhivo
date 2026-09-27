import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Panel } from "@/components/app/AppShell";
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

const DEMO_ZONE_CARDS = [
  { emoji: "📖", title: "Reading Zone", desc: "Short stories & phonics fun", to: "/login" },
  { emoji: "🔢", title: "Maths Zone", desc: "Counting, shapes & puzzles", to: "/login" },
  { emoji: "🎨", title: "Art Zone", desc: "Draw, colour and create", to: "/login" },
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

  const userMsgCount = msgs.filter((m) => m.role === "user").length;
  const limitReached = userMsgCount >= MAX_GUEST_MSGS;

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
      <div className="mx-auto mb-6 max-w-3xl rounded-[1.5rem] bg-sun/30 px-6 py-4 text-center font-bold text-foreground">
        <span className="text-lg">🌈 You're exploring AbleVerse in Guest Mode.</span>
        <br />
        <span className="text-sm font-semibold text-muted-foreground">
          Create an account to save your journey and unlock everything!
        </span>{" "}
        <Link
          to="/signup"
          className="ml-2 inline-flex items-center gap-1 rounded-full bg-sky px-4 py-1 text-sm font-extrabold text-primary-foreground hover:brightness-105"
        >
          Sign up free →
        </Link>
      </div>

      <div className="mx-auto max-w-3xl grid gap-6">
        {/* Header */}
        <div className="text-center">
          <img src="/lumi.png" alt="Lumi" className="mx-auto size-24 drop-shadow-xl" />
          <h1 className="mt-3 font-display text-3xl font-extrabold text-foreground">
            Welcome to AbleVerse! 🌈
          </h1>
          <p className="mt-1 text-muted-foreground font-semibold">
            Try Lumi, explore learning zones, or play a demo game.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3">
          {DEMO_ZONE_CARDS.map((z) => (
            <Link key={z.title} to={z.to}>
              <Panel className="h-full text-center cursor-pointer hover:-translate-y-1 transition-transform">
                <span className="text-3xl" aria-hidden="true">{z.emoji}</span>
                <p className="mt-2 font-display font-extrabold text-sm">{z.title}</p>
                <p className="text-xs font-semibold text-muted-foreground">{z.desc}</p>
              </Panel>
            </Link>
          ))}
        </div>

        {/* Demo skills */}
        <Panel>
          <h2 className="font-display text-xl font-extrabold">Demo Progress</h2>
          <p className="mb-4 text-sm font-semibold text-muted-foreground">
            Sign up to track your real progress!
          </p>
          <ul className="grid gap-3">
            {DEMO_SKILLS.map((s) => (
              <li key={s.skill}>
                <div className="flex justify-between font-bold text-sm">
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

        {/* Lumi Mini-Chat */}
        <Panel>
          <h2 className="font-display text-xl font-extrabold mb-3">
            💬 Try Lumi Chat{" "}
            <span className="text-sm font-bold text-muted-foreground">
              ({MAX_GUEST_MSGS - userMsgCount} messages left)
            </span>
          </h2>

          <div className="h-56 overflow-y-auto space-y-3 mb-3 pr-1">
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
                {m.content}
              </div>
            ))}
          </div>

          {showSignupPrompt || limitReached ? (
            <div className="rounded-2xl bg-mint/25 p-4 text-center">
              <p className="font-bold text-foreground">
                🌟 You've reached the guest limit!
              </p>
              <p className="text-sm font-semibold text-muted-foreground mb-3">
                Create a free account to chat with Lumi forever!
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
                className="flex-1 min-h-12 rounded-full bg-card px-4 text-sm font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
              />
              <PlayButton tone="grape" type="submit">
                Send
              </PlayButton>
            </form>
          )}
        </Panel>

        {/* CTA */}
        <div className="flex flex-wrap gap-3 justify-center pb-8">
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
