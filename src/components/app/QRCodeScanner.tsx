import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, CameraOff, X, ScanFace } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  onDetected: (familyCode: string) => void;
  className?: string;
};

export function QRCodeScanner({ onDetected, className }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const detectedRef = useRef(false);

  async function stopCamera() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setActive(false);
  }

  function parseQRData(raw: string): string | null {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && "familyCode" in parsed) {
        return (parsed as { familyCode: string }).familyCode as string;
      }
    } catch {
      /* not JSON — treat as raw code */
    }
    const trimmed = raw.trim();
    if (/^ABL-?[A-Z2-9]{6}$/i.test(trimmed)) {
      return trimmed.toUpperCase().startsWith("ABL")
        ? trimmed.toUpperCase()
        : `ABL-${trimmed.toUpperCase()}`;
    }
    return trimmed.toUpperCase();
  }

  function tick() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      rafRef.current = requestAnimationFrame(tick);
      return;
    }
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      const w = video.videoWidth;
      const h = video.videoHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, w, h);
        try {
          const imageData = ctx.getImageData(0, 0, w, h);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
          });
          if (code && code.data && !detectedRef.current) {
            detectedRef.current = true;
            const parsed = parseQRData(code.data);
            if (parsed) {
              toast.success("QR detected! 🎉", { description: parsed });
              onDetected(parsed);
            } else {
              toast.error("That QR doesn't look like an AbleVerse family code.");
              detectedRef.current = false;
            }
          }
        } catch {
          /* ignore frame read errors */
        }
      }
    }
    if (!detectedRef.current) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }

  async function startCamera() {
    detectedRef.current = false;
    setError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Your browser doesn't support camera access.");
      toast.error("Camera not supported on this device.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);
      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Camera permission denied.";
      setError(msg);
      toast.error("Couldn't access camera. Please check permissions.");
    }
  }

  useEffect(() => () => {
    stopCamera();
  }, []);

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="relative overflow-hidden rounded-[1.75rem] border-2 border-sun/50 bg-gradient-to-br from-sky/10 via-mint/10 to-grape/10 aspect-video">
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 size-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        {!active ? (
          <div className="absolute inset-0 grid place-items-center gap-3 p-6 text-center">
            <div className="grid size-24 place-items-center rounded-full bg-grape/15 text-grape">
              <ScanFace className="size-12" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-xl font-extrabold">Ready to scan</p>
              <p className="mt-1 text-sm font-bold text-muted-foreground">
                Tap "Start camera" and point at your child&apos;s family QR.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div
              className="pointer-events-none absolute inset-[12%] rounded-3xl border-4"
              style={{
                borderImage:
                  "linear-gradient(135deg, #38bdf8, #10b981, #facc15, #f472b6, #a78bfa) 1",
              }}
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-0 rounded-[1.75rem]" aria-hidden="true">
              <motion.div
                className="absolute inset-x-[14%] h-1 rounded-full bg-sun/80 shadow-[0_0_20px_2px_rgba(250,204,21,0.7)]"
                animate={{ top: ["14%", "86%", "14%"] }}
                transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity }}
              />
            </div>
          </>
        )}
        {error ? (
          <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-coral/90 px-4 py-2 text-sm font-extrabold text-coral-foreground shadow-lg">
            {error}
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-3">
        {!active ? (
          <button
            type="button"
            onClick={() => void startCamera()}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-sky px-8 text-base font-extrabold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-sky/90 focus-visible:outline-3 focus-visible:outline-offset-3"
          >
            <Camera className="size-5" aria-hidden="true" />
            Start camera
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void stopCamera()}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-coral px-8 text-base font-extrabold text-coral-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-coral/90 focus-visible:outline-3 focus-visible:outline-offset-3"
          >
            <CameraOff className="size-5" aria-hidden="true" />
            Stop camera
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            detectedRef.current = false;
          }}
          className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full glass px-6 text-base font-extrabold text-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-card focus-visible:outline-3 focus-visible:outline-offset-3"
        >
          <X className="size-5" aria-hidden="true" />
          Reset scanner
        </button>
      </div>
    </div>
  );
}
