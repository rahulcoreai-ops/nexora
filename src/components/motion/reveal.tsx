"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface MotionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  yOffset?: number;
  scaleFrom?: number;
  duration?: number;
}

type RevealPhase = "visible" | "pending" | "revealed";

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export function MotionReveal({
  children,
  className = "",
  delay = 0,
  immediate = false,
  yOffset = 16,
  scaleFrom = 0.985,
  duration = 0.52,
}: MotionRevealProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement>(null);
  // Default state is visible on SSR / pre-hydration / JS-disabled so content is never trapped invisible.
  const [phase, setPhase] = useState<RevealPhase>("visible");

  useEffect(() => {
    if (prefersReducedMotion || immediate) {
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }

    const rect = el.getBoundingClientRect();
    const activationLine = (window.innerHeight || 900) + 120;
    // Already inside or within 120px of entering the viewport: keep immediately visible.
    if (rect.top <= activationLine) {
      return;
    }

    const prepareTimer = window.setTimeout(() => {
      const currentRect = el.getBoundingClientRect();
      const currentActivationLine = (window.innerHeight || 900) + 120;
      if (currentRect.top <= currentActivationLine) {
        setPhase("revealed");
        return;
      }
      setPhase("pending");
    }, 0);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          window.clearTimeout(prepareTimer);
          setPhase("revealed");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 120px 0px", threshold: 0.01 },
    );
    io.observe(el);

    return () => {
      window.clearTimeout(prepareTimer);
      io.disconnect();
    };
  }, [immediate, prefersReducedMotion]);

  if (prefersReducedMotion || immediate) {
    return (
      <div data-reveal-state="visible" className={className}>
        {children}
      </div>
    );
  }

  const isHiddenPending = phase === "pending";

  return (
    <motion.div
      ref={ref}
      data-reveal-state={phase}
      initial={false}
      animate={
        isHiddenPending
          ? { opacity: 0, y: yOffset, scale: scaleFrom }
          : { opacity: 1, y: 0, scale: 1 }
      }
      transition={
        isHiddenPending
          ? { duration: 0 }
          : { duration, ease: REVEAL_EASE, delay }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
