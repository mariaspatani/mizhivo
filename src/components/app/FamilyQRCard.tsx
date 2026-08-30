import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Copy, Download, Share2 } from "lucide-react";
import { Panel } from "@/components/app/AppShell";
import { cn } from "@/lib/utils";
import type { Family } from "@/lib/family";
import type { Profile, StudentProfile } from "@/lib/auth";

type Props = {
  family: Family;
  profile: Profile | null;
  student: StudentProfile | null;
  className?: string;
};

function getLevelLabel(stars: number): { label: string; emoji: string } {
  if (stars >= 500) return { label: "Level 5 Legend", emoji: "🌟" };
  if (stars >= 300) return { label: "Level 4 Master", emoji: "⭐" };
  if (stars >= 150) return { label: "Level 3 Explorer", emoji: "⭐" };
  if (stars >= 60) return { label: "Level 2 Adventurer", emoji: "✨" };
  return { label: "Level 1 Starter", emoji: "🌱" };
}

export function FamilyQRCard({ family, profile, student, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [qrLoaded, setQrLoaded] = useState(false);
  const name = profile?.full_name ?? "Aarav";
  const firstName = name.split(" ")[0] ?? name;
  const initials =
    profile?.full_name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]!.toUpperCase())
      .join("") ?? "AV";
  const stars = student?.stars ?? 0;
  const level = getLevelLabel(stars);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const payload = family.qr_value && family.qr_value.length
          ? family.qr_value
          : JSON.stringify({ familyCode: family.family_code });
        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, payload, {
            width: 220,
            margin: 2,
            color: { dark: "#000000", light: "#ffffff" },
            errorCorrectionLevel: "M",
          });
          if (!cancelled) setQrLoaded(true);
        }
      } catch (err) {
        console.warn("[FamilyQRCard] QR render failed:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [family.family_code, family.qr_value]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(family.family_code);
      toast.success(`Copied ${family.family_code} to clipboard! 📋`);
    } catch {
      toast.error("Couldn't copy. Try selecting the text manually.");
    }
  }

  async function downloadQR() {
    try {
      if (!canvasRef.current) {
        toast.error("QR code isn't ready yet. Please try again.");
        return;
      }
      const link = document.createElement("a");
      link.download = `${firstName}-AbleVerse-Family-QR.png`;
      link.href = canvasRef.current.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("QR code downloaded! 📥");
    } catch {
      toast.error("Couldn't download the QR. Please try again.");
    }
  }

  async function shareQR() {
    try {
      const shareData: ShareData = {
        title: `${firstName}'s AbleVerse Family Code`,
        text: `Connect with ${firstName} on AbleVerse using Family Code: ${family.family_code}`,
      };
      if (navigator.share) {
        await navigator.share(shareData);
        toast.success("Shared! 💌");
        return;
      }
      await navigator.clipboard.writeText(`${shareData.text}\n\nFamily Code: ${family.family_code}`);
      toast.success("Family Code copied — ready to share! 📋");
    } catch {
      toast.error("Share cancelled or unavailable.");
    }
  }

  return (
    <div className={cn("relative", className)}>
      <div
        className="absolute -inset-1 rounded-[2rem] blur-[2px] opacity-90"
        style={{
          background:
            "linear-gradient(135deg, #38bdf8 0%, #22d3ee 15%, #10b981 30%, #a3e635 45%, #facc15 60%, #fb923c 75%, #f472b6 90%, #a78bfa 100%)",
        }}
        aria-hidden="true"
      />
      <Panel className="relative overflow-visible bg-card/90 !p-0">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <div
                className="absolute -inset-1 rounded-2xl blur-[2px] opacity-80"
                style={{
                  background:
                    "linear-gradient(135deg, #38bdf8, #a78bfa, #f472b6, #fb923c, #facc15, #10b981)",
                }}
                aria-hidden="true"
              />
              <div className="relative grid size-20 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-sky to-coral text-4xl font-extrabold text-primary-foreground">
                {initials}
              </div>
            </div>
            <div>
              <p className="font-display text-sm font-extrabold uppercase tracking-wider text-muted-foreground">
                AbleVerse Family Identity
              </p>
              <h3 className="mt-1 font-display text-3xl font-extrabold leading-tight text-grape">
                {firstName}
              </h3>
              <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-grape/15 px-4 py-1.5 text-sm font-extrabold text-grape">
                {level.label} <span aria-hidden="true">{level.emoji}</span>
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border-2 border-dashed border-sun/40 bg-gradient-to-br from-sky/10 via-mint/10 to-sun/15 p-6 sm:p-8">
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
              <div className="relative">
                <div
                  className="absolute -inset-3 rounded-[2rem]"
                  style={{
                    background:
                      "conic-gradient(from 140deg, #38bdf8, #22d3ee, #10b981, #a3e635, #facc15, #fb923c, #f472b6, #a78bfa, #38bdf8)",
                    filter: "blur(6px)",
                    opacity: 0.85,
                  }}
                  aria-hidden="true"
                />
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: qrLoaded ? 1 : 0.4 }}
                  transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.1 }}
                  className="relative rounded-[1.75rem] bg-white p-4 shadow-[0_20px_55px_-20px_rgba(167,139,250,0.55)]"
                >
                  <canvas ref={canvasRef} className="block h-[220px] w-[220px]" />
                </motion.div>
              </div>
              <div className="grid w-full max-w-sm gap-3 text-center sm:text-left">
                <p className="text-sm font-bold text-muted-foreground">
                  Family ID
                </p>
                <motion.p
                  key={family.family_code}
                  initial={{ y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="select-all break-all font-display text-4xl font-extrabold tracking-wider text-grape"
                >
                  {family.family_code}
                </motion.p>
                <p className="text-sm font-bold text-muted-foreground">
                  👨‍👩‍👧 Parents scan this QR or enter the Family Code to connect securely.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => void copyCode()}
              className="group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-sky px-6 text-base font-extrabold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-sky/90 focus-visible:outline-3 focus-visible:outline-offset-3"
            >
              <Copy className="size-5" aria-hidden="true" />
              Copy ID
            </button>
            <button
              type="button"
              onClick={() => void downloadQR()}
              className="group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-mint px-6 text-base font-extrabold text-mint-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-mint/90 focus-visible:outline-3 focus-visible:outline-offset-3"
            >
              <Download className="size-5" aria-hidden="true" />
              Download QR
            </button>
            <button
              type="button"
              onClick={() => void shareQR()}
              className="group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-grape px-6 text-base font-extrabold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-grape/90 focus-visible:outline-3 focus-visible:outline-offset-3"
            >
              <Share2 className="size-5" aria-hidden="true" />
              Share
            </button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
