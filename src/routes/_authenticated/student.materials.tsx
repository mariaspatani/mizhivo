import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { useState } from "react";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { fetchMaterials, type StudyMaterial } from "@/lib/data";
import { speak } from "@/lib/speech";

export const Route = createFileRoute("/_authenticated/student/materials")({
  component: Materials,
});

function Materials() {
  const { data: materials = [], isLoading } = useQuery({ queryKey: ["materials"], queryFn: fetchMaterials });
  const [open, setOpen] = useState<StudyMaterial | null>(null);

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📖" title="Study materials" subtitle="Short, gentle lessons with pictures and sound." />

      {isLoading ? <p className="font-bold text-muted-foreground">Loading lessons…</p> : null}

      {open ? (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold">
              {open.emoji} {open.title}
            </h2>
            <PlayButton tone="glass" onClick={() => setOpen(null)}>
              ← Back to list
            </PlayButton>
          </div>
          <p className="mt-1 font-bold text-grape">{open.title_ml}</p>
          <p className="mt-2 text-muted-foreground">{open.description}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {(open.content ?? []).map((c) => (
              <li key={c.word} className="flex items-center gap-4 rounded-[1.25rem] bg-card p-4">
                <span className="text-4xl" aria-hidden="true">
                  {c.emoji}
                </span>
                <span className="flex-1">
                  <span className="block font-display text-lg font-extrabold">{c.word}</span>
                  <span className="block font-bold text-muted-foreground">{c.ml}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Hear ${c.word}`}
                  onClick={() => speak(c.word, "en")}
                  className="grid size-12 place-items-center rounded-full bg-accent text-accent-foreground"
                >
                  <Volume2 className="size-5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setOpen(m)}
              className="glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1"
            >
              <span className="text-4xl" aria-hidden="true">
                {m.emoji}
              </span>
              <h3 className="mt-3 font-display text-lg font-extrabold">{m.title}</h3>
              <p className="font-bold text-grape">{m.title_ml}</p>
              <p className="mt-2 text-sm font-semibold text-muted-foreground">{m.description}</p>
              <p className="mt-3 text-sm font-extrabold text-foreground">
                {m.category} · {m.difficulty} · {m.minutes} min
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}