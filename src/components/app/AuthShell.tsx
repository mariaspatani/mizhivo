import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Ambience } from "@/components/ableverse/Ambience";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-x-clip px-4 py-10">
      <Ambience />
      <div className="relative mx-auto w-full max-w-xl">
        <Link to="/" className="mx-auto flex w-fit items-center gap-2.5 font-display text-2xl font-extrabold">
          <span className="grid size-11 place-items-center rounded-2xl bg-[image:var(--gradient-cool)] text-primary-foreground">
            <Sparkles className="size-6" aria-hidden="true" />
          </span>
          <span className="text-gradient">AbleVerse</span>
        </Link>
        <div className="glass mt-8 rounded-[2rem] p-7 sm:p-9">
          <h1 className="font-display text-3xl font-extrabold text-foreground">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>
        {footer ? <div className="mt-6 text-center text-muted-foreground">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-extrabold text-foreground">{label}</span>
      {hint ? <span className="ml-2 text-xs text-muted-foreground">{hint}</span> : null}
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

export const inputClass =
  "w-full min-h-13 rounded-2xl border-2 border-border bg-card px-4 text-base font-semibold text-foreground outline-none transition-colors focus-visible:border-sky";