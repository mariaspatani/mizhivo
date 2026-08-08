import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Menu, Sparkles, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Ambience } from "@/components/ableverse/Ambience";
import { NotificationBell } from "@/components/app/NotificationBell";
import { homePathForRole, useAuth, type Role } from "@/lib/auth";
import { cn } from "@/lib/utils";

export type NavItem = { to: string; label: string; emoji: string };

export const STUDENT_NAV: NavItem[] = [
  { to: "/student", label: "Home", emoji: "🏠" },
  { to: "/student/ai-teacher", label: "AI Teacher", emoji: "🤖" },
  { to: "/student/english", label: "English", emoji: "🔤" },
  { to: "/student/pronunciation", label: "Pronunciation", emoji: "🎤" },
  { to: "/student/materials", label: "Materials", emoji: "📖" },
  { to: "/student/practice", label: "Practice", emoji: "🎯" },
  { to: "/student/assessments", label: "Assessments", emoji: "📝" },
  { to: "/student/progress", label: "Progress", emoji: "📊" },
  { to: "/student/achievements", label: "Rewards", emoji: "🏆" },
  { to: "/student/accessibility", label: "Comfort", emoji: "♿" },
];

export const PARENT_NAV: NavItem[] = [
  { to: "/parent", label: "Overview", emoji: "🏠" },
  { to: "/parent/children", label: "Children", emoji: "🔗" },
  { to: "/parent/progress", label: "Progress", emoji: "📊" },
  { to: "/parent/assessments", label: "Assessments", emoji: "📝" },
  { to: "/parent/reports", label: "Reports", emoji: "📄" },
  { to: "/parent/ai-assistant", label: "AI Assistant", emoji: "🤖" },
  { to: "/parent/messages", label: "Messages", emoji: "💬" },
];

export const TEACHER_NAV: NavItem[] = [
  { to: "/teacher", label: "Dashboard", emoji: "🏠" },
  { to: "/teacher/students", label: "Students", emoji: "🧒" },
  { to: "/teacher/classes", label: "Classes", emoji: "🏫" },
  { to: "/teacher/assignments", label: "Assignments", emoji: "📋" },
  { to: "/teacher/assessments", label: "Assessments", emoji: "📝" },
  { to: "/teacher/progress", label: "Progress", emoji: "📊" },
  { to: "/teacher/messages", label: "Messages", emoji: "💬" },
];

export function AppShell({
  role,
  nav,
  children,
  tone = "playful",
}: {
  role: Role;
  nav: NavItem[];
  children: ReactNode;
  tone?: "playful" | "pro";
}) {
  const navigate = useNavigate();
  const { profile, role: actualRole, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && actualRole && actualRole !== role) {
      void navigate({ to: homePathForRole(actualRole), replace: true });
    }
  }, [loading, actualRole, role, navigate]);

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center text-lg font-bold text-muted-foreground">
        Getting things ready…
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      {tone === "playful" ? <Ambience /> : null}
      <header className="sticky top-0 z-50 px-3 pt-3">
        <div className="glass mx-auto flex max-w-7xl items-center gap-3 rounded-[1.75rem] px-4 py-3">
          <Link
            to={homePathForRole(role)}
            className="flex items-center gap-2 font-display text-lg font-extrabold"
          >
            <span className="grid size-10 place-items-center rounded-2xl bg-[image:var(--gradient-cool)] text-primary-foreground">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="text-gradient">AbleVerse</span>
          </Link>
          <span className="ml-auto hidden text-sm font-bold text-muted-foreground sm:block">
            {profile?.full_name}
          </span>
          <NotificationBell />
          <button
            type="button"
            onClick={() => void signOut()}
            className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-coral hover:text-coral-foreground"
            aria-label="Log out"
          >
            <LogOut className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Open sections"
            className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </header>

      <div className="relative mx-auto flex max-w-7xl gap-5 px-3 py-5">
        <nav
          aria-label="Sections"
          className={cn(
            "glass w-60 shrink-0 self-start rounded-[1.75rem] p-3 lg:sticky lg:top-24 lg:block",
            open
              ? "fixed inset-x-3 top-22 z-40 w-auto"
              : "hidden",
          )}
        >
          <ul className="grid gap-1">
            {nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: item.to.split("/").length === 2 }}
                  activeProps={{ className: "bg-sky text-primary-foreground" }}
                  className="flex min-h-12 items-center gap-3 rounded-2xl px-3 font-bold text-foreground hover:bg-accent"
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  emoji,
  title,
  subtitle,
  action,
}: {
  emoji: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
          <span aria-hidden="true" className="mr-2">
            {emoji}
          </span>
          {title}
        </h1>
        {subtitle ? <p className="mt-2 text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("glass rounded-[1.75rem] p-6", className)}>{children}</section>;
}