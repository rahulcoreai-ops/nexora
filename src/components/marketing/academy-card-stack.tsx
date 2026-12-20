"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { AcademyTier } from "@/config/site";

interface AcademyCardStackProps {
  tiers: readonly AcademyTier[];
  activeIndex: number;
  onSelectTier: (index: number) => void;
  onHoverChange?: (hovered: boolean) => void;
  prefersReducedMotion: boolean;
}

type ViewportSizeTier = "desktop" | "tablet" | "mobile";

const subscribeViewport = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

const getViewportTierSnapshot = (): ViewportSizeTier => {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 640) return "mobile";
  if (window.innerWidth < 1024) return "tablet";
  return "desktop";
};

interface CardPose {
  x: number;
  y: number;
  scale: number;
  rotateY: number;
  opacity: number;
  zIndex: number;
}

const DESKTOP_POSES: readonly CardPose[] = [
  { x: -178, y: 38, scale: 1.0, rotateY: -10, opacity: 1.0, zIndex: 50 },
  { x: -58, y: 12, scale: 0.9, rotateY: -11, opacity: 0.92, zIndex: 40 },
  { x: 46, y: -14, scale: 0.81, rotateY: -12, opacity: 0.8, zIndex: 30 },
  { x: 136, y: -38, scale: 0.73, rotateY: -13, opacity: 0.66, zIndex: 20 },
  { x: 212, y: -60, scale: 0.66, rotateY: -14, opacity: 0.52, zIndex: 10 },
];

const TABLET_POSES: readonly CardPose[] = [
  { x: -146, y: 30, scale: 1.0, rotateY: -9, opacity: 1.0, zIndex: 50 },
  { x: -46, y: 8, scale: 0.9, rotateY: -10, opacity: 0.92, zIndex: 40 },
  { x: 40, y: -14, scale: 0.81, rotateY: -11, opacity: 0.8, zIndex: 30 },
  { x: 112, y: -34, scale: 0.73, rotateY: -12, opacity: 0.66, zIndex: 20 },
  { x: 174, y: -52, scale: 0.66, rotateY: -13, opacity: 0.52, zIndex: 10 },
];

const MOBILE_POSES: readonly CardPose[] = [
  { x: -106, y: 24, scale: 1.0, rotateY: -7, opacity: 1.0, zIndex: 50 },
  { x: -28, y: 6, scale: 0.89, rotateY: -8, opacity: 0.9, zIndex: 40 },
  { x: 36, y: -12, scale: 0.8, rotateY: -9, opacity: 0.78, zIndex: 30 },
  { x: 86, y: -28, scale: 0.72, rotateY: -10, opacity: 0.64, zIndex: 20 },
  { x: 124, y: -42, scale: 0.65, rotateY: -11, opacity: 0.5, zIndex: 10 },
];

const CARD_TRANSITION = {
  type: "spring" as const,
  stiffness: 175,
  damping: 25,
  mass: 0.92,
};

/**
 * Sequential 5-tier 3D floating Liquid Glass card depth stack.
 * Uses pure GPU compositor transforms (x, y, scale, rotateY, opacity) with zero
 * secondary canvas or particle systems so the underlying River of Intelligence stays untouched.
 */
export function AcademyCardStack({
  tiers,
  activeIndex,
  onSelectTier,
  onHoverChange,
  prefersReducedMotion,
}: AcademyCardStackProps) {
  const viewportTier = useSyncExternalStore(
    subscribeViewport,
    getViewportTierSnapshot,
    () => "desktop",
  );

  const poses =
    viewportTier === "mobile"
      ? MOBILE_POSES
      : viewportTier === "tablet"
        ? TABLET_POSES
        : DESKTOP_POSES;

  const cardCount = tiers.length;

  return (
    <div
      data-testid="academy-card-stack"
      data-active-tier={tiers[activeIndex]?.id ?? "beginner"}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      className="relative mx-auto flex h-[248px] w-full max-w-[540px] items-center justify-center sm:h-[280px] lg:h-[300px]"
      style={{ perspective: "1100px", transformStyle: "preserve-3d" }}
    >
      {tiers.map((tier, index) => {
        // Compute modular depth slot (0 = foreground, 1..4 receding depth behind it)
        const depthSlot = (index - activeIndex + cardCount) % cardCount;
        const pose = poses[depthSlot] ?? poses[poses.length - 1];
        const isForeground = depthSlot === 0;
        const stageNum = `0${index + 1}`;

        return (
          <motion.button
            key={tier.id}
            type="button"
            data-testid={`academy-depth-card-${tier.id}`}
            data-depth-slot={depthSlot}
            aria-label={`Select stage ${stageNum}: ${tier.level}`}
            aria-pressed={isForeground}
            onClick={() => onSelectTier(index)}
            initial={false}
            animate={{
              x: pose.x,
              y: pose.y,
              scale: pose.scale,
              rotateY: pose.rotateY,
              opacity: pose.opacity,
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : CARD_TRANSITION
            }
            style={{
              zIndex: pose.zIndex,
              transformOrigin: "center center",
              transformStyle: "preserve-3d",
            }}
            className={`nx-academy-depth-card absolute flex h-[138px] w-[106px] cursor-pointer flex-col justify-between rounded-[16px] p-3 text-left transition-[border-color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent sm:h-[168px] sm:w-[130px] sm:rounded-[18px] sm:p-3.5 lg:h-[186px] lg:w-[140px] lg:rounded-[20px] ${
              isForeground
                ? "nx-academy-depth-card-active border-[1.5px] border-nx-accent"
                : "border border-nx-border-strong/75 hover:border-nx-accent/55"
            }`}
          >
            {/* Top Subtle Stage Index Watermark */}
            <div className="flex items-start justify-between">
              <span
                className={`font-mono text-[10px] font-medium ${
                  isForeground ? "text-nx-accent/80" : "text-nx-text-muted/65"
                }`}
              >
                {stageNum}
              </span>
            </div>

            {/* Center Illuminated Emblem Icon */}
            <div className="flex flex-1 items-center justify-center">
              <span
                className={`inline-flex items-center justify-center transition-transform duration-300 ${
                  isForeground
                    ? "scale-110 text-nx-accent drop-shadow-[0_0_16px_var(--nx-accent-glow)]"
                    : "text-nx-text-secondary/90"
                }`}
              >
                <AnimatedIcon
                  name={tier.icon}
                  size={viewportTier === "mobile" ? 30 : 38}
                  animated={false}
                />
              </span>
            </div>

            {/* Bottom Index + Level Title */}
            <div className="space-y-0.5">
              <span
                className={`block font-mono text-[10.5px] font-medium ${
                  isForeground ? "text-nx-accent" : "text-nx-text-secondary"
                }`}
              >
                {stageNum}
              </span>
              <span
                className={`block font-heading text-[14px] font-semibold leading-tight sm:text-[15.5px] ${
                  isForeground ? "text-nx-text-primary" : "text-nx-text-secondary"
                }`}
              >
                {tier.level}
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
