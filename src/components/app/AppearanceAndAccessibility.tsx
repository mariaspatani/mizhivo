import { BookOpen, Check, Contrast, Monitor, Moon, PauseCircle, Sun, Type } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { usePrefs, type ThemeMode } from "@/lib/prefs";
import { cn } from "@/lib/utils";

const THEME_OPTIONS: {
  id: ThemeMode;
  label: string;
  description: string;
  icon: typeof Sun;
  previewBg: string;
  previewCard: string;
  previewDot: string;
}[] = [
  {
    id: "light",
    label: "Light",
    description: "Soft pastel daylight theme (default)",
    icon: Sun,
    previewBg: "bg-[#f3f8ff]",
    previewCard: "bg-white border-sky-200",
    previewDot: "bg-sky-400",
  },
  {
    id: "dark",
    label: "Dark",
    description: "Calm dark navy theme for low-glare comfort",
    icon: Moon,
    previewBg: "bg-[#151e34]",
    previewCard: "bg-[#222f4e] border-indigo-400/40",
    previewDot: "bg-indigo-400",
  },
  {
    id: "system",
    label: "System",
    description: "Automatically matches your device setting",
    icon: Monitor,
    previewBg: "bg-gradient-to-r from-[#f3f8ff] 50% to-[#151e34] 50%",
    previewCard: "bg-white/90 border-purple-300",
    previewDot: "bg-purple-500",
  },
];

const TEXT_PRESETS = [
  { label: "Small (90%)", value: 90 },
  { label: "Default (100%)", value: 100 },
  { label: "Large (120%)", value: 120 },
  { label: "Extra Large (140%)", value: 140 },
];

export function AppearanceAndAccessibility({ compact = false }: { compact?: boolean }) {
  const { prefs, resolvedTheme, setThemeMode, toggle, setPref } = usePrefs();

  const a11yToggles: {
    key: "contrast" | "dyslexia" | "reduceMotion";
    label: string;
    description: string;
    icon: typeof Contrast;
    tooltip: string;
  }[] = [
    {
      key: "contrast",
      label: "High Contrast",
      description: "Improves visual contrast and borders for easier reading.",
      icon: Contrast,
      tooltip: "Works independently of Light, Dark, or System mode",
    },
    {
      key: "dyslexia",
      label: "Dyslexia-Friendly Font",
      description: "Switches to OpenDyslexic font with wider letter spacing.",
      icon: BookOpen,
      tooltip: "Applies weighted OpenDyslexic letters across the platform",
    },
    {
      key: "reduceMotion",
      label: "Reduced Motion",
      description: "Reduces animations, floating effects, and page transitions.",
      icon: PauseCircle,
      tooltip: "Calms screen movement across Mizhivo",
    },
  ];

  return (
    <div className={cn("grid gap-5", compact ? "gap-4" : "gap-6")}>
      {/* 1. Three-option Appearance Selector (Light / Dark / System) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-extrabold text-foreground">
              Appearance Theme
            </h3>
            <p className="text-xs font-semibold text-muted-foreground">
              Choose Light, Dark, or System for {BRAND.name}. Currently displaying{" "}
              <span className="font-extrabold text-primary capitalize">{resolvedTheme}</span>.
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Appearance theme"
          className="mt-3 grid gap-3 sm:grid-cols-3"
        >
          {THEME_OPTIONS.map((opt) => {
            const selected = prefs.themeMode === opt.id;
            const Icon = opt.icon;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                title={opt.description}
                onClick={() => setThemeMode(opt.id)}
                className={cn(
                  "flex flex-col gap-2.5 rounded-2xl border-2 bg-card p-3 text-left transition",
                  selected
                    ? "border-primary ring-2 ring-primary/30 shadow-sm"
                    : "border-border hover:bg-accent/60",
                )}
              >
                {/* Visual Mini Preview */}
                <div
                  className={cn(
                    "relative flex h-12 w-full items-center justify-between rounded-xl border p-2",
                    opt.previewBg,
                  )}
                  aria-hidden="true"
                >
                  <div className={cn("h-6 w-14 rounded-lg border px-1.5 py-1", opt.previewCard)}>
                    <span className={cn("block h-1.5 w-8 rounded-full", opt.previewDot)} />
                    <span className="mt-1 block h-1 w-5 rounded-full bg-slate-400/60" />
                  </div>
                  {selected ? (
                    <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                      <Check className="size-3.5" />
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-primary shrink-0" aria-hidden="true" />
                  <span className="font-display text-sm font-extrabold text-foreground">
                    {opt.label}
                  </span>
                </div>
                {!compact ? (
                  <p className="text-xs font-semibold text-muted-foreground">{opt.description}</p>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Accessibility Toggles */}
      <div>
        <h3 className="font-display text-base font-extrabold text-foreground">
          Accessibility Controls
        </h3>
        <div className={cn("mt-3 grid gap-3", compact ? "sm:grid-cols-3" : "sm:grid-cols-3")}>
          {a11yToggles.map((item) => {
            const on = Boolean(prefs[item.key]);
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={on}
                title={item.tooltip}
                onClick={() => toggle(item.key)}
                className={cn(
                  "flex flex-col justify-between gap-2 rounded-2xl border-2 bg-card p-3.5 text-left transition",
                  on
                    ? "border-primary bg-sky/10 ring-2 ring-primary/25"
                    : "border-border hover:bg-accent/60",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-sky/15 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                      on
                        ? "bg-mint text-mint-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {on ? "Enabled" : "Off"}
                  </span>
                </div>
                <div>
                  <p className="font-display text-sm font-extrabold text-foreground">{item.label}</p>
                  <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Text Size Slider + Quick Presets */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Type className="size-4 text-primary" aria-hidden="true" />
            <label htmlFor={compact ? "nav-text-scale" : "profile-text-scale"} className="font-display text-sm font-extrabold">
              Text Size
            </label>
          </div>
          <span className="rounded-full bg-sky/20 px-3 py-0.5 text-xs font-extrabold text-foreground">
            {prefs.textScale}%
          </span>
        </div>

        <input
          id={compact ? "nav-text-scale" : "profile-text-scale"}
          type="range"
          min={90}
          max={150}
          step={5}
          value={prefs.textScale}
          onChange={(e) => setPref("textScale", Number(e.target.value))}
          className="mt-3 h-2.5 w-full cursor-pointer rounded-full accent-[var(--sky)]"
          aria-label={`Text size ${prefs.textScale}%`}
        />

        <div className="mt-3 flex flex-wrap gap-2">
          {TEXT_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              aria-pressed={prefs.textScale === preset.value}
              onClick={() => setPref("textScale", preset.value)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-extrabold transition",
                prefs.textScale === preset.value
                  ? "bg-sky text-primary-foreground"
                  : "bg-accent text-accent-foreground hover:bg-sky/20",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
