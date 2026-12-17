import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PlayButton, playButtonVariants } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { QRCodeScanner } from "@/components/app/QRCodeScanner";
import { Confetti } from "@/components/app/Confetti";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  fetchLinkedChildren,
  findFamilyByCode,
  connectParentToFamily,
  fetchChildDetails,
  computeReadingProgress,
  type ChildDetails,
  type LinkedChild,
} from "@/lib/family";
import { fetchPracticeResults, notify, type PracticeResult } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Sparkles, QrCode, Keyboard, Unlink, BookOpen, Target, Activity, Star, Flame, Zap, Check, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/parent/dashboard")({
  component: ParentDashboard,
});

type Tab = "scan" | "code";

function formatDate(date: string | null | undefined): string {
  if (!date) return "Not yet";
  try {
    return new Date(date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  } catch {
    return "Recently";
  }
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join("") || "AV";
}

function ParentDashboard() {
  const { profile, user } = useAuth();
  const name = profile?.full_name ?? "Parent";
  const firstName = name.split(" ")[0] ?? name;
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("scan");
  const [manualCode, setManualCode] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [connectedName, setConnectedName] = useState<string | null>(null);

  const { data: linkedChildren = [], refetch: refetchChildren } = useQuery({
    queryKey: ["linked-children", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => fetchLinkedChildren(user!.id),
  });

  const activeConnections = linkedChildren.filter(
    (c) => c.status === "accepted" || c.status === "pending",
  );

  const { data: aggregateStats } = useQuery({
    queryKey: ["parent-hero-stats", activeConnections.map((c) => c.student_id).join(",")],
    enabled: activeConnections.length > 0,
    queryFn: async () => {
      const summaries = await Promise.all(
        activeConnections.map(async (c) => {
          const [details, practice] = await Promise.all([
            fetchChildDetails(c.student_id),
            fetchPracticeResults(c.student_id),
          ]);
          return {
            stars: details?.stars ?? 0,
            streak: details?.streak_days ?? 0,
            activities: practice.length,
          };
        }),
      );
      return summaries.reduce(
        (acc, item) => ({
          stars: acc.stars + item.stars,
          streak: Math.max(acc.streak, item.streak),
          activities: acc.activities + item.activities,
        }),
        { stars: 0, streak: 0, activities: 0 },
      );
    },
  });

  const connectMutation = useMutation({
    mutationFn: async (familyCode: string) => {
      if (!user?.id) throw new Error("Not signed in");
      const trimmed = familyCode.trim().toUpperCase();
      if (!trimmed) throw new Error("Please enter a Family Code.");

      const match = await findFamilyByCode(trimmed);
      if (!match) {
        const err = new Error(`Hmm, we couldn't find a child with code ${trimmed}. Double-check and try again! 🌈`);
        err.name = "NotFound";
        throw err;
      }

      const result = await connectParentToFamily(user.id, match.family_id, match.student_id);
      return { ...result, full_name: match.full_name, student_id: match.student_id };
    },
    onSuccess: (data) => {
      setManualCode("");
      void queryClient.invalidateQueries({ queryKey: ["linked-children"] });
      void refetchChildren();
      if (data.alreadyConnected) {
        toast.info(`You're already connected with ${data.full_name}! 💛`, {
          description: "No changes needed — your bond is still active.",
        });
      } else {
        setConnectedName(data.full_name);
        setShowConfetti(true);
        toast.success(`🎉 You are now connected with ${data.full_name}!`, {
          description: "You can now follow their learning journey.",
          duration: 5000,
        });
        void notify(
          data.student_id,
          "Family connected 💛",
          `${firstName} connected with you on AbleVerse!`,
          "connection",
        );
        window.setTimeout(() => {
          setShowConfetti(false);
          setConnectedName(null);
        }, 4500);
      }
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : "Something went wrong. Try again!";
      toast.error(msg);
    },
  });

  async function handleConnectFromCode() {
    const clean = manualCode.trim().toUpperCase();
    if (!/^ABL-?[A-Z2-9]{6}$/.test(clean)) {
      toast.error("Family Code should look like ABL-8X4K92.");
      return;
    }
    connectMutation.mutate(clean);
  }

  function handleQRDetected(code: string) {
    connectMutation.mutate(code);
  }

  return (
    <div className="grid gap-6">
      <Confetti show={showConfetti} />

      <Panel className="relative overflow-hidden bg-mint/15">
        <div className="absolute -top-20 -right-16 size-60 rounded-full bg-sky/30 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-20 -left-10 size-56 rounded-full bg-sun/30 blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-6 items-center lg:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary">
              <span aria-hidden="true">👨‍👩‍👧</span> Parents Corner
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl">
              Welcome, {firstName} 💛
            </h1>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">
              A gentle, honest view of your child&apos;s learning journey. Every small step matters.
            </p>
            <p className="mt-4 rounded-2xl bg-card/60 px-4 py-3 text-sm font-bold text-muted-foreground">
              💡 <span className="text-foreground">Heads up:</span> AbleVerse never diagnoses. For medical or therapy questions, please speak with a qualified professional.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="glass rounded-3xl p-5 text-center">
              <p className="font-display text-4xl font-extrabold text-foreground">🧒</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{activeConnections.length}</p>
              <p className="text-xs font-bold text-muted-foreground">Children linked</p>
            </div>
            <div className="glass rounded-3xl p-5 text-center">
              <p className="font-display text-4xl font-extrabold text-foreground">⭐</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
                {aggregateStats?.stars ?? 0}
              </p>
              <p className="text-xs font-bold text-muted-foreground">Total stars</p>
            </div>
            <div className="glass rounded-3xl p-5 text-center">
              <p className="font-display text-4xl font-extrabold text-foreground">🔥</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
                {aggregateStats?.streak ?? 0}
              </p>
              <p className="text-xs font-bold text-muted-foreground">Best streak</p>
            </div>
            <div className="glass rounded-3xl p-5 text-center">
              <p className="font-display text-4xl font-extrabold text-foreground">🎯</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
                {aggregateStats?.activities ?? 0}
              </p>
              <p className="text-xs font-bold text-muted-foreground">Activities done</p>
            </div>
          </div>
        </div>
      </Panel>

      <AnimatePresence>
        {activeConnections.length === 0 ? (
          <motion.div
            key="connect-child"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
            className="grid gap-6"
          >
            <PageHeader
              emoji="🔗"
              title="Connect My Child"
              subtitle="Scan their rainbow QR code with your camera, or enter the Family Code manually."
            />

            <Panel className="overflow-hidden">
              <div
                role="tablist"
                aria-label="Connection method"
                className="mb-6 flex flex-wrap gap-2 rounded-full bg-muted/60 p-2"
              >
                <button
                  role="tab"
                  aria-selected={tab === "scan"}
                  onClick={() => setTab("scan")}
                  className={cn(
                    "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition-all sm:flex-none",
                    tab === "scan"
                      ? "bg-sky text-primary-foreground shadow-[var(--shadow-soft)]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <QrCode className="size-4" aria-hidden="true" />
                  Scan QR Code
                </button>
                <button
                  role="tab"
                  aria-selected={tab === "code"}
                  onClick={() => setTab("code")}
                  className={cn(
                    "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition-all sm:flex-none",
                    tab === "code"
                      ? "bg-grape text-primary-foreground shadow-[var(--shadow-soft)]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Keyboard className="size-4" aria-hidden="true" />
                  Enter Family Code
                </button>
              </div>

              {tab === "scan" ? (
                <motion.div
                  key="scan"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 240, damping: 18 }}
                >
                  <QRCodeScanner onDetected={handleQRDetected} />
                </motion.div>
              ) : (
                <motion.div
                  key="code"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 240, damping: 18 }}
                  className="grid gap-6"
                >
                  <div className="rounded-[1.75rem] border-2 border-dashed border-grape/40 bg-gradient-to-br from-grape/10 via-sky/5 to-sun/10 p-6 sm:p-8">
                    <div className="flex flex-col items-center gap-4 text-center">
                      <div className="grid size-20 place-items-center rounded-3xl bg-grape/15 text-grape">
                        <Sparkles className="size-10" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-extrabold">Enter your Family Code</h3>
                        <p className="mt-2 text-sm font-bold text-muted-foreground">
                          It looks like <span className="font-mono text-grape">ABL-8X4K92</span> and is printed on your child&apos;s Family QR card.
                        </p>
                      </div>
                      <form
                        className="mt-2 w-full max-w-md grid gap-4"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleConnectFromCode();
                        }}
                      >
                        <label htmlFor="family-code" className="sr-only">
                          Family Code
                        </label>
                        <input
                          id="family-code"
                          value={manualCode}
                          onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                          onPaste={(e) => {
                            const text = e.clipboardData.getData("text").toUpperCase();
                            setManualCode(text);
                          }}
                          placeholder="ABL-8X4K92"
                          maxLength={10}
                          autoComplete="off"
                          className={cn(
                            "min-h-16 w-full rounded-[1.5rem] bg-card px-6 text-center font-display text-3xl font-extrabold tracking-[0.2em] text-foreground shadow-inner outline-none transition-all focus-visible:ring-4 focus-visible:ring-grape/40",
                            connectMutation.isError && "border-2 border-coral",
                          )}
                        />
                        <PlayButton
                          tone="grape"
                          size="lg"
                          type="submit"
                          disabled={connectMutation.isPending}
                          className="w-full"
                        >
                          {connectMutation.isPending
                            ? "Connecting…"
                            : "✨ Connect with my child"}
                        </PlayButton>
                      </form>
                      <p className="text-xs font-bold text-muted-foreground">
                        Tip: Codes use letters <span className="font-mono">A-Z</span> and digits{" "}
                        <span className="font-mono">2-9</span>. No zeros or ones!
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </Panel>
          </motion.div>
        ) : (
          <motion.div
            key="connected-children"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
            className="grid gap-6"
          >
            {connectedName ? (
              <motion.div
                key={`connected-${connectedName}`}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 18 }}
                className="rounded-[1.75rem] border-2 border-mint/60 bg-gradient-to-br from-mint/20 via-sky/10 to-sun/20 p-8 text-center"
              >
                <motion.div
                  initial={{ scale: 0.4, rotate: -18 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 360, damping: 14, delay: 0.12 }}
                  className="mx-auto mb-3 grid size-24 place-items-center rounded-full bg-sun/80 text-5xl"
                >
                  🎉
                </motion.div>
                <p className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
                  You are now connected with {connectedName}!
                </p>
                <p className="mt-2 text-base font-bold text-muted-foreground">
                  Every tiny win they earn will show up here. Let&apos;s go! 🚀
                </p>
              </motion.div>
            ) : null}

            <PageHeader
              emoji="💛"
              title="Your little learners"
              subtitle="Here's what's happening in their AbleVerse world today."
            />

            {linkedChildren.map((child, idx) => (
              <LinkedChildPanel
                key={child.id}
                child={child}
                index={idx}
                parentName={firstName}
                onDisconnected={() => {
                  void queryClient.invalidateQueries({ queryKey: ["linked-children"] });
                  void refetchChildren();
                }}
              />
            ))}

            <Panel className="bg-sky/10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-extrabold">Want to add another child?</p>
                  <p className="text-sm font-bold text-muted-foreground">
                    Scan another QR or enter another Family Code.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link to="/parent/children" className={playButtonVariants({ tone: "glass" })}>
                    🔗 Manage connections
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setManualCode("");
                      setTab("scan");
                    }}
                    className={cn(playButtonVariants({ tone: "sky" }), "!h-14 !min-h-14")}
                  >
                    + Connect another child
                  </button>
                </div>
              </div>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>

      <PageHeader
        emoji="🌱"
        title="Your Parent Dashboard"
        subtitle="Everything you need to guide and celebrate your child in one warm place."
      />

      <DashboardQuickCards />
    </div>
  );
}

