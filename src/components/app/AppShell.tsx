import { Link, useNavigate } from "@tanstack/react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  Accessibility,
  LogOut,
  Menu,
  Sparkles,
  X,
  Settings,
  User,
  RefreshCw,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Ambience } from "@/components/ableverse/Ambience";
import { AppearanceAndAccessibility } from "@/components/app/AppearanceAndAccessibility";
import { homePathForRole, useAuth, type Role } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

export type NavItem = { to: string; label: string; labelMl?: string; emoji: string };

export const STUDENT_NAV: NavItem[] = [
  { to: "/student/dashboard", label: "Home", labelMl: "ഹോം", emoji: "🏠" },
  { to: "/student/journey", label: "Journey", labelMl: "യാത്ര", emoji: "🗺️" },
  { to: "/student/modules", label: "My Modules", labelMl: "മൊഡ്യൂളുകൾ", emoji: "🌟" },
  { to: "/student/materials", label: "Study", labelMl: "പഠനം", emoji: "📚" },
  { to: "/student/practice", label: "Practice", labelMl: "പരിശീലനം", emoji: "🎮" },
  { to: "/student/sign-language", label: "Sign Language", labelMl: "സൈൻ ഭാഷ", emoji: "🤟" },
  { to: "/student/teachers", label: "Teachers", labelMl: "അധ്യാപകർ", emoji: "👩‍🏫" },
  { to: "/student/ai-teacher", label: "Lumi", labelMl: "ലൂമി", emoji: "🌈" },
  { to: "/student/assessments", label: "Quizzes", labelMl: "ക്വിസുകൾ", emoji: "📝" },
  { to: "/student/progress", label: "Progress", labelMl: "പുരോഗതി", emoji: "📊" },
  { to: "/student/achievements", label: "Rewards", labelMl: "സമ്മാനങ്ങൾ", emoji: "🏆" },
  { to: "/student/certificates", label: "Certificates", labelMl: "സർട്ടിഫിക്കറ്റുകൾ", emoji: "🎓" },
  { to: "/student/accessibility", label: "Comfort", labelMl: "സൗകര്യങ്ങൾ", emoji: "♿" },
  { to: "/student/onboarding", label: "Settings", labelMl: "ക്രമീകരണങ്ങൾ", emoji: "⚙️" },
];

export const PARENT_NAV: NavItem[] = [
  { to: "/parent/dashboard", label: "Dashboard", emoji: "🏠" },
  { to: "/parent/children", label: "Children", emoji: "🔗" },
  { to: "/parent/reports", label: "Reports", emoji: "📄" },
  { to: "/parent/ai-assistant", label: "Lumi Assistant", emoji: "🌈" },
  { to: "/parent/progress", label: "Progress", emoji: "📊" },
];

export const TEACHER_NAV: NavItem[] = [
  { to: "/teacher/dashboard", label: "Dashboard", labelMl: "ഡാഷ്ബോർഡ്", emoji: "🏠" },
  { to: "/teacher/requests", label: "Requests & Builder", labelMl: "അഭ്യർത്ഥനകൾ", emoji: "🤝" },
  { to: "/teacher/classes", label: "Classes", labelMl: "ക്ലാസുകൾ", emoji: "🏫" },
  { to: "/teacher/students", label: "Students", labelMl: "വിദ്യാർത്ഥികൾ", emoji: "🧒" },
  { to: "/teacher/assignments", label: "Assignments", labelMl: "പ്രവർത്തനങ്ങൾ", emoji: "📋" },
  { to: "/teacher/progress", label: "Reports", labelMl: "റിപ്പോർട്ടുകൾ", emoji: "📊" },
  { to: "/teacher/messages", label: "Collaborate", labelMl: "സഹകരണം", emoji: "💬" },
];

export const SPECIAL_EDUCATOR_NAV: NavItem[] = [
  { to: "/special-educator/dashboard", label: "Portal", emoji: "🧩" },
];

