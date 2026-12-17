import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Panel } from "@/components/app/AppShell";
import { SignLanguageCamera } from "@/components/app/SignLanguageCamera";
import { CURATED_VIDEO_LESSONS, VideoLessonCard } from "@/components/app/VideoLessonCard";
import { Badge } from "@/components/ui/badge";
import { chatWithLumiGuest } from "@/lib/ai.functions";
import { LEARNING_ZONES } from "@/lib/learning-content";
import { usePrefs } from "@/lib/prefs";
import { ISL_ALPHABET, ISL_NUMBERS, ISL_QUIZ_ITEMS, ISL_VOCABULARY } from "@/lib/sign-language-data";
import { listenOnce, speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_guest/guest/dashboard")({
  component: GuestDashboard,
});

type DemoExperienceId =
  | "autism"
  | "adhd"
  | "dyslexia"
  | "vision"
  | "hearing"
  | "speech"
  | "down"
  | "physical";

const DEMO_EXPERIENCES: { id: DemoExperienceId; label: string; emoji: string; summary: string }[] = [
  { id: "autism", label: "Autism", emoji: "🧩", summary: "Visual routine, First-Then cards, emotions & calm corner" },
  { id: "adhd", label: "ADHD", emoji: "⚡", summary: "Focus timer, memory game, quick quiz & reward stars" },
  { id: "dyslexia", label: "Dyslexia", emoji: "📖", summary: "Phonics, syllables, word builder & OpenDyslexic font" },
  { id: "vision", label: "Visual Impairment", emoji: "🔊", summary: "Audio lessons, image descriptions & high contrast" },
  { id: "hearing", label: "Deaf / ISL", emoji: "🤟", summary: "ISL A–Z, 1–10, vocabulary, videos, quiz & camera" },
  { id: "speech", label: "Speech Delay", emoji: "🗣️", summary: "Picture naming, repetition & optional mic practice" },
  { id: "down", label: "Down Syndrome", emoji: "💛", summary: "Number recognition, everyday words & gentle pacing" },
  { id: "physical", label: "Cerebral Palsy", emoji: "🖱️", summary: "Large touch targets, switch-friendly & reduced motion" },
];

type LearningMaterialCardProps = {
  title: string;
  illustration: string;
  description: string;
  difficulty: "Easy" | "Gentle" | "Interactive";
  completed: boolean;
  onToggleComplete: () => void;
  onStart?: () => void;
};

function LearningMaterialCard({
  title,
  illustration,
  description,
  difficulty,
  completed,
  onToggleComplete,
  onStart,
}: LearningMaterialCardProps) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-2xl bg-card p-4 shadow-[var(--shadow-soft)]">
      <div className="flex items-start gap-3">
        <span className="text-4xl" aria-hidden="true">{illustration}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-extrabold">{title}</h3>
            <Badge className="bg-sky/20 text-foreground border-0 text-[11px] font-extrabold">
              {difficulty}
            </Badge>
            {completed ? (
              <Badge className="bg-mint text-mint-foreground border-0 text-[11px] font-extrabold">
                <CheckCircle2 className="mr-1 size-3" aria-hidden="true" /> Done
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <PlayButton tone="glass" size="md" onClick={() => speak(`${title}. ${description}`, "en")}>
          <Volume2 className="size-3.5" aria-hidden="true" /> Read Aloud
        </PlayButton>
        {onStart ? (
          <PlayButton tone="sky" size="md" onClick={onStart}>
            Start Activity
          </PlayButton>
        ) : null}
        <PlayButton tone={completed ? "mint" : "glass"} size="md" onClick={onToggleComplete}>
          {completed ? "Completed ✅" : "Mark Done"}
        </PlayButton>
      </div>
    </div>
  );
}

const AUTISM_SCHEDULE = [
  { step: 1, emoji: "🌅", title: "Say Hello to Lumi", detail: "Take one calm breath and check your plan." },
  { step: 2, emoji: "🍎", title: "Picture Lesson", detail: "Look at 3 friendly picture cards." },
  { step: 3, emoji: "😊", title: "Emotion Check", detail: "Match the happy face." },
  { step: 4, emoji: "⭐", title: "Celebrate!", detail: "Earn a star and take a gentle break." },
];

const MEMORY_CARDS_INIT = ["🍎", "🐶", "🍎", "🐶", "🌟", "🌟"];

const DYSLEXIA_WORDS = [
  { letters: ["C", "A", "T"], word: "CAT", syllables: "Cat (1 beat)", sound: "kuh - ah - tuh: Cat!", emoji: "🐱" },
  { letters: ["S", "U", "N"], word: "SUN", syllables: "Sun (1 beat)", sound: "sss - uh - nnn: Sun!", emoji: "☀️" },
  { letters: ["A", "P", "P", "L", "E"], word: "APPLE", syllables: "Ap - ple (2 beats)", sound: "ah - puh - ul: Apple!", emoji: "🍎" },
];

const SPEECH_WORDS = [
  { word: "Apple", emoji: "🍎", prompt: "Say slowly: Ap - ple" },
  { word: "Water", emoji: "💧", prompt: "Say slowly: Wa - ter" },
  { word: "Hello", emoji: "👋", prompt: "Say slowly: Hel - lo" },
];

const DOWN_SYNDROME_ITEMS = [
  { num: "1", word: "One Sun", emoji: "☀️", hint: "Point to the bright yellow sun." },
  { num: "2", word: "Two Apples", emoji: "🍎 🍎", hint: "Count slowly: one, two!" },
  { num: "3", word: "Three Stars", emoji: "⭐ ⭐ ⭐", hint: "Count slowly: one, two, three!" },
];

