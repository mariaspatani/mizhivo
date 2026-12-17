import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Lock, CheckCircle2, Sparkles } from "lucide-react";
import { PlayButton, playButtonVariants } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { fetchAssessmentResults, fetchPracticeResults } from "@/lib/data";
import { computeJourneyProgress, JOURNEY_LEVELS } from "@/lib/ecosystem";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/journey")({
  component: StudentJourneyPage,
});

function StudentJourneyPage() {
  const { student, profile } = useAuth();
  const isDemo = student?.user_id?.startsWith("demo-") ?? false;

  const { data: practice = [] } = useQuery({
    queryKey: ["journey-practice", student?.user_id],
    enabled: Boolean(student?.user_id) && !isDemo,
    queryFn: () => fetchPracticeResults(student!.user_id),
  });

  const { data: assessments = [] } = useQuery({
    queryKey: ["journey-assessments", student?.user_id],
    enabled: Boolean(student?.user_id) && !isDemo,
    queryFn: () => fetchAssessmentResults(student!.user_id),
  });

  const practiceCount = isDemo ? 4 : practice.length;
  const assessmentCount = isDemo ? 1 : assessments.length;
  const stars = student?.stars ?? 0;

  const { unlockedLevel, percent } = computeJourneyProgress({
    practiceCount,
    assessmentCount,
    stars,
  });

  const currentLvl = JOURNEY_LEVELS.find((l) => l.level === unlockedLevel) ?? JOURNEY_LEVELS[0]!;

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🗺️"
        title="My Learning Journey"
        subtitle={`Step-by-step progression tailored for ${profile?.full_name || "you"}`}
      />

      {/* Overall Journey Progress */}
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-grape text-primary-foreground border-0 font-extrabold">
                Level {unlockedLevel} of {JOURNEY_LEVELS.length}
              </Badge>
              {isDemo ? (
                <Badge className="bg-sun text-sun-foreground border-0 font-extrabold">DEMO</Badge>
              ) : null}
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold">
              {currentLvl.emoji} {currentLvl.title}
            </h2>
            <p className="text-sm font-semibold text-muted-foreground">
              ⭐ {stars} stars • 🎮 {practiceCount} activities completed • 📝 {assessmentCount} quizzes completed
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <PlayButton
              tone="glass"
              onClick={() =>
                speak(
                  `You are on Level ${unlockedLevel}: ${currentLvl.title}. You have earned ${stars} stars so far. Keep shining!`,
                  "en",
                )
              }
            >
              🔊 Hear Progress
            </PlayButton>
            <Link
              to={currentLvl.recommendedRoutes[0]!.to as "/student/dashboard"}
              className={playButtonVariants({ tone: "mint" })}
            >
              <Sparkles className="size-4" aria-hidden="true" /> Resume Learning
            </Link>
          </div>
        </div>

        <div className="mt-4 h-4 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-[image:var(--gradient-cool)] transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-1.5 text-right text-xs font-extrabold text-primary">{percent}% Journey Complete</p>
      </Panel>

      {/* 6 Level Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {JOURNEY_LEVELS.map((lvl) => {
          const unlocked = lvl.level <= unlockedLevel;
          const completed = lvl.level < unlockedLevel;
          return (
            <Panel
              key={lvl.level}
              className={cn(
                "flex flex-col justify-between gap-4 transition",
                !unlocked && "opacity-75",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-extrabold">
                    {lvl.emoji} Level {lvl.level} — {lvl.title}
                  </span>
                  {completed ? (
                    <Badge className="bg-mint text-mint-foreground border-0 font-extrabold">
                      <CheckCircle2 className="mr-1 size-3" aria-hidden="true" /> Completed
                    </Badge>
                  ) : unlocked ? (
                    <Badge className="bg-sky text-primary-foreground border-0 font-extrabold">
                      Unlocked
                    </Badge>
                  ) : (
                    <Badge className="bg-muted text-muted-foreground border-0 font-extrabold">
                      <Lock className="mr-1 size-3" aria-hidden="true" /> Locked
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold text-muted-foreground">{lvl.subtitle}</p>
                <p className="mt-2 text-xs font-bold text-primary">
                  Criteria: {lvl.minActivities} activities • {lvl.minAssessments} quizzes • {lvl.minStars} stars
                </p>
              </div>

              {unlocked ? (
                <div className="flex flex-wrap gap-2">
                  {lvl.recommendedRoutes.map((r) => (
                    <Link
                      key={r.to}
                      to={r.to as "/student/dashboard"}
                      className={playButtonVariants({ tone: "glass" })}
                    >
                      {r.emoji} {r.label}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-card px-3 py-2 text-xs font-bold text-muted-foreground">
                  Complete the criteria above to unlock Level {lvl.level}!
                </p>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