function LinkedChildPanel({
  child,
  index,
  parentName,
  onDisconnected,
}: {
  child: LinkedChild;
  index: number;
  parentName: string;
  onDisconnected: () => void;
}) {
  const { user } = useAuth();
  const [showDisconnect, setShowDisconnect] = useState(false);
  const [newGoal, setNewGoal] = useState("");

  const { data: details } = useQuery<ChildDetails | null>({
    queryKey: ["child-details", child.student_id],
    queryFn: () => fetchChildDetails(child.student_id),
    staleTime: 60_000,
  });

  const { data: practice = [] } = useQuery<PracticeResult[]>({
    queryKey: ["child-practice", child.student_id],
    queryFn: () => fetchPracticeResults(child.student_id),
    staleTime: 60_000,
  });

  const { data: goals = [], refetch: refetchGoals } = useQuery({
    queryKey: ["child-goals", child.student_id],
    queryFn: async () => {
      const { data } = await supabase
        .from("learning_goals")
        .select("id, title, target, done, created_at")
        .eq("student_id", child.student_id)
        .order("created_at", { ascending: false })
        .limit(8);
      return data ?? [];
    },
  });

  const readingProgress = computeReadingProgress(practice);
  const lastPractice = practice[0];
  const childName = details?.full_name ?? child.full_name;
  const shortName = childName.split(" ")[0] ?? childName;
  const completedGoals = goals.filter((g) => g.done).length;
  const goalPct = goals.length ? Math.round((completedGoals / goals.length) * 100) : 0;

  async function addGoal(e: React.FormEvent) {
    e.preventDefault();
    const clean = newGoal.trim();
    if (!clean || !user?.id) return;
    const { error } = await supabase.from("learning_goals").insert({
      student_id: child.student_id,
      created_by: user.id,
      title: clean,
      target: "Daily routine",
    });
    if (error) {
      toast.error("Couldn't save that goal.");
      return;
    }
    setNewGoal("");
    await refetchGoals();
    toast.success("Added to today's routine & goals! 🌱");
  }

  async function toggleGoal(goalId: string, done: boolean) {
    await supabase.from("learning_goals").update({ done: !done }).eq("id", goalId);
    await refetchGoals();
  }

  async function deleteGoal(goalId: string) {
    await supabase.from("learning_goals").delete().eq("id", goalId);
    await refetchGoals();
  }

  async function handleDisconnect() {
    try {
      const { disconnectConnection } = await import("@/lib/family");
      await disconnectConnection(child.id);
      toast.success(`Disconnected from ${childName}.`);
      setShowDisconnect(false);
      onDisconnected();
    } catch {
      toast.error("Couldn't disconnect. Please try again.");
    }
  }

  const missions = [
    { icon: "📖", title: "Read 3 pages", desc: "Story time with Lumi" },
    { icon: "🎯", title: "Practice a game", desc: "5 minutes of fun focus" },
    { icon: "🗣️", title: "Pronounce 5 words", desc: "Say it loud and proud" },
  ];
  const todayMission = missions[index % missions.length]!;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, type: "spring", stiffness: 220, damping: 18 }}
    >
      <Panel className="relative overflow-hidden bg-gradient-to-br from-sky/10 via-mint/5 to-sun/10">
        <div className="absolute -top-10 -right-10 size-40 rounded-full bg-sun/30 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-16 -left-10 size-48 rounded-full bg-grape/20 blur-3xl" aria-hidden="true" />

        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <div
                  className="absolute -inset-1 rounded-3xl blur-sm opacity-85"
                  style={{
                    background:
                      "linear-gradient(135deg, #38bdf8, #a78bfa, #f472b6, #fb923c, #facc15, #10b981)",
                  }}
                  aria-hidden="true"
                />
                <div className="relative grid size-20 place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-sky to-mint font-display text-2xl font-extrabold text-primary-foreground">
                  {details?.avatar ? (
                    details.avatar.startsWith("http") || details.avatar.startsWith("/") ? (
                      <img src={details.avatar} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="text-4xl" aria-hidden="true">
                        {details.avatar}
                      </span>
                    )
                  ) : (
                    initialsOf(childName)
                  )}
                </div>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-extrabold text-foreground">{childName}</h3>
                  <Badge
                    className={cn(
                      "border-0 font-extrabold",
                      child.status === "accepted"
                        ? "bg-mint/80 text-mint-foreground"
                        : "bg-sun/80 text-sun-foreground",
                    )}
                  >
                    {child.status === "accepted" ? "💛 Connected" : "⏳ Waiting"}
                  </Badge>
                </div>
                <p className="mt-1 text-sm font-bold text-muted-foreground">
                  {details?.age ? `Age ${details.age}` : "Ages 6–9"} ·{" "}
                  {details?.preferred_language === "ml" ? "മലയാളം / Malayalam" : "English"} learner
                </p>
                <p className="mt-2 text-xs font-bold text-muted-foreground">
                  Connected since {formatDate(child.connected_at) || "just now"} with {parentName}.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowDisconnect(true)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-coral/30 bg-card px-4 text-sm font-extrabold text-coral transition-all hover:-translate-y-0.5 hover:bg-coral/10"
              >
                <Unlink className="size-4" aria-hidden="true" />
                Disconnect
              </button>
              <Link to="/parent/progress" className={cn(playButtonVariants({ tone: "grape" }), "!h-11 !min-h-11 !px-5")}>
                📊 Full report
              </Link>
            </div>
          </div>

          {showDisconnect ? (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-coral/15 px-5 py-4"
            >
              <p className="text-sm font-extrabold text-coral">
                Are you sure you want to disconnect from {shortName}? You can reconnect anytime with their QR.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowDisconnect(false)}
                  className="inline-flex min-h-10 items-center rounded-full bg-card px-5 text-sm font-extrabold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleDisconnect()}
                  className="inline-flex min-h-10 items-center rounded-full bg-coral px-5 text-sm font-extrabold text-coral-foreground hover:bg-coral/90"
                >
                  Yes, disconnect
                </button>
              </div>
            </motion.div>
          ) : null}

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<Zap className="size-5" aria-hidden="true" />}
              label="XP"
              value={details?.xp ?? 0}
              tone="bg-grape/15 text-grape"
              toneRing="ring-grape/30"
            />
            <StatCard
              icon={<Star className="size-5" aria-hidden="true" />}
              label="Stars ⭐"
              value={details?.stars ?? 0}
              tone="bg-sun/20 text-sun-foreground"
              toneRing="ring-sun/40"
            />
            <StatCard
              icon={<Flame className="size-5" aria-hidden="true" />}
              label="Day streak"
              value={details?.streak_days ?? 0}
              suffix="days"
              tone="bg-coral/15 text-coral"
              toneRing="ring-coral/30"
            />
            <StatCard
              icon={<BookOpen className="size-5" aria-hidden="true" />}
              label="Reading progress"
              value={readingProgress}
              suffix="%"
              tone="bg-mint/20 text-mint-foreground"
              toneRing="ring-mint/40"
            />
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-[1.5rem] bg-card/70 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="size-5 text-grape" aria-hidden="true" />
                  <p className="font-display text-lg font-extrabold">Learning goals & routine</p>
                </div>
                {goals.length > 0 ? (
                  <span className="text-xs font-extrabold text-primary">{goalPct}%</span>
                ) : null}
              </div>
              <form onSubmit={(e) => void addGoal(e)} className="mt-3 flex gap-2">
                <input
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  placeholder="Add e.g. Read 10 mins…"
                  className="min-h-10 flex-1 rounded-full bg-background px-3 text-xs font-bold outline-none focus-visible:ring-2 focus-visible:ring-sky"
                />
                <button
                  type="submit"
                  aria-label="Add learning goal"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-sky text-primary-foreground hover:brightness-105"
                >
                  <Plus className="size-4" />
                </button>
              </form>
              {goals.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                  {goals.slice(0, 4).map((g) => (
                    <li key={g.id} className="flex items-center gap-2 rounded-xl bg-background/80 px-3 py-2 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => void toggleGoal(g.id, g.done)}
                        aria-label={`Mark ${g.title} ${g.done ? "incomplete" : "complete"}`}
                        className={cn(
                          "grid size-5 shrink-0 place-items-center rounded-full border",
                          g.done ? "border-mint bg-mint text-mint-foreground" : "border-border",
                        )}
                      >
                        {g.done ? <Check className="size-3" /> : null}
                      </button>
                      <span className={cn("flex-1 truncate", g.done && "line-through opacity-60")}>{g.title}</span>
                      <button
                        type="button"
                        onClick={() => void deleteGoal(g.id)}
                        aria-label={`Remove ${g.title}`}
                        className="text-muted-foreground hover:text-coral"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-3 flex items-start gap-3 rounded-2xl bg-gradient-to-br from-grape/15 to-sky/10 p-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-white text-xl shadow-sm">
                    {todayMission.icon}
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold">{todayMission.title}</p>
                    <p className="text-xs font-bold text-muted-foreground">Add a goal above to track daily wins!</p>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-[1.5rem] bg-card/70 p-5">
              <div className="flex items-center gap-2">
                <Activity className="size-5 text-sky" aria-hidden="true" />
                <p className="font-display text-lg font-extrabold">Last activity</p>
              </div>
              {lastPractice ? (
                <div className="mt-3 space-y-2">
                  <p className="font-extrabold text-foreground">{lastPractice.activity_title}</p>
                  <p className="text-xs font-bold text-muted-foreground">
                    {formatDate(lastPractice.created_at)} · {Math.round(lastPractice.duration_seconds / 60)} min · accuracy {lastPractice.accuracy}%
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge className="border-0 bg-sky/20 text-sky font-extrabold">
                      Score {lastPractice.score}/{lastPractice.total}
                    </Badge>
                    <Badge className="border-0 bg-mint/25 text-mint-foreground font-extrabold">
                      {lastPractice.category}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-2xl bg-sun/10 p-4 text-sm font-bold text-muted-foreground">
                  No activities yet! When {shortName} plays, you&apos;ll see it here. 🌱
                </div>
              )}
            </div>

            <div className="rounded-[1.5rem] bg-card/70 p-5">
              <div className="flex items-center gap-2">
                <BookOpen className="size-5 text-mint" aria-hidden="true" />
                <p className="font-display text-lg font-extrabold">Reading progress</p>
              </div>
              <div className="mt-4 space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-extrabold text-muted-foreground">
                    <span>Letter sounds</span>
                    <span>{Math.min(100, readingProgress + 10)}%</span>
                  </div>
                  <Progress value={Math.min(100, readingProgress + 10)} className="mt-1.5 h-2.5" />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-extrabold text-muted-foreground">
                    <span>Word blending</span>
                    <span>{Math.min(100, readingProgress)}%</span>
                  </div>
                  <Progress value={Math.min(100, readingProgress)} className="mt-1.5 h-2.5" />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-extrabold text-muted-foreground">
                    <span>Sentence fluency</span>
                    <span>{Math.max(0, readingProgress - 20)}%</span>
                  </div>
                  <Progress value={Math.max(0, readingProgress - 20)} className="mt-1.5 h-2.5" />
                </div>
              </div>
            </div>
          </div>

          {details?.last_active_date ? (
            <p className="mt-5 text-xs font-bold text-muted-foreground">
              📅 Last played on {formatDate(details.last_active_date)}.
            </p>
          ) : null}
        </div>
      </Panel>
    </motion.div>
  );
}

function StatCard({
  icon,
  label,
  value,
  suffix,
  tone,
  toneRing,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  suffix?: string;
  tone: string;
  toneRing: string;
}) {
  return (
    <div className="rounded-[1.5rem] bg-card/70 p-4 ring-1 ring-inset ring-border/60">
      <div className="flex items-center gap-2">
        <span className={cn("grid size-9 place-items-center rounded-2xl ring-2 ring-inset", tone, toneRing)}>
          {icon}
        </span>
        <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">{label}</p>
      </div>
      <p className="mt-3 font-display text-3xl font-extrabold leading-none text-foreground">
        {value.toLocaleString()}
        {suffix ? <span className="ml-1 text-base font-bold text-muted-foreground">{suffix}</span> : null}
      </p>
    </div>
  );
}

const parentCards: {
  to: string;
  emoji: string;
  title: string;
  subtitle: string;
  tone: string;
}[] = [
  {
    to: "/parent/children",
    emoji: "🧒",
    title: "Connected Children",
    subtitle: "View and manage your linked children",
    tone: "bg-sky/15",
  },
  {
    to: "/parent/progress",
    emoji: "📊",
    title: "Progress",
    subtitle: "Daily snapshots of learning growth",
    tone: "bg-mint/20",
  },
  {
    to: "/parent/assessments",
    emoji: "📝",
    title: "Assessment Reports",
    subtitle: "Friendly summaries, not spreadsheets",
    tone: "bg-sun/20",
  },
  {
    to: "/parent/ai-assistant",
    emoji: "🌼",
    title: "Lumi for Parents",
    subtitle: "Kind guidance for every question",
    tone: "bg-grape/15",
  },
  {
    to: "/parent/reports",
    emoji: "📅",
    title: "Daily Routine",
    subtitle: "Visual schedule you can both follow",
    tone: "bg-coral/15",
  },
  {
    to: "/parent/reports",
    emoji: "🏆",
    title: "Achievements",
    subtitle: "Celebrate every win, big and small",
    tone: "bg-sun/25",
  },
  {
    to: "/parent/reports",
    emoji: "📄",
    title: "Reports",
    subtitle: "Weekly summaries you can download",
    tone: "bg-mint/25",
  },
  {
    to: "/parent/messages",
    emoji: "💬",
    title: "Messages",
    subtitle: "Chat with teachers and therapists",
    tone: "bg-sky/20",
  },
  {
    to: "/parent/progress",
    emoji: "⚙️",
    title: "Settings",
    subtitle: "Preferences, notifications and profile",
    tone: "bg-grape/10",
  },
];

function DashboardQuickCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {parentCards.map((card, i) => (
        <motion.div
          key={`${card.to}-${card.title}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, type: "spring", stiffness: 220 }}
        >
          <Link to={card.to} className="block h-full">
            <Panel
              className={cn(
                "group h-full cursor-pointer transition-all hover:-translate-y-1.5",
                card.tone,
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-4xl" aria-hidden="true">
                  {card.emoji}
                </span>
              </div>
              <h2 className="mt-4 font-display text-xl font-extrabold text-foreground">
                {card.title}
              </h2>
              <p className="mt-2 text-sm font-bold text-muted-foreground">
                {card.subtitle}
              </p>
              <div className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary group-hover:gap-3 transition-all">
                Open <span aria-hidden="true">→</span>
              </div>
            </Panel>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
