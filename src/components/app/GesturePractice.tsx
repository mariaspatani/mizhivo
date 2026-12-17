import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Hand, ShieldCheck, Sparkles, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Panel } from "@/components/app/AppShell";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

type Mode = "gesture" | "pose";

type GesturePrompt = {
  id: string;
  gestureName: string;
  label: string;
  emoji: string;
  instruction: string;
};

type PosePrompt = {
  id: "both_hands_up" | "left_hand_up" | "right_hand_up";
  label: string;
  emoji: string;
  instruction: string;
};

const GESTURE_PROMPTS: GesturePrompt[] = [
  {
    id: "open",
    gestureName: "Open_Palm",
    label: "Open Hand Wave",
    emoji: "✋",
    instruction: "Show an open hand with all 5 fingers stretched!",
  },
  {
    id: "thumb",
    gestureName: "Thumb_Up",
    label: "Thumbs Up",
    emoji: "👍",
    instruction: "Give Lumi a big cheerful thumbs up!",
  },
  {
    id: "victory",
    gestureName: "Victory",
    label: "Two Fingers (Peace)",
    emoji: "✌️",
    instruction: "Hold up 2 fingers like a friendly V sign!",
  },
];

const POSE_PROMPTS: PosePrompt[] = [
  {
    id: "both_hands_up",
    label: "Reach for the Stars!",
    emoji: "🙌",
    instruction: "Lift both hands up high like touching the sky!",
  },
  {
    id: "left_hand_up",
    label: "Left Hand High",
    emoji: "🙋",
    instruction: "Raise one hand up high to say hello!",
  },
  {
    id: "right_hand_up",
    label: "Stretch & Wave",
    emoji: "🌟",
    instruction: "Lift your other hand up high and smile!",
  },
];

const MEDIAPIPE_WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm";
const GESTURE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";
const POSE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

