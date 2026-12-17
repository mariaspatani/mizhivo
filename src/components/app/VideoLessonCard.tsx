import { useState } from "react";
import { CheckCircle2, ExternalLink, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export type CuratedVideoLesson = {
  id: string;
  youtubeId: string;
  title: string;
  author: string;
  category: string;
  duration: string;
  intro: string;
  captionsNote: string;
  comprehension: {
    question: string;
    options: { label: string; correct: boolean }[];
    explanation: string;
  };
};

export const CURATED_VIDEO_LESSONS: CuratedVideoLesson[] = [
  {
    id: "isl-islrtc-az",
    youtubeId: "VdwKSyza5oI",
    title: "Indian Sign Language (ISL) Alphabets A to Z",
    author: "Indian Sign Language Research and Training Centre (ISLRTC)",
    category: "Sign Language",
    duration: "4 min",
    intro:
      "Watch how each letter from A to Z is formed clearly with your hands in Indian Sign Language. Pause anytime to copy a sign!",
    captionsNote: "Captions & visual demonstrations included",
    comprehension: {
      question: "What does fingerspelling A to Z in ISL help you do?",
      options: [
        { label: "Spell names and words using hand shapes", correct: true },
        { label: "Only count numbers", correct: false },
        { label: "Play music without hands", correct: false },
      ],
      explanation: "Fingerspelling lets you spell names, places, and new words letter by letter with your hands!",
    },
  },
  {
    id: "isl-def-alphabet",
    youtubeId: "Vj_13bdU4dU",
    title: "ISL Alphabet Practice (Deaf Enabled Foundation)",
    author: "Deaf Enabled Foundation",
    category: "Sign Language",
    duration: "3 min",
    intro:
      "A calm, clear demonstration of the Indian Sign Language alphabet with steady pacing for beginners.",
    captionsNote: "Visual captions & clear hand framing",
    comprehension: {
      question: "When practising sign language, what is most helpful?",
      options: [
        { label: "Going slowly and watching hand position clearly", correct: true },
        { label: "Rushing as fast as possible", correct: false },
        { label: "Hiding your hands", correct: false },
      ],
      explanation: "Going slowly helps your fingers learn each shape comfortably!",
    },
  },
  {
    id: "phonics-kidstv123",
    youtubeId: "BELlZKpi1Zs",
    title: "Phonics Song 2 — Letter Sounds A to Z",
    author: "KidsTV123",
    category: "Reading & Phonics",
    duration: "4 min",
    intro:
      "Listen and sing along as each letter shows a friendly picture and makes its phonics sound.",
    captionsNote: "On-screen letters + YouTube captions enabled",
    comprehension: {
      question: "In phonics, what sound does the letter A make in Apple?",
      options: [
        { label: "/a/ like Apple 🍎", correct: true },
        { label: "/z/ like Zebra 🦓", correct: false },
        { label: "/m/ like Moon 🌙", correct: false },
      ],
      explanation: "A makes the short /a/ sound at the start of Apple!",
    },
  },
  {
    id: "counting-singing-walrus",
    youtubeId: "DR-cfDsHCGA",
    title: "Counting 1 to 10 Song",
    author: "The Singing Walrus",
    category: "Mathematics",
    duration: "3 min",
    intro:
      "Count gently from 1 to 10 together with rhythm and visual numbers on screen.",
    captionsNote: "Visual numbers + YouTube captions enabled",
    comprehension: {
      question: "Which number comes right after 7 when counting up?",
      options: [
        { label: "8", correct: true },
        { label: "5", correct: false },
        { label: "10", correct: false },
      ],
      explanation: "Counting forward goes 6, 7, 8, 9, 10!",
    },
  },
];

export function VideoLessonCard({
  video,
  onQuizComplete,
}: {
  video: CuratedVideoLesson;
  onQuizComplete?: (correct: boolean) => void;
}) {
  const [embedBlocked, setEmbedBlocked] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const watchUrl = `https://www.youtube.com/watch?v=${video.youtubeId}`;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=0&cc_load_policy=1&rel=0`;

  return (
    <div className="glass grid gap-4 rounded-[1.75rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="rounded-full bg-sky/15 px-3 py-1 text-xs font-extrabold text-primary">
            🎬 {video.category} · {video.duration}
          </span>
          <h3 className="mt-2 font-display text-xl font-extrabold">{video.title}</h3>
          <p className="text-xs font-bold text-muted-foreground">By {video.author} · {video.captionsNote}</p>
        </div>
        <button
          type="button"
          onClick={() => speak(`${video.title}. ${video.intro}`, "en")}
          aria-label={`Read introduction for ${video.title}`}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-sky hover:text-primary-foreground"
        >
          <Volume2 className="size-5" aria-hidden="true" />
        </button>
      </div>

      <p className="rounded-2xl bg-card/80 px-4 py-3 text-sm font-semibold text-foreground">
        {video.intro}
      </p>

      {!embedBlocked ? (
        <div className="overflow-hidden rounded-2xl bg-black/90 aspect-video">
          <iframe
            src={embedUrl}
            title={video.title}
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            className="size-full border-0"
            onError={() => setEmbedBlocked(true)}
          />
        </div>
      ) : (
        <div className="rounded-2xl bg-sun/15 p-6 text-center">
          <p className="font-display text-lg font-extrabold">Video preview unavailable here</p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            Open the verified educational video directly on YouTube with captions.
          </p>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-sky px-5 py-2.5 text-sm font-extrabold text-primary-foreground"
          >
            Watch on YouTube <ExternalLink className="size-4" />
          </a>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-muted-foreground">
        <span>No autoplay — press play when ready.</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setEmbedBlocked((v) => !v)}
            className="underline hover:text-foreground"
          >
            {embedBlocked ? "Try embedded player" : "Player not loading?"}
          </button>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary underline"
          >
            Open YouTube <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>

      {/* Comprehension check after video */}
      <div className="rounded-2xl bg-mint/15 p-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-mint-foreground">
          Quick Check After Watching
        </p>
        <p className="mt-1 font-display text-base font-extrabold">{video.comprehension.question}</p>
        <div className="mt-3 grid gap-2">
          {video.comprehension.options.map((opt, idx) => {
            const selected = picked === idx;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  setPicked(idx);
                  toast[opt.correct ? "success" : "info"](
                    opt.correct ? `Well done! ${video.comprehension.explanation}` : "Good try! Have another look at the video 🌱",
                  );
                  onQuizComplete?.(opt.correct);
                }}
                className={cn(
                  "flex min-h-12 items-center gap-2 rounded-xl bg-card px-4 text-left text-sm font-bold transition",
                  selected && opt.correct && "bg-mint text-mint-foreground",
                  selected && !opt.correct && "bg-coral/30",
                )}
              >
                {selected && opt.correct ? <CheckCircle2 className="size-4 shrink-0" /> : null}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