type Msg = { role: "user" | "assistant"; content: string };

const LUMI_FALLBACK_REPLIES = [
  "That's wonderful! 🌟 You are doing a great job exploring AbleVerse today!",
  "Let's learn together! 💛 Take your time — every small step is a win!",
  "Amazing curiosity! 🌈 Create a free account anytime so I can save your stars.",
];

type GuestRoleDemo = "student" | "parent" | "teacher" | "special_educator" | "specialist";

const GUEST_ROLE_TABS: { id: GuestRoleDemo; label: string; emoji: string }[] = [
  { id: "student", label: "Student Demo", emoji: "👧" },
  { id: "parent", label: "Parent Demo", emoji: "👨‍👩‍👧" },
  { id: "teacher", label: "General Teacher Demo", emoji: "👩‍🏫" },
  { id: "special_educator", label: "Special Educator Demo", emoji: "🧩" },
  { id: "specialist", label: "Specialist Demo", emoji: "🗣️" },
];

function GuestDashboard() {
  const { prefs, toggle, setPref } = usePrefs();
  const [guestRole, setGuestRole] = useState<GuestRoleDemo>("student");

  // Part 1: Autism is initial default; clicking another mode immediately switches to that mode
  const [selectedMode, setSelectedMode] = useState<DemoExperienceId>("autism");
  const [exploreAll, setExploreAll] = useState(false);
  const [completedCards, setCompletedCards] = useState<string[]>([]);

  // Zone & ISL state
  const [demoZoneIdx, setDemoZoneIdx] = useState(0);
  const [demoSignIdx, setDemoSignIdx] = useState(0);
  const [islTab, setIslTab] = useState<"alphabet" | "numbers" | "vocab" | "videos" | "quiz" | "camera">("alphabet");
  const [videoIdx, setVideoIdx] = useState(0);
  const [islQuizIdx, setIslQuizIdx] = useState(0);
  const [islQuizPicked, setIslQuizPicked] = useState<number | null>(null);
  const [islQuizScore, setIslQuizScore] = useState(0);

  // Autism state
  const [scheduleDone, setScheduleDone] = useState<number[]>([1]);
  const [calmBreath, setCalmBreath] = useState(false);
  const [emotionPicked, setEmotionPicked] = useState<string | null>(null);

  // ADHD Focus Timer + Memory state
  const [timerSec, setTimerSec] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [demoStars, setDemoStars] = useState(3);

  // Dyslexia word builder + highlight reading
  const [dysIdx, setDysIdx] = useState(0);
  const [builtLetters, setBuiltLetters] = useState<string[]>([]);
  const [readingHighlight, setReadingHighlight] = useState(false);

  // Speech delay practice
  const [speechIdx, setSpeechIdx] = useState(0);
  const [heardText, setHeardText] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  // Down syndrome & Cerebral palsy state
  const [downIdx, setDownIdx] = useState(0);
  const [cpStep, setCpStep] = useState(0);

  // Lumi chat state (English & Malayalam + real AI backend with fallback)
  const [lumiLang, setLumiLang] = useState<"en" | "ml">("en");
  const [autoReadLumi, setAutoReadLumi] = useState(false);
  const [lumiBusy, setLumiBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content: "Hi! I'm Lumi 🌈 Your friendly learning companion. Ask me for a short story, a word meaning, or help with any activity!",
    },
  ]);
  const [input, setInput] = useState("");

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSec((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          setDemoStars((st) => st + 1);
          toast.success("Focus session complete! ⭐ Take a 1-minute stretch break!");
          return 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  function selectSingleMode(id: DemoExperienceId) {
    setExploreAll(false);
    setSelectedMode(id);
  }

  const showSection = (id: DemoExperienceId) => exploreAll || selectedMode === id;
  const activeModeMeta = DEMO_EXPERIENCES.find((m) => m.id === selectedMode)!;

  function toggleCompletedCard(id: string) {
    setCompletedCards((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (!prev.includes(id)) setDemoStars((s) => s + 1);
      return next;
    });
  }

  function flipCard(idx: number) {
    if (matched.includes(idx) || flipped.includes(idx) || flipped.length >= 2) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      const [a, b] = next as [number, number];
      if (MEMORY_CARDS_INIT[a] === MEMORY_CARDS_INIT[b]) {
        setMatched((m) => [...m, a, b]);
        setDemoStars((s) => s + 1);
        toast.success("Great match! ⭐");
        setFlipped([]);
      } else {
        window.setTimeout(() => setFlipped([]), 650);
      }
    }
  }

  function startSpeechCheck() {
    setListening(true);
    setHeardText(null);
    const target = SPEECH_WORDS[speechIdx]!.word;
    listenOnce({
      lang: "en",
      onResult: (text) => {
        setListening(false);
        setHeardText(text);
        if (text.toLowerCase().includes(target.toLowerCase())) {
          setDemoStars((s) => s + 1);
          toast.success(`Wonderful effort saying "${target}"! 🌟`);
        } else {
          toast.info(`I heard "${text}" — great try! Tap Hear Word to practice "${target}" again 💛`);
        }
      },
      onError: (err) => {
        setListening(false);
        toast.info(err || "Microphone unavailable — tap Hear Word to practice along without a mic!");
      },
    });
  }

  async function sendToLumi() {
    const text = input.trim();
    if (!text || lumiBusy) return;
    const nextMessages: Msg[] = [...msgs, { role: "user", content: text }];
    setMsgs(nextMessages);
    setInput("");
    setLumiBusy(true);

    try {
      const res = await chatWithLumiGuest({
        data: {
          language: lumiLang,
          learnerContext: `Guest visitor exploring ${exploreAll ? "all learning zones" : activeModeMeta.label} mode.`,
          messages: nextMessages.slice(-8),
        },
      });
      const replyText =
        res.ok && res.reply
          ? res.reply
          : LUMI_FALLBACK_REPLIES[nextMessages.length % LUMI_FALLBACK_REPLIES.length]!;
      setMsgs((prev) => [...prev, { role: "assistant", content: replyText }]);
      if (autoReadLumi) {
        speak(replyText, lumiLang);
      }
    } catch {
      const fallback = LUMI_FALLBACK_REPLIES[nextMessages.length % LUMI_FALLBACK_REPLIES.length]!;
      setMsgs((prev) => [...prev, { role: "assistant", content: fallback }]);
      if (autoReadLumi) {
        speak(fallback, lumiLang);
      }
    } finally {
      setLumiBusy(false);
    }
  }

  const activeDemoZone = LEARNING_ZONES[demoZoneIdx]!;
  const activeSlide = activeDemoZone.slides[0]!;
  const activeSign = ISL_ALPHABET[demoSignIdx]!;
  const activeDysWord = DYSLEXIA_WORDS[dysIdx]!;
  const activeSpeech = SPEECH_WORDS[speechIdx]!;
  const activeIslQuiz = ISL_QUIZ_ITEMS[islQuizIdx]!;
  const activeVideo = CURATED_VIDEO_LESSONS[videoIdx]!;
  const activeDownItem = DOWN_SYNDROME_ITEMS[downIdx]!;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[image:var(--gradient-sky)] px-4 py-8 pb-16">
      {/* Persistent DEMO MODE Indicator */}
      <div className="mx-auto mb-6 max-w-5xl rounded-[1.5rem] border-2 border-sun/50 bg-sun/30 px-6 py-4 text-center font-bold text-foreground">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge className="bg-grape text-primary-foreground border-0 font-extrabold">DEMO MODE</Badge>
          <span className="text-base sm:text-lg">
            Exploring:{" "}
            <strong className="text-primary">
              {exploreAll ? "All 8 Learning Zones" : `${activeModeMeta.emoji} ${activeModeMeta.label} Support`}
            </strong>
          </span>
          <Badge className="bg-mint text-mint-foreground border-0 font-extrabold">⭐ {demoStars} Demo Stars</Badge>
        </div>
        <p className="mt-1 text-xs sm:text-sm font-semibold text-muted-foreground">
          Guest progress stays on this device only and never modifies student accounts.{" "}
          <Link to="/signup" className="font-extrabold text-primary underline underline-offset-4">
            Create a free account →
          </Link>
        </p>
      </div>

      <div className="mx-auto grid max-w-5xl gap-6">
        {/* Welcome Header & Learning Mode Selector */}
        <Panel>
          <div className="flex flex-col items-center gap-2 text-center">
            <img src="/lumi.png" alt="Lumi waving hello" className="size-20 drop-shadow-xl" />
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
              Welcome to AbleVerse! 🌈
            </h1>
            <p className="max-w-2xl text-sm sm:text-base font-semibold text-muted-foreground">
              Explore how every child can learn in their own way. Click any learning mode below to switch immediately.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Guest role demos">
            {GUEST_ROLE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={guestRole === tab.id}
                onClick={() => setGuestRole(tab.id)}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-4 text-sm font-extrabold transition",
                  guestRole === tab.id
                    ? "border-transparent bg-grape text-primary-foreground shadow-sm"
                    : "border-border bg-card hover:bg-accent",
                )}
              >
                <span aria-hidden="true">{tab.emoji}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {guestRole === "student" ? (
            <div className="mt-4 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Demo learning modes">
            {DEMO_EXPERIENCES.map((exp) => {
              const active = !exploreAll && selectedMode === exp.id;
              return (
                <button
                  key={exp.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectSingleMode(exp.id)}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold transition",
                    active ? "border-transparent bg-sky text-primary-foreground shadow-sm" : "border-border bg-card hover:bg-accent",
                  )}
                >
                  <span aria-hidden="true">{exp.emoji}</span>
                  {exp.label}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={exploreAll}
              onClick={() => setExploreAll((v) => !v)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-extrabold transition",
                exploreAll ? "border-transparent bg-grape text-primary-foreground shadow-sm" : "border-border bg-card hover:bg-accent",
              )}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              Explore All
            </button>
          </div>
          ) : null}
        </Panel>

        {guestRole === "parent" ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">👨‍👩‍👧 Parent Demo — Aarav&apos;s Learning Overview</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-card p-4">
                <p className="text-xs font-bold text-muted-foreground">Weekly Activity</p>
                <p className="font-display text-2xl font-extrabold text-primary">42 mins</p>
                <p className="text-xs font-semibold text-muted-foreground">4 lessons • 88% accuracy</p>
              </div>
              <div className="rounded-2xl bg-card p-4">
                <p className="text-xs font-bold text-muted-foreground">Family QR Code</p>
                <p className="font-display text-2xl font-extrabold text-grape">ABL-DEMO26</p>
                <p className="text-xs font-semibold text-muted-foreground">Connected to Aarav (Age 8)</p>
              </div>
              <div className="rounded-2xl bg-card p-4">
                <p className="text-xs font-bold text-muted-foreground">Verified Certificates</p>
                <p className="font-display text-2xl font-extrabold text-mint-foreground">1 Sample</p>
                <p className="text-xs font-semibold text-muted-foreground">Learning Zone Explorer</p>
              </div>
            </div>
            <p className="mt-4 rounded-2xl bg-sky/15 p-4 text-sm font-semibold">
              🤝 <strong>Educator Update (DEMO):</strong> Special Educator Ms. Meera shared: &ldquo;Aarav enjoys 5-minute visual phonics cards and responds well to First–Then breaks.&rdquo;
            </p>
          </Panel>
        ) : null}

        {guestRole === "teacher" ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">👩‍🏫 General Teacher Demo — Inclusive Classroom</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-card p-4">
                <h3 className="font-display font-extrabold">🏫 Sample Class: Grade 3 Inclusive</h3>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">12 students • 3 active individualized plans</p>
                <PlayButton tone="sky" className="mt-3" onClick={() => toast.success("Demo assignment sent to Grade 3!")}>
                  Assign Phonics Activity (Demo)
                </PlayButton>
              </div>
              <div className="rounded-2xl bg-card p-4">
                <h3 className="font-display font-extrabold">🤝 Collaborate with Specialists</h3>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">
                  Review accommodations suggested by Special Educators, Speech Specialists &amp; ISL Instructors.
                </p>
              </div>
            </div>
          </Panel>
        ) : null}

        {guestRole === "special_educator" ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">🧩 Special Educator Demo — Individualized Support</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-card p-4">
                <p className="font-display font-extrabold">Sample Plan: Dyslexia + ADHD Accommodations</p>
                <ul className="mt-2 space-y-1 text-xs font-semibold text-muted-foreground">
                  <li>• OpenDyslexic font + 125% text scale</li>
                  <li>• 5-minute sprint blocks with calm break reminders</li>
                  <li>• Audio-supported highlighted reading</li>
                </ul>
              </div>
              <div className="rounded-2xl bg-card p-4">
                <p className="font-display font-extrabold">Non-Diagnostic Observation Log</p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">
                  Record strengths, pacing notes, and share updates with teachers and connected parents.
                </p>
              </div>
            </div>
          </Panel>
        ) : null}

        {guestRole === "specialist" ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">🗣️ Specialist Demo — Speech, ISL &amp; OT Collaboration</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-card p-4">
                <p className="font-display font-extrabold">🗣️ Speech Specialist</p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">Picture naming, bilingual word matching &amp; optional mic practice.</p>
              </div>
              <div className="rounded-2xl bg-card p-4">
                <p className="font-display font-extrabold">🤟 Sign Language Instructor</p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">ISL A–Z, 1–10, captioned videos &amp; MediaPipe camera practice.</p>
              </div>
              <div className="rounded-2xl bg-card p-4">
                <p className="font-display font-extrabold">🖐️ Occupational Therapist</p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">Large-target switch-friendly tasks &amp; daily living checklists.</p>
              </div>
            </div>
          </Panel>
        ) : null}

        {guestRole === "student" ? (
          <>

        {/* PART 6: Autism Learning Zone */}
        {showSection("autism") ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">🧩 Autism Learning Zone — Visual Routine &amp; Calm Corner</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <div className="mt-3 rounded-2xl bg-sky/15 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-primary">First – Then Board</p>
                <p className="font-display text-base font-extrabold">
                  First: 🍎 Complete 1 Picture Card → Then: ⭐ Quiet Break
                </p>
              </div>
              <PlayButton tone="glass" size="md" onClick={() => speak("First, complete one picture card. Then, enjoy a quiet star break.", "en")}>
                <Volume2 className="size-4" aria-hidden="true" /> Hear Plan
              </PlayButton>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <p className="text-sm font-extrabold text-muted-foreground">Visual Daily Routine (tap to check off):</p>
                {AUTISM_SCHEDULE.map((item) => {
                  const done = scheduleDone.includes(item.step);
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() =>
                        setScheduleDone((d) => (d.includes(item.step) ? d.filter((x) => x !== item.step) : [...d, item.step]))
                      }
                      className={cn(
                        "flex items-center gap-3 rounded-2xl p-3 text-left transition",
                        done ? "bg-mint/25" : "bg-card hover:bg-accent",
                      )}
                    >
                      <span className="text-2xl" aria-hidden="true">{item.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold">{item.step}. {item.title}</p>
                        <p className="text-xs font-semibold text-muted-foreground">{item.detail}</p>
                      </div>
                      <span className="font-extrabold">{done ? "✅" : "⬜"}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-4">
                <div className="rounded-2xl bg-card p-4">
                  <p className="font-extrabold">Emotion Recognition: Which face shows &ldquo;Happy&rdquo;?</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      { label: "Happy", emoji: "😊" },
                      { label: "Sad", emoji: "😢" },
                      { label: "Calm", emoji: "😌" },
                    ].map((em) => (
                      <button
                        key={em.label}
                        type="button"
                        onClick={() => {
                          setEmotionPicked(em.label);
                          if (em.label === "Happy") {
                            setDemoStars((s) => s + 1);
                            toast.success("Yes! 😊 is Happy!");
                          } else {
                            toast.info(`That face is ${em.label}. Try finding Happy 😊`);
                          }
                        }}
                        className={cn(
                          "min-h-12 rounded-2xl px-4 font-extrabold",
                          emotionPicked === em.label ? "bg-sky text-primary-foreground" : "bg-accent",
                        )}
                      >
                        {em.emoji} {em.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-sky/15 p-4 text-center">
                  <p className="font-extrabold">🫧 Calm-Down Corner</p>
                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    {calmBreath ? "Breathe in slowly (4s)… and breathe out gently (4s)." : "Need a sensory pause? Start a gentle breathing guide."}
                  </p>
                  <PlayButton tone="glass" className="mt-3" onClick={() => setCalmBreath((v) => !v)}>
                    {calmBreath ? "Pause Breathing" : "Start Calm Breathing"}
                  </PlayButton>
                </div>
              </div>
            </div>
          </Panel>
        ) : null}

        {/* PART 7: ADHD Learning Zone */}
        {showSection("adhd") ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">⚡ ADHD Learning Zone — Focus Sprint &amp; Memory Match</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-card p-5 text-center">
                <p className="text-sm font-extrabold text-muted-foreground">Short 1-Minute Focus Sprint</p>
                <p className="my-3 font-display text-4xl font-extrabold text-primary">
                  {Math.floor(timerSec / 60)}:{String(timerSec % 60).padStart(2, "0")}
                </p>
                <div className="flex justify-center gap-2">
                  <PlayButton tone="mint" onClick={() => setTimerRunning((r) => !r)}>
                    {timerRunning ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
                    {timerRunning ? "Pause" : "Start Focus"}
                  </PlayButton>
                  <PlayButton tone="glass" onClick={() => { setTimerRunning(false); setTimerSec(60); }}>
                    <RotateCcw className="size-4" aria-hidden="true" /> Reset
                  </PlayButton>
                </div>
              </div>

              <div className="rounded-2xl bg-card p-5">
                <p className="mb-3 text-sm font-extrabold text-muted-foreground">Quick Memory Matching Game</p>
                <div className="grid grid-cols-3 gap-2">
                  {MEMORY_CARDS_INIT.map((emoji, idx) => {
                    const revealed = matched.includes(idx) || flipped.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => flipCard(idx)}
                        className={cn(
                          "min-h-14 rounded-2xl text-2xl font-extrabold transition",
                          revealed ? "bg-mint/30" : "bg-sky/20 hover:bg-sky/30",
                        )}
                      >
                        {revealed ? emoji : "❓"}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Panel>
        ) : null}

        {/* PART 8: Dyslexia Learning Zone */}
        {showSection("dyslexia") ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">📖 Dyslexia Learning Zone — Phonics, Syllables &amp; Word Building</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={prefs.dyslexia}
                onClick={() => toggle("dyslexia")}
                className={cn("min-h-10 rounded-full px-4 text-xs font-extrabold", prefs.dyslexia ? "bg-sky text-primary-foreground" : "bg-card")}
              >
                📖 OpenDyslexic Font
              </button>
              <button
                type="button"
                aria-pressed={prefs.contrast}
                onClick={() => toggle("contrast")}
                className={cn("min-h-10 rounded-full px-4 text-xs font-extrabold", prefs.contrast ? "bg-sky text-primary-foreground" : "bg-card")}
              >
                🎨 High Contrast
              </button>
              <button
                type="button"
                onClick={() => setPref("textScale", prefs.textScale >= 125 ? 100 : 125)}
                className={cn("min-h-10 rounded-full px-4 text-xs font-extrabold", prefs.textScale >= 125 ? "bg-sky text-primary-foreground" : "bg-card")}
              >
                🔠 Font Size ({prefs.textScale}%)
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-card p-5">
              <span className="text-5xl" aria-hidden="true">{activeDysWord.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className={cn("font-display text-lg font-extrabold rounded-lg px-2 py-1 inline-block", readingHighlight && "bg-sun/40")}>
                  Word: <span className="text-grape">{activeDysWord.word}</span> • Syllables: {activeDysWord.syllables}
                </p>
                <p className="mt-1 text-sm font-semibold text-muted-foreground">
                  Built so far: {builtLetters.length ? builtLetters.join(" - ") : "Tap letters in order"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeDysWord.letters.map((ltr, idx) => (
                    <button
                      key={`${ltr}-${idx}`}
                      type="button"
                      onClick={() => {
                        const next = [...builtLetters, ltr];
                        setBuiltLetters(next);
                        speak(ltr, "en");
                        if (next.join("") === activeDysWord.word) {
                          setDemoStars((s) => s + 1);
                          toast.success(`You built ${activeDysWord.word}! ⭐`);
                        }
                      }}
                      className="min-h-12 min-w-12 rounded-2xl bg-sky/20 px-4 font-display text-lg font-extrabold hover:bg-sky/30"
                    >
                      {ltr}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setBuiltLetters([]);
                      setDysIdx((i) => (i + 1) % DYSLEXIA_WORDS.length);
                    }}
                    className="min-h-12 rounded-2xl bg-accent px-4 text-sm font-extrabold"
                  >
                    Next Word →
                  </button>
                </div>
              </div>
              <PlayButton
                tone="mint"
                onClick={() => {
                  setReadingHighlight(true);
                  speak(activeDysWord.sound, "en");
                  window.setTimeout(() => setReadingHighlight(false), 2200);
                }}
              >
                <Volume2 className="size-4" aria-hidden="true" /> Hear Phonics
              </PlayButton>
            </div>
          </Panel>
        ) : null}

        {/* PART 9: Visual Impairment Learning Zone */}
        {showSection("vision") ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">🔊 Visual Impairment Learning Zone — Audio-First &amp; High Contrast</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">
              Screen-reader friendly labels, spoken image descriptions, high contrast, large text, and reduced motion — no camera required.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={prefs.contrast}
                onClick={() => toggle("contrast")}
                className={cn("min-h-11 rounded-full px-4 text-sm font-extrabold", prefs.contrast ? "bg-sky text-primary-foreground" : "bg-card")}
              >
                🎨 High Contrast
              </button>
              <button
                type="button"
                aria-pressed={prefs.reduceMotion}
                onClick={() => toggle("reduceMotion")}
                className={cn("min-h-11 rounded-full px-4 text-sm font-extrabold", prefs.reduceMotion ? "bg-sky text-primary-foreground" : "bg-card")}
              >
                🔇 Reduced Motion
              </button>
              <button
                type="button"
                onClick={() => setPref("textScale", prefs.textScale >= 130 ? 100 : 130)}
                className={cn("min-h-11 rounded-full px-4 text-sm font-extrabold", prefs.textScale >= 130 ? "bg-sky text-primary-foreground" : "bg-card")}
              >
                🔠 Large Text ({prefs.textScale}%)
              </button>
              <PlayButton
                tone="mint"
                onClick={() =>
                  speak(
                    "Image description: A bright yellow sun shining over a calm blue sky. You can navigate every lesson using your keyboard Tab key and press Enter to listen.",
                    "en",
                  )
                }
              >
                <Volume2 className="size-4" aria-hidden="true" /> Hear Spoken Lesson &amp; Image Description
              </PlayButton>
              <PlayButton tone="coral" onClick={() => stopSpeaking()}>
                <Square className="size-4" aria-hidden="true" /> Stop Speaking
              </PlayButton>
            </div>
          </Panel>
        ) : null}

        {/* PART 4: Deaf & Indian Sign Language Learning Zone */}
        {showSection("hearing") ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">🤟 Indian Sign Language (ISL) Learning Zone</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {(
                [
                  ["alphabet", "A–Z Alphabet"],
                  ["numbers", "Numbers 1–10"],
                  ["vocab", "Vocabulary (10 Words)"],
                  ["videos", "Captioned Videos"],
                  ["quiz", "Sign Quiz"],
                  ["camera", "Camera Practice"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setIslTab(id)}
                  className={cn(
                    "min-h-10 rounded-full px-4 text-sm font-extrabold",
                    islTab === id ? "bg-grape text-primary-foreground" : "bg-card hover:bg-accent",
                  )}
                >
                  {id === "camera" ? <Camera className="mr-1 inline size-4" aria-hidden="true" /> : null}
                  {label}
                </button>
              ))}
            </div>

            {islTab === "alphabet" ? (
              <div className="mt-4">
                <div className="flex flex-wrap gap-1.5">
                  {ISL_ALPHABET.map((s, i) => (
                    <button
                      key={s.letter}
                      type="button"
                      onClick={() => setDemoSignIdx(i)}
                      className={cn(
                        "min-h-10 min-w-10 rounded-full px-3 text-sm font-extrabold",
                        i === demoSignIdx ? "bg-grape text-primary-foreground" : "bg-card hover:bg-accent",
                      )}
                    >
                      {s.letter}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-card p-5">
                  <span className="text-6xl" aria-hidden="true">{activeSign.handEmoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xl font-extrabold">
                      Letter {activeSign.letter} — {activeSign.emoji} {activeSign.word}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{activeSign.instruction}</p>
                    <p className="mt-1 text-xs font-bold text-muted-foreground">Finger cue: {activeSign.fingerCues}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <PlayButton tone="glass" size="md" onClick={() => setDemoSignIdx((i) => (i - 1 + ISL_ALPHABET.length) % ISL_ALPHABET.length)}>
                      <ChevronLeft className="size-4" aria-hidden="true" /> Prev
                    </PlayButton>
                    <PlayButton tone="glass" size="md" onClick={() => setDemoSignIdx((i) => (i + 1) % ISL_ALPHABET.length)}>
                      Next <ChevronRight className="size-4" aria-hidden="true" />
                    </PlayButton>
                    <PlayButton tone="mint" size="md" onClick={() => speak(`Letter ${activeSign.letter}. ${activeSign.instruction}`, "en")}>
                      <Volume2 className="size-4" aria-hidden="true" /> Hear
                    </PlayButton>
                    <PlayButton tone="sky" size="md" onClick={() => setIslTab("camera")}>
                      <Camera className="size-4" aria-hidden="true" /> Practice
                    </PlayButton>
                  </div>
                </div>
              </div>
            ) : null}

            {islTab === "numbers" ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-5">
                {ISL_NUMBERS.map((n) => (
                  <div key={n.num} className="flex flex-col justify-between rounded-2xl bg-card p-4 text-center shadow-[var(--shadow-soft)]">
                    <div>
                      <p className="font-display text-3xl font-extrabold text-primary">{n.num}</p>
                      <p className="mt-1 text-3xl" aria-hidden="true">
                        {n.emoji} {n.handEmoji}
                      </p>
                      <p className="mt-2 text-xs font-semibold text-muted-foreground">{n.howTo}</p>
                    </div>
                    <div className="mt-3 flex justify-center gap-1.5">
                      <PlayButton tone="glass" size="md" onClick={() => speak(`Number ${n.num}. ${n.howTo}`, "en")}>
                        <Volume2 className="size-3.5" aria-hidden="true" /> Hear
                      </PlayButton>
                      <PlayButton
                        tone="mint"
                        size="md"
                        onClick={() => {
                          setDemoStars((s) => s + 1);
                          toast.success(`Great job practising number ${n.num}! ⭐`);
                        }}
                      >
                        Practice
                      </PlayButton>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {islTab === "vocab" ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {ISL_VOCABULARY.map((v) => (
                  <div key={v.word} className="flex flex-col justify-between rounded-2xl bg-card p-4">
                    <div>
                      <p className="font-display text-lg font-extrabold">{v.emoji} {v.word}</p>
                      <p className="text-xs font-bold text-grape">{v.ml} • {v.category}</p>
                      <p className="mt-1 text-xs font-semibold text-muted-foreground">{v.howTo}</p>
                    </div>
                    <PlayButton tone="glass" size="md" className="mt-3 w-fit" onClick={() => speak(`${v.word}. ${v.howTo}`, "en")}>
                      <Volume2 className="size-3.5" aria-hidden="true" /> Hear Sign Guide
                    </PlayButton>
                  </div>
                ))}
              </div>
            ) : null}

            {islTab === "videos" ? (
              <div className="mt-4 grid gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-muted-foreground">
                    Video {videoIdx + 1} of {CURATED_VIDEO_LESSONS.length}
                  </span>
                  <div className="flex gap-2">
                    <PlayButton tone="glass" size="md" onClick={() => setVideoIdx((i) => (i - 1 + CURATED_VIDEO_LESSONS.length) % CURATED_VIDEO_LESSONS.length)}>
                      <ChevronLeft className="size-4" aria-hidden="true" /> Previous Video
                    </PlayButton>
                    <PlayButton tone="glass" size="md" onClick={() => setVideoIdx((i) => (i + 1) % CURATED_VIDEO_LESSONS.length)}>
                      Next Video <ChevronRight className="size-4" aria-hidden="true" />
                    </PlayButton>
                  </div>
                </div>
                <VideoLessonCard video={activeVideo} />
              </div>
            ) : null}

            {islTab === "quiz" ? (
              <div className="mt-4 rounded-2xl bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-extrabold text-primary">
                    Question {islQuizIdx + 1} of {ISL_QUIZ_ITEMS.length}
                  </span>
                  <Badge className="bg-mint text-mint-foreground border-0 font-extrabold">
                    Score: {islQuizScore}
                  </Badge>
                </div>
                <p className="font-display text-lg font-extrabold">{activeIslQuiz.emoji} {activeIslQuiz.prompt}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {activeIslQuiz.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setIslQuizPicked(idx);
                        if (idx === activeIslQuiz.answer) {
                          setIslQuizScore((s) => s + 1);
                          setDemoStars((s) => s + 1);
                          toast.success("Correct sign! ⭐");
                        } else {
                          toast.info("Good try! Read the explanation below 🌱");
                        }
                      }}
                      className={cn(
                        "min-h-12 rounded-2xl px-4 font-extrabold",
                        islQuizPicked === idx
                          ? idx === activeIslQuiz.answer
                            ? "bg-mint text-mint-foreground"
                            : "bg-coral/30"
                          : "bg-accent",
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {islQuizPicked !== null ? (
                  <p className="mt-3 rounded-xl bg-sky/15 px-3 py-2 text-xs font-bold text-foreground">
                    💡 {activeIslQuiz.explanation}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setIslQuizPicked(null);
                    setIslQuizIdx((i) => (i + 1) % ISL_QUIZ_ITEMS.length);
                  }}
                  className="mt-3 text-sm font-extrabold text-primary hover:underline"
                >
                  Next Sign Question →
                </button>
              </div>
            ) : null}

            {islTab === "camera" ? (
              <div className="mt-4">
                <SignLanguageCamera
                  selected={activeSign}
                  onSelectLetter={(item) => {
                    const idx = ISL_ALPHABET.findIndex((s) => s.letter === item.letter);
                    if (idx >= 0) setDemoSignIdx(idx);
                  }}
                  onVerifiedAttempt={() => setDemoStars((s) => s + 1)}
                />
              </div>
            ) : null}
          </Panel>
        ) : null}

        {/* PART 10: Speech Delay Learning Zone */}
        {showSection("speech") ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">🗣️ Speech Delay Learning Zone — Picture Naming &amp; Repetition</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">
              Gentle word practice with optional microphone support (not a clinical speech assessment).
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-card p-5">
              <span className="text-5xl" aria-hidden="true">{activeSpeech.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-xl font-extrabold">{activeSpeech.word}</p>
                <p className="text-sm font-semibold text-muted-foreground">{activeSpeech.prompt}</p>
                {heardText ? (
                  <p className="mt-1 text-xs font-bold text-primary">Heard: &ldquo;{heardText}&rdquo;</p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <PlayButton tone="mint" onClick={() => speak(activeSpeech.word, "en")}>
                  <Volume2 className="size-4" aria-hidden="true" /> Hear Word
                </PlayButton>
                <PlayButton tone="sky" onClick={startSpeechCheck} disabled={listening}>
                  <Mic className="size-4" aria-hidden="true" /> {listening ? "Listening…" : "Try Speaking (Optional)"}
                </PlayButton>
                <PlayButton tone="glass" onClick={() => { setHeardText(null); setSpeechIdx((i) => (i + 1) % SPEECH_WORDS.length); }}>
                  Next →
                </PlayButton>
              </div>
            </div>
          </Panel>
        ) : null}

        {/* PART 11: Down Syndrome Learning Zone */}
        {showSection("down") ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">💛 Down Syndrome Learning Zone — Repetition &amp; Counting</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-card p-5">
              <span className="text-5xl" aria-hidden="true">{activeDownItem.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-2xl font-extrabold">{activeDownItem.num} — {activeDownItem.word}</p>
                <p className="text-sm font-semibold text-muted-foreground">{activeDownItem.hint}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <PlayButton tone="mint" size="lg" onClick={() => speak(`${activeDownItem.word}. ${activeDownItem.hint}`, "en")}>
                  <Volume2 className="size-4" aria-hidden="true" /> Hear Again
                </PlayButton>
                <PlayButton tone="sky" size="lg" onClick={() => setDownIdx((i) => (i + 1) % DOWN_SYNDROME_ITEMS.length)}>
                  Next Card →
                </PlayButton>
              </div>
            </div>
          </Panel>
        ) : null}

        {/* PART 12: Cerebral Palsy Learning Zone */}
        {showSection("physical") ? (
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">🖱️ Cerebral Palsy Learning Zone — Large Targets &amp; Switch-Friendly</h2>
              <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
            </div>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">
              Extra-large touch buttons, keyboard Tab/Enter navigation, and reduced-motion support with no precision dragging required.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <PlayButton
                size="lg"
                tone="sky"
                onClick={() => {
                  setCpStep((s) => (s + 1) % 3);
                  setDemoStars((st) => st + 1);
                  speak("Great tap! Moving to the next activity.", "en");
                }}
              >
                {["Step 1: Tap for Apple 🍎", "Step 2: Tap for Sun ☀️", "Step 3: Celebrate! 🎉"][cpStep]}
              </PlayButton>
              <PlayButton size="lg" tone={prefs.reduceMotion ? "mint" : "glass"} onClick={() => toggle("reduceMotion")}>
                {prefs.reduceMotion ? "Reduced Motion: ON ✅" : "Enable Reduced Motion"}
              </PlayButton>
            </div>
          </Panel>
        ) : null}

        {/* PART 5: Reusable Visual Learning Materials */}
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold">🎨 Illustrated Learning Materials</h2>
            <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {LEARNING_ZONES.map((z, i) => (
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
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <LearningMaterialCard
              title={`${activeSlide.title} (${activeSlide.titleMl})`}
              illustration={activeSlide.visual}
              description={activeSlide.instruction}
              difficulty="Easy"
              completed={completedCards.includes(activeDemoZone.slug)}
              onToggleComplete={() => toggleCompletedCard(activeDemoZone.slug)}
              onStart={() => speak(activeSlide.spokenText, "en")}
            />
            <LearningMaterialCard
              title="Friendly Storybook: Lumi's Morning"
              illustration="📚"
              description="Listen to a 3-sentence illustrated story about sharing kind words at school."
              difficulty="Gentle"
              completed={completedCards.includes("storybook-morning")}
              onToggleComplete={() => toggleCompletedCard("storybook-morning")}
              onStart={() =>
                speak(
                  "Good morning! Lumi packs her bag, smiles at her friend, and shares her crayons. Every child shines!",
                  "en",
                )
              }
            />
          </div>
        </Panel>

        {/* PART 13: Lumi Female AI Companion (English + Malayalam + Stop Speaking) */}
        <Panel>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <img src="/lumi.png" alt="Lumi" className="size-10 drop-shadow" />
              <h2 className="font-display text-xl font-extrabold">💬 Ask Lumi (Girl AI Learning Companion)</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setLumiLang((l) => (l === "en" ? "ml" : "en"));
                }}
                className="min-h-9 rounded-full bg-card px-3 text-xs font-extrabold"
              >
                {lumiLang === "en" ? "🌍 English" : "🇮🇳 മലയാളം"}
              </button>
              <button
                type="button"
                onClick={() => setAutoReadLumi((v) => !v)}
                className={cn(
                  "min-h-9 rounded-full px-3 text-xs font-extrabold",
                  autoReadLumi ? "bg-mint text-mint-foreground" : "bg-card",
                )}
              >
                {autoReadLumi ? "🔊 Auto-Read ON" : "🔇 Auto-Read OFF"}
              </button>
              <button
                type="button"
                onClick={() => stopSpeaking()}
                className="min-h-9 rounded-full bg-coral/20 px-3 text-xs font-extrabold text-foreground"
              >
                ⏹ Stop Speaking
              </button>
            </div>
          </div>

          <div className="mb-3 h-52 space-y-3 overflow-y-auto pr-1">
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
                    onClick={() => speak(m.content, lumiLang)}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground"
                  >
                    <Volume2 className="size-3" aria-hidden="true" /> Listen
                  </button>
                ) : null}
              </div>
            ))}
          </div>

          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void sendToLumi();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lumiLang === "ml" ? "ലൂമിയോട് ചോദിക്കൂ…" : "Ask Lumi for a story or help…"}
              className="min-h-12 flex-1 rounded-full bg-card px-4 text-sm font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
            />
            <PlayButton tone="grape" type="submit" disabled={lumiBusy}>
              {lumiBusy ? "Thinking…" : "Send"}
            </PlayButton>
          </form>
        </Panel>

        {/* CTA */}
        </>
        ) : null}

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