export function GesturePractice({
  onComplete,
  onExit,
}: {
  onComplete: (result: { score: number; total: number; durationSeconds: number; title: string }) => void;
  onExit: () => void;
}) {
  const [mode, setMode] = useState<Mode>("gesture");
  const [cameraSupported] = useState(
    () => typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia),
  );
  const [cameraState, setCameraState] = useState<"idle" | "consent" | "loading" | "active" | "off-mode">("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [detectedText, setDetectedText] = useState<string>("");
  const [startedAt] = useState(() => Date.now());

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const recognizerRef = useRef<{ close: () => void } | null>(null);
  const matchedStepRef = useRef<number>(-1);

  const prompts = mode === "gesture" ? GESTURE_PROMPTS : POSE_PROMPTS;
  const current = prompts[stepIndex]!;

  function stopMedia() {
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
    if (recognizerRef.current) {
      try {
        recognizerRef.current.close();
      } catch {
        /* ignore */
      }
      recognizerRef.current = null;
    }
  }

  useEffect(() => {
    return () => stopMedia();
  }, []);

  function completePrompt(byCamera: boolean) {
    if (matchedStepRef.current === stepIndex) return;
    matchedStepRef.current = stepIndex;
    const nextScore = score + 1;
    setScore(nextScore);
    toast.success(
      byCamera
        ? `🎉 Lumi saw your ${current.label}! Awesome!`
        : `🎉 Great ${current.label}! Awesome!`,
    );
    window.setTimeout(() => {
      if (stepIndex + 1 < prompts.length) {
        setStepIndex(stepIndex + 1);
        setDetectedText("");
      } else {
        stopMedia();
        onComplete({
          score: nextScore,
          total: prompts.length,
          durationSeconds: Math.max(5, Math.round((Date.now() - startedAt) / 1000)),
          title: mode === "gesture" ? "Hand Gesture Fun" : "Movement & Pose Break",
        });
      }
    }, 900);
  }

  async function startCameraMode() {
    if (!cameraSupported) {
      setCameraError("Camera access isn't supported in this browser. You can use Button Mode below!");
      setCameraState("off-mode");
      return;
    }

    setCameraError(null);
    setCameraState("loading");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;

      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

      if (mode === "gesture") {
        const gestureRecognizer = await vision.GestureRecognizer.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: GESTURE_MODEL_URL },
          runningMode: "VIDEO",
          numHands: 1,
        });
        recognizerRef.current = gestureRecognizer;
        setCameraState("active");

        await waitForVideoAttach(stream);
        const loop = () => {
          const video = videoRef.current;
          if (!video || !streamRef.current) return;
          if (video.readyState >= 2) {
            const res = gestureRecognizer.recognizeForVideo(video, performance.now());
            const top = res.gestures?.[0]?.[0];
            if (top) {
              setDetectedText(`Detected: ${top.categoryName.replace(/_/g, " ")}`);
              const target = GESTURE_PROMPTS[stepIndex];
              if (target && top.categoryName === target.gestureName && top.score >= 0.55) {
                completePrompt(true);
              }
            }
          }
          rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
      } else {
        const poseLandmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: POSE_MODEL_URL },
          runningMode: "VIDEO",
          numPoses: 1,
        });
        recognizerRef.current = poseLandmarker;
        setCameraState("active");

        await waitForVideoAttach(stream);
        const loop = () => {
          const video = videoRef.current;
          if (!video || !streamRef.current) return;
          if (video.readyState >= 2) {
            const res = poseLandmarker.detectForVideo(video, performance.now());
            const lm = res.landmarks?.[0];
            if (lm && lm.length >= 17) {
              // Landmarks: 11 left shoulder, 12 right shoulder, 15 left wrist, 16 right wrist
              const leftUp = lm[15]!.y < lm[11]!.y - 0.05;
              const rightUp = lm[16]!.y < lm[12]!.y - 0.05;
              setDetectedText(
                leftUp && rightUp
                  ? "Detected: Both hands raised 🙌"
                  : leftUp || rightUp
                    ? "Detected: Hand raised 🙋"
                    : "Move your hands above your shoulders!",
              );
              const target = POSE_PROMPTS[stepIndex];
              if (
                target &&
                ((target.id === "both_hands_up" && leftUp && rightUp) ||
                  (target.id !== "both_hands_up" && (leftUp || rightUp)))
              ) {
                completePrompt(true);
              }
            }
          }
          rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
      }
    } catch (err) {
      stopMedia();
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Camera permission wasn't granted. No worries — let's play in Camera-Off Button Mode!"
          : "Camera recognition couldn't start on this device/connection. Switching to Camera-Off Button Mode!";
      setCameraError(msg);
      setCameraState("off-mode");
      toast.info(msg);
    }
  }

  async function waitForVideoAttach(stream: MediaStream) {
    await new Promise((r) => setTimeout(r, 60));
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play().catch(() => {});
    }
  }

  function switchMode(next: Mode) {
    stopMedia();
    setMode(next);
    setStepIndex(0);
    setScore(0);
    matchedStepRef.current = -1;
    setDetectedText("");
    setCameraState("idle");
    setCameraError(null);
  }

  return (
    <div className="grid gap-6">
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold">
              {mode === "gesture" ? "✋ Hand Gesture Game (Optional Camera)" : "🤸 Movement & Pose Break (Optional Camera)"}
            </h2>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">
              Choose Camera Mode or play anytime with buttons — camera is never required.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => switchMode("gesture")}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-extrabold",
                mode === "gesture" ? "bg-sky text-primary-foreground" : "bg-card text-foreground hover:bg-accent",
              )}
            >
              ✋ Hand Gestures
            </button>
            <button
              type="button"
              onClick={() => switchMode("pose")}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-extrabold",
                mode === "pose" ? "bg-mint text-mint-foreground" : "bg-card text-foreground hover:bg-accent",
              )}
            >
              🤸 Movement Pose
            </button>
          </div>
        </div>

        {/* Privacy & Consent screen before activating camera */}
        {cameraState === "idle" || cameraState === "consent" ? (
          <div className="mt-6 rounded-[1.5rem] bg-sky/10 p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="size-7 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-extrabold">Your privacy comes first</h3>
                <ul className="mt-2 space-y-1 text-sm font-semibold text-muted-foreground">
                  <li>• Camera stays 100% on your device inside your browser.</li>
                  <li>• No photos, video, or recordings are ever saved or sent anywhere.</li>
                  <li>• You can turn the camera off or play without a camera anytime.</li>
                </ul>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {cameraSupported ? (
                <PlayButton tone="sky" onClick={() => void startCameraMode()}>
                  <Camera className="size-5" aria-hidden="true" />
                  Allow Camera & Start
                </PlayButton>
              ) : null}
              <PlayButton tone="mint" onClick={() => setCameraState("off-mode")}>
                <Hand className="size-5" aria-hidden="true" />
                Play Without Camera (Button Mode)
              </PlayButton>
              <PlayButton
                tone="glass"
                onClick={() => {
                  stopMedia();
                  onExit();
                }}
              >
                Back to Practice Zone
              </PlayButton>
            </div>
          </div>
        ) : null}

        {cameraState === "loading" ? (
          <div className="mt-6 rounded-[1.5rem] bg-card p-8 text-center">
            <p className="font-display text-xl font-extrabold">Getting camera recognition ready… ✨</p>
            <p className="mt-2 text-sm font-semibold text-muted-foreground">
              You can also switch to button mode anytime.
            </p>
            <PlayButton
              tone="glass"
              className="mt-4"
              onClick={() => {
                stopMedia();
                setCameraState("off-mode");
              }}
            >
              Switch to Button Mode
            </PlayButton>
          </div>
        ) : null}

        {(cameraState === "active" || cameraState === "off-mode") && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2 items-center">
            <div className="rounded-[1.5rem] bg-card p-6 text-center">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                Step {stepIndex + 1} of {prompts.length}
              </p>
              <p className="mt-4 text-7xl" aria-hidden="true">
                {current.emoji}
              </p>
              <h3 className="mt-3 font-display text-2xl font-extrabold">{current.label}</h3>
              <p className="mt-2 text-base font-semibold text-muted-foreground">{current.instruction}</p>

              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <PlayButton tone="glass" onClick={() => speak(current.instruction, "en")}>
                  <Volume2 className="size-4" aria-hidden="true" /> Hear instruction
                </PlayButton>
                <PlayButton tone="mint" onClick={() => completePrompt(false)}>
                  <Sparkles className="size-4" aria-hidden="true" /> I did it! ✅
                </PlayButton>
              </div>
            </div>

            {cameraState === "active" ? (
              <div className="grid gap-3">
                <div className="overflow-hidden rounded-[1.5rem] bg-black/80 aspect-video relative">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="size-full object-cover -scale-x-100"
                  />
                </div>
                {detectedText ? (
                  <p className="rounded-full bg-mint/20 px-4 py-2 text-center text-sm font-extrabold text-foreground">
                    {detectedText}
                  </p>
                ) : null}
                <PlayButton
                  tone="coral"
                  onClick={() => {
                    stopMedia();
                    setCameraState("off-mode");
                  }}
                >
                  <CameraOff className="size-4" aria-hidden="true" /> Turn Camera Off
                </PlayButton>
              </div>
            ) : (
              <div className="rounded-[1.5rem] bg-sun/15 p-6 text-center">
                <p className="font-display text-xl font-extrabold">Camera-Off Mode 🌟</p>
                {cameraError ? (
                  <p className="mt-2 text-sm font-bold text-muted-foreground">{cameraError}</p>
                ) : (
                  <p className="mt-2 text-sm font-bold text-muted-foreground">
                    Follow the movement prompt on the left, then tap &ldquo;I did it! ✅&rdquo; to earn stars!
                  </p>
                )}
                {cameraSupported ? (
                  <PlayButton tone="sky" className="mt-4" onClick={() => void startCameraMode()}>
                    <Camera className="size-4" aria-hidden="true" /> Try Camera Mode
                  </PlayButton>
                ) : null}
              </div>
            )}
          </div>
        )}

        {(cameraState === "active" || cameraState === "off-mode") && (
          <div className="mt-6">
            <PlayButton
              tone="glass"
              onClick={() => {
                stopMedia();
                onExit();
              }}
            >
              Stop for now
            </PlayButton>
          </div>
        )}
      </Panel>
    </div>
  );
}

