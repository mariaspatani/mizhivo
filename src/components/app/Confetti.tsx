import { motion } from "framer-motion";
import { useMemo } from "react";

const COLORS = ["var(--sky)", "var(--mint)", "var(--sun)", "var(--coral)", "var(--grape)"];

export function Confetti({ show }: { show: boolean }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.4,
        rotate: Math.random() * 360,
        color: COLORS[i % COLORS.length]!,
      })),
    [],
  );
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-0 size-3 rounded-sm"
          style={{ left: `${p.left}%`, background: p.color }}
          initial={{ y: -40, opacity: 1, rotate: 0 }}
          animate={{ y: "110vh", opacity: 0.9, rotate: p.rotate + 540 }}
          transition={{ duration: 2.4, delay: p.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}