export const SPEECH_SPECIALIST_NAV: NavItem[] = [
  { to: "/speech-specialist/dashboard", label: "Speech Hub", emoji: "🗣️" },
];

export const SIGN_INSTRUCTOR_NAV: NavItem[] = [
  { to: "/sign-instructor/dashboard", label: "ISL Studio", emoji: "🤟" },
];

export const OT_NAV: NavItem[] = [
  { to: "/occupational-therapist/dashboard", label: "OT Hub", emoji: "🖐️" },
];

function UserAvatar() {
  const navigate = useNavigate();
  const { profile, role, signOut, switchRole } = useAuth();
  const initials = profile?.full_name
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join("") ?? "AV";

  const avTone: Record<Role, string> = {
    student: "bg-gradient-to-br from-sky to-coral text-primary-foreground",
    parent: "bg-gradient-to-br from-mint to-sky text-mint-foreground",
    teacher: "bg-gradient-to-br from-grape to-sun text-primary-foreground",
    special_educator: "bg-gradient-to-br from-grape to-sky text-primary-foreground",
    speech_specialist: "bg-gradient-to-br from-grape to-coral text-primary-foreground",
    sign_instructor: "bg-gradient-to-br from-grape to-mint text-primary-foreground",
    occupational_therapist: "bg-gradient-to-br from-sun to-grape text-primary-foreground",
  };

  async function handleSwitchRole(newRole: Role) {
    await switchRole(newRole);
    await navigate({ to: homePathForRole(newRole), replace: true });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open profile menu"
          className={cn(
            "grid size-11 place-items-center rounded-full font-display text-sm font-extrabold shadow-sm transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky",
            role ? avTone[role] : "bg-accent text-accent-foreground",
          )}
        >
          {initials}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-3xl border-2 border-border p-2">
        <DropdownMenuLabel className="px-2 py-2">
          <div className="font-display text-base font-extrabold text-foreground">
            {profile?.full_name ?? "Friend"}
          </div>
          <div className="text-xs font-bold capitalize text-muted-foreground">
            {role ?? "Guest"} · {profile?.email ?? ""}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="rounded-2xl font-bold">
          <User className="mr-2 size-4" aria-hidden="true" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem className="rounded-2xl font-bold">
          <Settings className="mr-2 size-4" aria-hidden="true" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="px-2 py-1 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
          Switch Role
        </DropdownMenuLabel>
        <DropdownMenuItem
          className="rounded-2xl font-bold"
          onClick={() => void handleSwitchRole("student")}
        >
          <span className="mr-2">🧒</span>
          Student
        </DropdownMenuItem>
        <DropdownMenuItem
          className="rounded-2xl font-bold"
          onClick={() => void handleSwitchRole("parent")}
        >
          <span className="mr-2">👨‍👩‍👧</span>
          Parent
        </DropdownMenuItem>
        <DropdownMenuItem
          className="rounded-2xl font-bold"
          onClick={() => void handleSwitchRole("teacher")}
        >
          <span className="mr-2">👩‍🏫</span>
          Teacher
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="rounded-2xl font-bold text-coral focus:text-coral"
          onClick={() => void signOut()}
        >
          <LogOut className="mr-2 size-4" aria-hidden="true" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BottomNav({ role, nav }: { role: Role; nav: NavItem[] }) {
  const showItems = nav.slice(0, 5);
  return (
    <nav
      aria-label="Mobile navigation"
      className="glass fixed inset-x-2 bottom-2 z-40 rounded-[1.5rem] border-t-0 px-2 py-2 sm:inset-x-4 lg:hidden"
    >
      <ul className="grid grid-cols-5 gap-1">
        {showItems.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              activeOptions={{ exact: item.to.split("/").length === 2 }}
              activeProps={{
                className:
                  "bg-sky text-primary-foreground shadow-[var(--shadow-soft)]",
              }}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-center text-[10px] font-bold text-muted-foreground hover:bg-accent hover:text-foreground sm:text-xs"
            >
              <span aria-hidden="true" className="text-lg leading-none sm:text-xl">
                {item.emoji}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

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
  const { profile, role: actualRole, loading, signOut, switchRole } = useAuth();
  const { prefs, setPref } = usePrefs();
  const [open, setOpen] = useState(false);
  const [comfortOpen, setComfortOpen] = useState(false);
  const isMl = prefs.uiLanguage === "ml";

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
    <div className="relative min-h-screen overflow-x-clip pb-28 lg:pb-10">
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
            <span className="text-gradient hidden sm:inline">{BRAND.name}</span>
          </Link>
          {role === "teacher" ? (
            <Badge variant="outline" className="ml-2 hidden border-grape/40 bg-grape/10 font-bold text-grape sm:inline-flex">
              <RefreshCw className="mr-1 size-3" aria-hidden="true" />
              Beta
            </Badge>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setComfortOpen((v) => !v)}
              aria-expanded={comfortOpen}
              aria-label="Appearance and accessibility settings"
              title="Appearance & Accessibility"
              className="grid size-10 place-items-center rounded-full bg-grape text-primary-foreground transition-transform hover:scale-105"
            >
              <Accessibility className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPref("uiLanguage", isMl ? "en" : "ml")}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sky/15 px-3 text-xs font-extrabold text-foreground hover:bg-sky/25"
              aria-label="Toggle language between English and Malayalam"
            >
              <span>{isMl ? "🇮🇳 മലയാളം" : "🌍 English"}</span>
            </button>
            <span className="hidden text-sm font-bold text-muted-foreground md:block">
              {profile?.full_name}
            </span>
            <UserAvatar />
            <button
              type="button"
              onClick={() => void signOut()}
              className="hidden size-11 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-coral hover:text-coral-foreground md:grid"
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
        </div>
        {comfortOpen ? (
          <div className="glass mx-auto mt-3 max-h-[75vh] max-w-4xl overflow-y-auto rounded-[2rem] p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-extrabold">
                Appearance &amp; Accessibility
              </h2>
              <button
                type="button"
                onClick={() => setComfortOpen(false)}
                aria-label="Close appearance and accessibility"
                className="grid size-8 place-items-center rounded-full bg-accent text-accent-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <AppearanceAndAccessibility compact />
          </div>
        ) : null}
      </header>

      <div className="relative mx-auto flex max-w-7xl items-start gap-5 px-3 py-5">
        <nav
          aria-label="Sections"
          className={cn(
            "glass w-60 shrink-0 rounded-[1.75rem] p-3 lg:sticky lg:top-24 lg:flex lg:h-[calc(100vh-7rem)] lg:flex-col lg:justify-between",
            open
              ? "fixed inset-x-3 top-22 z-40 max-h-[calc(100vh-7rem)] w-auto overflow-y-auto"
              : "hidden",
          )}
        >
          <ul className="grid gap-1 lg:flex-1 lg:overflow-y-auto lg:pr-1">
            {nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: item.to.split("/").length === 2 }}
                  activeProps={{ className: "bg-sky text-primary-foreground shadow-sm" }}
                  className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-bold text-foreground hover:bg-accent"
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  <span>{isMl && item.labelMl ? item.labelMl : item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 shrink-0 border-t border-border/60 pt-3">
            <button
              type="button"
              onClick={() => setPref("uiLanguage", isMl ? "en" : "ml")}
              className="flex w-full items-center justify-between rounded-2xl bg-card px-3 py-2 text-xs font-extrabold hover:bg-accent"
            >
              <span>{isMl ? "ഭാഷ: മലയാളം" : "Language: English"}</span>
              <span className="text-primary">{isMl ? "EN" : "മലയാളം"}</span>
            </button>
          </div>
        </nav>
        <main className="min-w-0 flex-1 overflow-visible">{children}</main>
      </div>

      <BottomNav role={role} nav={nav} />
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
