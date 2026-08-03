import { cva, type VariantProps } from "class-variance-authority";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export const playButtonVariants = cva(
  "inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-8 text-base font-extrabold tracking-wide shadow-[var(--shadow-soft)] transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 sm:text-lg",
  {
    variants: {
      tone: {
        sky: "bg-sky text-primary-foreground hover:bg-sky/90",
        mint: "bg-mint text-mint-foreground hover:bg-mint/85",
        sun: "bg-sun text-sun-foreground hover:bg-sun/85",
        coral: "bg-coral text-coral-foreground hover:bg-coral/85",
        grape: "bg-grape text-primary-foreground hover:bg-grape/90",
        glass: "glass text-foreground hover:bg-card",
      },
      size: {
        md: "",
        lg: "min-h-16 px-10 text-lg sm:text-xl",
      },
    },
    defaultVariants: { tone: "sky", size: "md" },
  },
);

type PlayButtonProps = HTMLMotionProps<"button"> & VariantProps<typeof playButtonVariants>;

export function PlayButton({ className, tone, size, ...props }: PlayButtonProps) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -4, scale: 1.04 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 380, damping: 14 }}
      className={cn(playButtonVariants({ tone, size }), className)}
      {...props}
    />
  );
}