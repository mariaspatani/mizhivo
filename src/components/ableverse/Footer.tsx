import { Sparkles } from "lucide-react";

const links = [
  { label: "About", href: "#top" },
  { label: "Resources", href: "#parents" },
  { label: "Accessibility", href: "#support" },
  { label: "Privacy", href: "#faq" },
  { label: "Contact", href: "#buddy" },
];

export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden pt-40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48" aria-hidden="true">
        {[
          { left: "12%", top: "10%", delay: "0s" },
          { left: "38%", top: "26%", delay: "0.8s" },
          { left: "64%", top: "8%", delay: "1.6s" },
          { left: "84%", top: "30%", delay: "2.2s" },
        ].map((star) => (
          <span
            key={star.left}
            className="absolute animate-twinkle text-2xl"
            style={{ left: star.left, top: star.top, animationDelay: star.delay }}
          >
            ⭐
          </span>
        ))}
      </div>

      <svg
        viewBox="0 0 1440 320"
        className="absolute bottom-0 w-full"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 190c180-60 300 30 470-10s300-90 480-40 310 20 490-30v210H0Z"
          className="fill-mint opacity-60"
        />
        <path
          d="M0 250c200-50 340 20 520-20s320-60 500-10 260 10 420-30v130H0Z"
          className="fill-sky opacity-40"
        />
      </svg>

      <div className="relative px-4 pb-12">
        <div className="glass mx-auto max-w-6xl rounded-[2.5rem] p-8 sm:p-12">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <a href="#top" className="flex items-center gap-3 font-display text-2xl font-extrabold">
              <span className="grid size-12 place-items-center rounded-2xl bg-[image:var(--gradient-cool)] text-primary-foreground">
                <Sparkles className="size-6" aria-hidden="true" />
              </span>
              <span className="text-gradient">AbleVerse</span>
            </a>
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="inline-flex min-h-11 items-center rounded-full bg-card px-5 font-bold transition-transform hover:-translate-y-1"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <p className="mt-10 text-center font-display text-xl font-extrabold sm:text-2xl">
            Made with 💜 by AbleVerse and Lumi — celebrating every child&apos;s unique abilities.
          </p>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            🌈 🌳 ☁️ AbleVerse — an inclusive learning world for all.
          </p>
        </div>
      </div>
    </footer>
  );
}