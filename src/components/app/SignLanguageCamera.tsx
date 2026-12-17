import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  FlipHorizontal2,
  Hand,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Volume2,
} from "lucide-react";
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

type CachedLandmarker = {
  detectForVideo: (video: HTMLVideoElement, timestampMs: number) => { landmarks?: Landmark[][] };
  close: () => void;
};

let cachedLandmarker: CachedLandmarker | null = null;
let landmarkerInitPromise: Promise<CachedLandmarker> | null = null;

async function getCachedHandLandmarker(): Promise<CachedLandmarker> {
  if (cachedLandmarker) return cachedLandmarker;
  if (!landmarkerInitPromise) {
    landmarkerInitPromise = (async () => {
      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      const instance = await vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: HAND_LANDMARKER_MODEL_URL },
        runningMode: "VIDEO",
        numHands: 1,
      });
      cachedLandmarker = instance as unknown as CachedLandmarker;
      return cachedLandmarker;
    })().catch((err) => {
      landmarkerInitPromise = null;
      throw err;
    });
  }
  return landmarkerInitPromise;
}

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
 * Returns a genuine 0..100 confidence score; scores below 65% are treated as uncertain.
 */
function evaluateSignLandmarks(letter: string, lm: Landmark[]): number {
  if (lm.length < 21) return 0;

  const wrist = lm[0]!;
  const palmSize = Math.max(0.05, dist2d(wrist, lm[9]!));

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
  const [bestScore, setBestScore] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>("");
  const [handDetected, setHandDetected] = useState<boolean>(false);
  const [bestMatchRecorded, setBestMatchRecorded] = useState<boolean>(false);
  const [attempts, setAttempts] = useState<number>(0);
  const [verifiedLetters, setVerifiedLetters] = useState<string[]>([]);

  // Camera controls & settings
  const [mirrored, setMirrored] = useState<boolean>(true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const landmarkerRef = useRef<{ close: () => void } | null>(null);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const mirroredRef = useRef(mirrored);
  mirroredRef.current = mirrored;
  const showOverlayRef = useRef(showOverlay);
  showOverlayRef.current = showOverlay;
  const lastAttemptAtRef = useRef<number>(0);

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
    landmarkerRef.current = null;
    setHandDetected(false);
  }

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    setConfidence(0);
    setBestScore(0);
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
    if (!showOverlayRef.current || !lm || lm.length < 21) return;

    const mapX = (x: number) => (mirroredRef.current ? (1 - x) * w : x * w);

    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 3;
    for (const [a, b] of HAND_CONNECTIONS) {
      const p1 = lm[a]!;
      const p2 = lm[b]!;
      ctx.beginPath();
      ctx.moveTo(mapX(p1.x), p1.y * h);
      ctx.lineTo(mapX(p2.x), p2.y * h);
      ctx.stroke();
    }

    for (const p of lm) {
      ctx.fillStyle = "#4ade80";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mapX(p.x), p.y * h, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  async function startCamera(overrideFacing?: "user" | "environment", overrideDeviceId?: string) {
    if (!cameraSupported) {
      setErrorMsg("Camera isn't supported in this browser. You can practise without a camera below.");
      setStatus("off-mode");
      return;
    }

    stopCamera();
    setErrorMsg(null);
    setStatus("loading");

    try {
      const targetFacing = overrideFacing ?? facingMode;
      const targetDevice = overrideDeviceId ?? selectedDeviceId;
      const videoConstraint: MediaTrackConstraints = targetDevice
        ? { deviceId: { exact: targetDevice }, width: { ideal: 640 }, height: { ideal: 480 } }
        : { facingMode: targetFacing, width: { ideal: 640 }, height: { ideal: 480 } };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraint,
        audio: false,
      });
      streamRef.current = stream;

      if (navigator.mediaDevices.enumerateDevices) {
        const list = await navigator.mediaDevices.enumerateDevices();
        setDevices(list.filter((d) => d.kind === "videoinput"));
      }

      const landmarker = await getCachedHandLandmarker();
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
            setFeedback("Hand not detected. Hold one hand clearly inside the frame.");
          } else {
            setHandDetected(true);
            const activeItem = selectedRef.current;
            if (!activeItem.cameraSupported) {
              setConfidence(0);
              setFeedback(
                `Letter ${activeItem.letter} is not yet supported for automated landmark scoring. Pick a highlighted letter above!`,
              );
            } else {
              const score = evaluateSignLandmarks(activeItem.letter, lm);
              setConfidence(score);
              setBestScore((prev) => Math.max(prev, score));
              const now = performance.now();
              if (now - lastAttemptAtRef.current > 1800) {
                lastAttemptAtRef.current = now;
                setAttempts((a) => a + 1);
              }
              if (score >= 82) {
                setFeedback(`Good job! You showed the ${activeItem.letter} sign correctly.`);
                if (!bestMatchRecorded) {
                  setBestMatchRecorded(true);
                  setVerifiedLetters((prev) =>
                    prev.includes(activeItem.letter) ? prev : [...prev, activeItem.letter],
                  );
                  onVerifiedAttempt?.(activeItem.letter, score);
                }
              } else if (score >= CONFIDENCE_THRESHOLD) {
                setFeedback("Great attempt! Hold steady and adjust your fingers slightly.");
              } else {
                setFeedback("Unable to recognize – try matching the hand guide on the left.");
              }
            }
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch (err) {
      stopCamera();
      let msg = "Camera landmark model couldn't load on this device/connection. Switched to Camera-Off practice.";
      if (err instanceof Error) {
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          msg = "Camera permission was denied. You can still practise every sign without a camera.";
        } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
          msg = "No webcam was found on this device. Use Camera-Off practice below.";
        }
      }
      setErrorMsg(msg);
      setStatus("off-mode");
      toast.info(msg);
    }
  }

  function handleFlipCamera() {
    if (devices.length > 1) {
      const nextFacing = facingMode === "user" ? "environment" : "user";
      setFacingMode(nextFacing);
      setSelectedDeviceId("");
      if (status === "active") {
        void startCamera(nextFacing, "");
      }
    } else {
      setMirrored((m) => !m);
      toast.success(mirrored ? "Camera un-mirrored" : "Camera mirrored");
    }
  }

  function handleNextLetter() {
    const idx = supportedLetters.findIndex((s) => s.letter === selected.letter);
    const nextItem = supportedLetters[(idx + 1) % supportedLetters.length] ?? supportedLetters[0]!;
    onSelectLetter(nextItem);
  }

  const nextIdx = supportedLetters.findIndex((s) => s.letter === selected.letter);
  const nextLetterItem = supportedLetters[(nextIdx + 1) % supportedLetters.length] ?? supportedLetters[0]!;
  const isCorrect = selected.cameraSupported && handDetected && confidence >= 82;

  return (
    <Panel className="grid gap-5">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sky/20 text-primary">
          <Camera className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold">
            Sign Language Camera Practice (MediaPipe Hand Landmarker)
          </h2>
          <p className="text-sm font-semibold text-muted-foreground">
            Practice alphabet signs with your camera. AI checks your hand landmarks locally in your browser.
          </p>
        </div>
      </div>

      {/* Supported A-Z Pill Bar */}
      <div className="flex flex-wrap gap-2">
        {supportedLetters.map((item) => (
          <button
            key={item.letter}
            type="button"
            onClick={() => onSelectLetter(item)}
            className={cn(
              "min-h-10 min-w-10 rounded-full px-3.5 text-sm font-extrabold transition",
              selected.letter === item.letter
                ? "bg-sky text-primary-foreground shadow-sm"
                : "bg-card text-foreground hover:bg-accent",
            )}
          >
            {item.letter}
          </button>
        ))}
      </div>

      {/* 3-Column Layout: Left (Demonstration) | Center (Camera) | Right (Feedback & Progress) */}
      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        {/* 1. LEFT PANEL: Sign Demonstration */}
        <div className="lg:col-span-4 flex flex-col justify-between rounded-[1.5rem] bg-card p-5 text-center shadow-[var(--shadow-soft)]">
          <div>
            <span className="inline-block rounded-full bg-grape/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-grape">
              Sign Demonstration
            </span>
            <div className="mx-auto mt-4 grid size-28 place-items-center rounded-full bg-sky/15 text-6xl">
              <span aria-hidden="true">{selected.handEmoji}</span>
            </div>
            <h3 className="mt-4 font-display text-2xl font-extrabold">
              Letter {selected.letter} – {selected.word} {selected.emoji}
            </h3>
            <p className="mt-2 text-sm font-semibold text-foreground">{selected.instruction}</p>
            <p className="mt-3 rounded-2xl bg-sky/10 px-3 py-2 text-xs font-bold text-muted-foreground">
              Finger cue: {selected.fingerCues}
            </p>
          </div>
          <div className="mt-4">
            <PlayButton
              tone="glass"
              className="w-full"
              onClick={() => speak(`Letter ${selected.letter}, ${selected.word}. ${selected.instruction}`, "en")}
            >
              <Volume2 className="size-4" aria-hidden="true" /> Hear Instruction
            </PlayButton>
          </div>
        </div>

        {/* 2. CENTER PANEL: Embedded Live Camera Preview & Controls */}
        <div className="lg:col-span-4 flex flex-col justify-between rounded-[1.5rem] bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 font-display text-base font-extrabold">
              <Camera className="size-4 text-grape" aria-hidden="true" /> Camera Practice
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold",
                status === "active"
                  ? "bg-mint/25 text-mint-foreground"
                  : status === "loading"
                    ? "bg-sun/30 text-foreground"
                    : "bg-muted text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  status === "active"
                    ? "bg-emerald-500 animate-pulse"
                    : status === "loading"
                      ? "bg-amber-500"
                      : "bg-slate-400",
                )}
              />
              {status === "active"
                ? "Live • Detecting..."
                : status === "loading"
                  ? "Loading AI..."
                  : status === "off-mode"
                    ? "Camera-Off"
                    : "Ready"}
            </span>
          </div>

          {status === "idle" ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-sky/10 p-5 text-center">
              <ShieldCheck className="size-9 text-primary mb-2" aria-hidden="true" />
              <p className="font-display text-base font-extrabold">Local Browser Camera</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                MediaPipe detects hand landmarks locally on your device. No video is recorded or stored.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {cameraSupported ? (
                  <PlayButton tone="sky" onClick={() => void startCamera()}>
                    <Camera className="size-4" aria-hidden="true" /> Start Camera
                  </PlayButton>
                ) : null}
                <PlayButton tone="mint" onClick={() => setStatus("off-mode")}>
                  <Hand className="size-4" aria-hidden="true" /> Practice Without Camera
                </PlayButton>
              </div>
            </div>
          ) : null}

          {status === "loading" ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-sky/10 p-6 text-center">
              <p className="font-display text-base font-extrabold">Initializing MediaPipe Hand Landmarker… ✨</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                Loading landmark model in your browser…
              </p>
              <PlayButton
                tone="glass"
                className="mt-4"
                onClick={() => {
                  stopCamera();
                  setStatus("off-mode");
                }}
              >
                Practice Without Camera
              </PlayButton>
            </div>
          ) : null}

          {status === "active" ? (
            <div className="grid gap-3">
              {/* Compact Embedded Video + Canvas Overlay */}
              <div className="relative mx-auto w-full max-w-[340px] h-[220px] overflow-hidden rounded-2xl bg-slate-950 shadow-inner">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={cn("size-full object-cover", mirrored && "-scale-x-100")}
                />
                <canvas
                  ref={canvasRef}
                  className="pointer-events-none absolute inset-0 size-full"
                />
                {/* Corner alignment brackets */}
                <span className="pointer-events-none absolute left-3 top-3 size-4 border-l-2 border-t-2 border-white/80 rounded-tl" />
                <span className="pointer-events-none absolute right-3 top-3 size-4 border-r-2 border-t-2 border-white/80 rounded-tr" />
                <span className="pointer-events-none absolute bottom-3 left-3 size-4 border-b-2 border-l-2 border-white/80 rounded-bl" />
                <span className="pointer-events-none absolute bottom-3 right-3 size-4 border-b-2 border-r-2 border-white/80 rounded-br" />

                {/* Floating Accuracy Badge (only when hand is detected & supported) */}
                {handDetected && selected.cameraSupported ? (
                  <div className="absolute bottom-3 right-3 rounded-xl bg-slate-900/85 px-3 py-1.5 text-white shadow backdrop-blur">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-300">Accuracy</p>
                    <p className="flex items-center gap-1.5 font-display text-lg font-extrabold">
                      {confidence}%
                      {isCorrect ? <CheckCircle2 className="size-4 text-emerald-400" aria-hidden="true" /> : null}
                    </p>
                  </div>
                ) : null}
              </div>

              {/* Camera Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <PlayButton
                  tone="coral"
                  onClick={() => {
                    stopCamera();
                    setStatus("off-mode");
                  }}
                >
                  <CameraOff className="size-4" aria-hidden="true" /> Stop Camera
                </PlayButton>
                <PlayButton tone="glass" onClick={handleFlipCamera}>
                  <FlipHorizontal2 className="size-4" aria-hidden="true" /> Flip
                </PlayButton>
                <PlayButton tone="glass" onClick={() => setShowSettings((s) => !s)}>
                  <Settings className="size-4" aria-hidden="true" /> Settings
                </PlayButton>
              </div>

              {showSettings ? (
                <div className="rounded-2xl bg-sky/10 p-3 text-xs font-bold space-y-2">
                  <label className="flex items-center justify-between gap-2">
                    <span>Mirror Preview</span>
                    <input type="checkbox" checked={mirrored} onChange={(e) => setMirrored(e.target.checked)} />
                  </label>
                  <label className="flex items-center justify-between gap-2">
                    <span>Show Hand Landmarks</span>
                    <input type="checkbox" checked={showOverlay} onChange={(e) => setShowOverlay(e.target.checked)} />
                  </label>
                  {devices.length > 1 ? (
                    <label className="block">
                      <span className="block mb-1">Camera Device</span>
                      <select
                        value={selectedDeviceId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setSelectedDeviceId(id);
                          void startCamera(facingMode, id);
                        }}
                        className="w-full rounded-xl bg-card px-2 py-1.5 font-semibold"
                      >
                        <option value="">Default Camera</option>
                        {devices.map((d, idx) => (
                          <option key={d.deviceId} value={d.deviceId}>
                            {d.label || `Camera ${idx + 1}`}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {status === "off-mode" ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-sky/10 p-5 text-center">
              <p className="font-display text-base font-extrabold">Camera-Off Practice Mode 🌟</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                {errorMsg || `Form the sign for "${selected.letter}" using the left guide, then mark it practised.`}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <PlayButton
                  tone="mint"
                  onClick={() => {
                    setAttempts((a) => a + 1);
                    setVerifiedLetters((prev) => (prev.includes(selected.letter) ? prev : [...prev, selected.letter]));
                    setFeedback(`Marked Letter ${selected.letter} as practised without camera.`);
                    toast.success(`Well done practising letter ${selected.letter}! 🌟`);
                    onVerifiedAttempt?.(selected.letter, 100);
                  }}
                >
                  I Practised {selected.letter} ✅
                </PlayButton>
                {cameraSupported ? (
                  <PlayButton tone="sky" onClick={() => void startCamera()}>
                    <Camera className="size-4" aria-hidden="true" /> Start Camera
                  </PlayButton>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        {/* 3. RIGHT PANEL: Detection Feedback, Progress & Next Controls */}
        <div className="lg:col-span-4 flex flex-col justify-between rounded-[1.5rem] bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="space-y-4">
            {/* Feedback Banner */}
            <div
              aria-live="polite"
              className={cn(
                "flex items-start gap-3 rounded-2xl p-4",
                isCorrect
                  ? "bg-emerald-500/15 text-emerald-900 dark:text-emerald-100"
                  : handDetected && confidence >= CONFIDENCE_THRESHOLD
                    ? "bg-sun/25 text-foreground"
                    : "bg-sky/15 text-foreground",
              )}
            >
              <CheckCircle2
                className={cn("size-6 shrink-0 mt-0.5", isCorrect ? "text-emerald-600" : "text-primary")}
                aria-hidden="true"
              />
              <div>
                <p className="font-display text-base font-extrabold">
                  {!selected.cameraSupported
                    ? "Not Yet Supported"
                    : isCorrect
                      ? "Correct! 🎉"
                      : handDetected
                        ? confidence >= CONFIDENCE_THRESHOLD
                          ? "Almost There! 💛"
                          : "Keep Adjusting 🌱"
                        : status === "active"
                          ? "Hand Not Detected"
                          : "Ready to Practise"}
                </p>
                <p className="mt-0.5 text-xs font-semibold">
                  {feedback || "Tap Start Camera or Practice Without Camera to begin."}
                </p>
              </div>
            </div>

            {/* Practice Progress */}
            <div>
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span>Practice Progress</span>
                <span>
                  {verifiedLetters.length} / {supportedLetters.length}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.round((verifiedLetters.length / supportedLetters.length) * 100)}%` }}
                />
              </div>
            </div>

            {/* Score / Attempts / Best Tiles */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-sky/10 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">⭐ Score</p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-emerald-600">
                  {handDetected && selected.cameraSupported ? `${confidence}%` : "--"}
                </p>
              </div>
              <div className="rounded-2xl bg-sky/10 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">🎯 Attempts</p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-foreground">{attempts}</p>
              </div>
              <div className="rounded-2xl bg-sky/10 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">📊 Best</p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-emerald-600">
                  {bestScore > 0 ? `${bestScore}%` : "--"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-2">
            <PlayButton tone="sky" className="w-full" onClick={handleNextLetter}>
              <Send className="size-4" aria-hidden="true" /> Next Letter ({nextLetterItem.letter})
            </PlayButton>
            <PlayButton
              tone="glass"
              className="w-full"
              onClick={() => {
                setConfidence(0);
                setBestMatchRecorded(false);
                setFeedback("Try the sign again whenever you're ready! 🌟");
              }}
            >
              <RefreshCw className="size-4" aria-hidden="true" /> Try Again
            </PlayButton>
          </div>
        </div>
      </div>
    </Panel>
  );
}
