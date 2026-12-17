import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Hand, RefreshCw, ShieldCheck, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Panel } from "@/components/app/AppShell";
import { ISL_ALPHABET, type IslAlphabetItem } from "@/lib/sign-language-data";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

const MEDIAPIPE_WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm";
const HAND_LANDMARKER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

type Landmark = { x: number; y: number; z: number };

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function dist2d(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Geometric 21-landmark hand-pose evaluator for supported ISL alphabet signs.
 * Returns a 0..100 confidence score; scores below 65% are treated as uncertain.
 */
function evaluateSignLandmarks(letter: string, lm: Landmark[]): number {
  if (lm.length < 21) return 0;

  const wrist = lm[0]!;
  const palmSize = Math.max(0.05, dist2d(wrist, lm[9]!));

  // Finger extension checks: tip farther from wrist than PIP joint
  const indexUp = dist2d(lm[8]!, wrist) > dist2d(lm[6]!, wrist) * 1.12;
  const middleUp = dist2d(lm[12]!, wrist) > dist2d(lm[10]!, wrist) * 1.12;
  const ringUp = dist2d(lm[16]!, wrist) > dist2d(lm[14]!, wrist) * 1.12;
  const pinkyUp = dist2d(lm[20]!, wrist) > dist2d(lm[18]!, wrist) * 1.12;
  const thumbOut = dist2d(lm[4]!, lm[17]!) > palmSize * 0.95;

  const thumbIndexDist = dist2d(lm[4]!, lm[8]!) / palmSize;
  const indexMiddleSpread = dist2d(lm[8]!, lm[12]!) / palmSize;

  let score = 0;

  switch (letter) {
    case "A": {
      const curled = [!indexUp, !middleUp, !ringUp, !pinkyUp].filter(Boolean).length;
      score = curled * 22 + (!thumbOut ? 12 : 4);
      break;
    }
    case "B": {
      const upCount = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length;
      score = upCount * 21 + (!thumbOut ? 16 : 0);
      break;
    }
    case "C": {
      const semiCurved = thumbIndexDist > 0.35 && thumbIndexDist < 1.2;
      const notClosed = dist2d(lm[12]!, wrist) > palmSize * 0.9;
      score = (semiCurved ? 55 : 20) + (notClosed ? 30 : 10) + (thumbOut ? 10 : 0);
      break;
    }
    case "D": {
      score =
        (indexUp ? 40 : 0) +
        (!middleUp ? 20 : 0) +
        (!ringUp ? 20 : 0) +
        (!pinkyUp ? 20 : 0);
      break;
    }
    case "F": {
      const pinched = thumbIndexDist < 0.42;
      const othersUp = [middleUp, ringUp, pinkyUp].filter(Boolean).length;
      score = (pinched ? 40 : 5) + othersUp * 20;
      break;
    }
    case "I": {
      score =
        (pinkyUp ? 45 : 0) +
        (!indexUp ? 18 : 0) +
        (!middleUp ? 18 : 0) +
        (!ringUp ? 19 : 0);
      break;
    }
    case "L": {
      score =
        (indexUp ? 30 : 0) +
        (thumbOut ? 30 : 0) +
        (!middleUp ? 14 : 0) +
        (!ringUp ? 13 : 0) +
        (!pinkyUp ? 13 : 0);
      break;
    }
    case "O": {
      const closePinch = thumbIndexDist < 0.42;
      const midPinch = dist2d(lm[4]!, lm[12]!) / palmSize < 0.55;
      score = (closePinch ? 55 : 15) + (midPinch ? 30 : 10) + (!pinkyUp ? 10 : 0);
      break;
    }
    case "U": {
      const spreadSmall = indexMiddleSpread < 0.35;
      score =
        (indexUp ? 25 : 0) +
        (middleUp ? 25 : 0) +
        (!ringUp ? 15 : 0) +
        (!pinkyUp ? 15 : 0) +
        (spreadSmall ? 20 : 0);
      break;
    }
    case "V": {
      const spreadWide = indexMiddleSpread >= 0.32;
      score =
        (indexUp ? 25 : 0) +
        (middleUp ? 25 : 0) +
        (!ringUp ? 15 : 0) +
        (!pinkyUp ? 15 : 0) +
        (spreadWide ? 20 : 5);
      break;
    }
    case "W": {
      score =
        (indexUp ? 22 : 0) +
        (middleUp ? 22 : 0) +
        (ringUp ? 22 : 0) +
        (!pinkyUp ? 17 : 0) +
        (!thumbOut ? 17 : 0);
      break;
    }
    case "Y": {
      score =
        (thumbOut ? 30 : 0) +
        (pinkyUp ? 30 : 0) +
        (!indexUp ? 14 : 0) +
        (!middleUp ? 13 : 0) +
        (!ringUp ? 13 : 0);
      break;
    }
    default:
      score = 0;
  }

  return Math.min(100, Math.max(0, Math.round(score)));
}

const CONFIDENCE_THRESHOLD = 65;

export function SignLanguageCamera({
  selected,
  onSelectLetter,
  onVerifiedAttempt,
}: {
  selected: IslAlphabetItem;
  onSelectLetter: (item: IslAlphabetItem) => void;
  onVerifiedAttempt?: (letter: string, confidence: number) => void;
}) {
  const supportedLetters = ISL_ALPHABET.filter((i) => i.cameraSupported);
  const [cameraSupported] = useState(
    () => typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia),
  );
  const [status, setStatus] = useState<"idle" | "loading" | "active" | "off-mode">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>("");
  const [handDetected, setHandDetected] = useState<boolean>(false);
  const [bestMatchRecorded, setBestMatchRecorded] = useState<boolean>(false);
  const [attempts, setAttempts] = useState<number>(0);
  const [verifiedLetters, setVerifiedLetters] = useState<string[]>([]);
  const lastAttemptAtRef = useRef<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const landmarkerRef = useRef<{ close: () => void } | null>(null);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  function stopCamera() {
    if (rafRef.current !== null) {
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
    if (landmarkerRef.current) {
      try {
        landmarkerRef.current.close();
      } catch {
        /* ignore */
      }
      landmarkerRef.current = null;
    }
  }

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    setConfidence(0);
    setFeedback("");
    setBestMatchRecorded(false);
  }, [selected.letter]);

  function drawLandmarks(lm: Landmark[] | undefined) {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    ctx.clearRect(0, 0, w, h);
    if (!lm || lm.length < 21) return;

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    for (const [a, b] of HAND_CONNECTIONS) {
      const p1 = lm[a]!;
      const p2 = lm[b]!;
      ctx.beginPath();
      ctx.moveTo((1 - p1.x) * w, p1.y * h);
      ctx.lineTo((1 - p2.x) * w, p2.y * h);
      ctx.stroke();
    }

    for (const p of lm) {
      ctx.fillStyle = "#a855f7";
      ctx.beginPath();
      ctx.arc((1 - p.x) * w, p.y * h, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  async function startCamera() {
    if (!cameraSupported) {
      setErrorMsg("Camera isn't supported in this browser. You can practise without a camera below.");
      setStatus("off-mode");
      return;
    }

    setErrorMsg(null);
    setStatus("loading");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;

      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      const landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: HAND_LANDMARKER_MODEL_URL },
        runningMode: "VIDEO",
        numHands: 1,
      });
      landmarkerRef.current = landmarker;
      setStatus("active");

      await new Promise((r) => setTimeout(r, 60));
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      const loop = () => {
        const video = videoRef.current;
        if (!video || !streamRef.current) return;
        if (video.readyState >= 2) {
          const result = landmarker.detectForVideo(video, performance.now());
          const lm = result.landmarks?.[0];
          drawLandmarks(lm);

          if (!lm || lm.length < 21) {
            setHandDetected(false);
            setConfidence(0);
            setFeedback("Hold one hand clearly in front of the camera.");
          } else {
            setHandDetected(true);
            const activeItem = selectedRef.current;
            if (!activeItem.cameraSupported) {
              setConfidence(0);
              setFeedback(
                `Letter ${activeItem.letter} uses visual practice — pick a camera-supported letter (${supportedLetters.map((s) => s.letter).join(", ")}) for live landmark matching.`,
              );
            } else {
              const score = evaluateSignLandmarks(activeItem.letter, lm);
              setConfidence(score);
              const now = performance.now();
              if (now - lastAttemptAtRef.current > 1800) {
                lastAttemptAtRef.current = now;
                setAttempts((a) => a + 1);
              }
              if (score >= 82) {
                setFeedback("Correct! Your hand is in the right position! 🌟");
                if (!bestMatchRecorded) {
                  setBestMatchRecorded(true);
                  setVerifiedLetters((prev) =>
                    prev.includes(activeItem.letter) ? prev : [...prev, activeItem.letter],
                  );
                  onVerifiedAttempt?.(activeItem.letter, score);
                }
              } else if (score >= CONFIDENCE_THRESHOLD) {
                setFeedback("Great attempt! Hold steady for a moment. 💛");
              } else {
                setFeedback("Unable to recognize – try again. Adjust your fingers gently!");
              }
            }
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch (err) {
      stopCamera();
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Camera permission was denied. You can still practise every sign without a camera!"
          : "Camera landmark model couldn't load on this device/connection. Switching to Camera-Off practice!";
      setErrorMsg(msg);
      setStatus("off-mode");
      toast.info(msg);
    }
  }

  return (
    <Panel className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold">
            📷 Sign Language Camera Practice (MediaPipe Hand Landmarker)
          </h2>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            Camera-supported A–Z reference signs:{" "}
            <span className="font-extrabold text-primary">
              {supportedLetters.map((s) => s.letter).join(", ")}
            </span>
            . Other letters are available for visual &amp; self-paced practice.
          </p>
        </div>
      </div>

      {/* Quick selector for camera-supported signs */}
      <div className="flex flex-wrap gap-2">
        {supportedLetters.map((item) => (
          <button
            key={item.letter}
            type="button"
            onClick={() => onSelectLetter(item)}
            className={cn(
              "min-h-11 min-w-11 rounded-full px-4 text-sm font-extrabold transition",
              selected.letter === item.letter
                ? "bg-sky text-primary-foreground shadow-sm"
                : "bg-card text-foreground hover:bg-accent",
            )}
          >
            {item.letter}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        {/* Reference sign demonstration */}
        <div className="rounded-[1.5rem] bg-card p-6 text-center shadow-[var(--shadow-soft)]">
          <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
            Sign Demonstration
          </p>
          <p className="mt-3 text-7xl" aria-hidden="true">
            {selected.handEmoji}
          </p>
          <h3 className="mt-3 font-display text-3xl font-extrabold">
            Letter {selected.letter} — {selected.emoji} {selected.word}
          </h3>
          <p className="mt-2 text-base font-semibold text-foreground">{selected.instruction}</p>
          <p className="mt-2 rounded-2xl bg-sky/10 px-4 py-2 text-xs font-bold text-muted-foreground">
            Finger cue: {selected.fingerCues}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <PlayButton tone="glass" onClick={() => speak(`Letter ${selected.letter}. ${selected.instruction}`, "en")}>
              <Volume2 className="size-4" aria-hidden="true" /> Hear Instruction
            </PlayButton>
          </div>
        </div>

        {/* Camera / Consent / Off-Mode panel */}
        <div className="rounded-[1.5rem] bg-sky/10 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
            <span className="rounded-full bg-card px-3 py-1 text-foreground">
              Status:{" "}
              {status === "idle"
                ? "Camera Ready (Off)"
                : status === "loading"
                  ? "Loading MediaPipe…"
                  : status === "active"
                    ? "Live Camera Active"
                    : "Camera-Off Practice"}
            </span>
            <span className="rounded-full bg-mint/30 px-3 py-1 text-foreground">
              Score: {verifiedLetters.length}/{supportedLetters.length} • Attempts: {attempts}
            </span>
          </div>

          {status === "idle" ? (
            <div className="grid gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="size-7 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <h4 className="font-display text-lg font-extrabold">Camera Permission &amp; Privacy</h4>
                  <ul className="mt-2 space-y-1 text-sm font-semibold text-muted-foreground">
                    <li>• Camera stays on your device inside your browser.</li>
                    <li>• No camera footage or images are ever saved.</li>
                    <li>• Only requested when you tap &ldquo;Start Camera&rdquo;.</li>
                  </ul>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {cameraSupported ? (
                  <PlayButton tone="sky" onClick={() => void startCamera()}>
                    <Camera className="size-5" aria-hidden="true" /> Start Camera
                  </PlayButton>
                ) : null}
                <PlayButton tone="mint" onClick={() => setStatus("off-mode")}>
                  <Hand className="size-5" aria-hidden="true" /> Practise Without Camera
                </PlayButton>
              </div>
            </div>
          ) : null}

          {status === "loading" ? (
            <div className="py-8 text-center">
              <p className="font-display text-lg font-extrabold">Loading hand landmark detector… ✨</p>
              <PlayButton
                tone="glass"
                className="mt-4"
                onClick={() => {
                  stopCamera();
                  setStatus("off-mode");
                }}
              >
                Use Camera-Off Mode Instead
              </PlayButton>
            </div>
          ) : null}

          {status === "active" ? (
            <div className="grid gap-4">
              {/* Compact embedded camera window (320x220 on desktop, responsive on mobile) */}
              <div className="mx-auto relative w-full max-w-[320px] h-[220px] overflow-hidden rounded-2xl bg-black shadow-md">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="size-full object-cover -scale-x-100"
                />
                <canvas
                  ref={canvasRef}
                  className="pointer-events-none absolute inset-0 size-full"
                />
              </div>

              <div className="rounded-2xl bg-card p-4">
                <p className="text-xs font-extrabold text-primary mb-1">
                  Practice Question: Show ISL Letter {selected.letter} ({selected.word})
                </p>
                <div className="flex items-center justify-between text-sm font-extrabold">
                  <span>{handDetected ? "Hand detected ✋" : "Waiting for hand…"}</span>
                  <span
                    className={cn(
                      confidence >= CONFIDENCE_THRESHOLD ? "text-mint-foreground" : "text-muted-foreground",
                    )}
                  >
                    Confidence: {confidence}%
                  </span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      confidence >= CONFIDENCE_THRESHOLD ? "bg-mint" : "bg-sky",
                    )}
                    style={{ width: `${confidence}%` }}
                  />
                </div>
                <p className="mt-3 text-sm font-extrabold text-foreground" aria-live="polite">
                  {feedback || "Show your hand sign to see live feedback."}
                </p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">
                  {selected.cameraSupported
                    ? "Verified landmark classifier active for this letter."
                    : "Not yet supported for automated camera recognition — use the visual guide."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <PlayButton
                  tone="glass"
                  onClick={() => {
                    setConfidence(0);
                    setFeedback("Try the sign again whenever you're ready! 🌟");
                    setBestMatchRecorded(false);
                  }}
                >
                  <RefreshCw className="size-4" aria-hidden="true" /> Try Again
                </PlayButton>
                <PlayButton
                  tone="coral"
                  onClick={() => {
                    stopCamera();
                    setStatus("off-mode");
                  }}
                >
                  <CameraOff className="size-4" aria-hidden="true" /> Stop Camera
                </PlayButton>
              </div>
            </div>
          ) : null}

          {status === "off-mode" ? (
            <div className="grid gap-4 text-center">
              <p className="font-display text-lg font-extrabold">Camera-Off Practice Mode 🌟</p>
              {errorMsg ? (
                <p className="text-sm font-bold text-muted-foreground">{errorMsg}</p>
              ) : (
                <p className="text-sm font-semibold text-muted-foreground">
                  Form the sign for <strong>{selected.letter}</strong> using the hand guide on the left, then tap below!
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-3">
                <PlayButton
                  tone="mint"
                  onClick={() => {
                    toast.success(`Well done practising letter ${selected.letter}! 🌟`);
                    onVerifiedAttempt?.(selected.letter, 100);
                  }}
                >
                  I Practised Letter {selected.letter} ✅
                </PlayButton>
                {cameraSupported ? (
                  <PlayButton tone="sky" onClick={() => void startCamera()}>
                    <Camera className="size-4" aria-hidden="true" /> Try Camera Mode
                  </PlayButton>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}

