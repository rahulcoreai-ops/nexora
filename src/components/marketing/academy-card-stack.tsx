"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";

const MotionLink = motion.create(Link);

export interface AcademyDeckCard {
  id: string;
  label: string;
  icon: AnimatedIconName;
  description?: string;
  href?: string;
}

interface AcademyCardStackProps {
  cards: readonly AcademyDeckCard[];
  activeIndex: number;
  onSelectCard: (index: number) => void;
  onHoverChange?: (hovered: boolean) => void;
  prefersReducedMotion: boolean;
  variant?: "default" | "compact";
  onNavigate?: () => void;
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
  { x: -188, y: 40, scale: 1.0, rotateY: -9, opacity: 1.0, zIndex: 60 },
  { x: -74, y: 16, scale: 0.91, rotateY: -10, opacity: 0.93, zIndex: 50 },
  { x: 26, y: -6, scale: 0.83, rotateY: -11, opacity: 0.84, zIndex: 40 },
  { x: 112, y: -26, scale: 0.75, rotateY: -12, opacity: 0.72, zIndex: 30 },
  { x: 182, y: -44, scale: 0.68, rotateY: -13, opacity: 0.6, zIndex: 20 },
  { x: 238, y: -60, scale: 0.61, rotateY: -14, opacity: 0.48, zIndex: 10 },
];

const TABLET_POSES: readonly CardPose[] = [
  { x: -154, y: 32, scale: 1.0, rotateY: -8, opacity: 1.0, zIndex: 60 },
  { x: -60, y: 12, scale: 0.91, rotateY: -9, opacity: 0.93, zIndex: 50 },
  { x: 22, y: -6, scale: 0.82, rotateY: -10, opacity: 0.83, zIndex: 40 },
  { x: 94, y: -24, scale: 0.74, rotateY: -11, opacity: 0.71, zIndex: 30 },
  { x: 152, y: -40, scale: 0.67, rotateY: -12, opacity: 0.59, zIndex: 20 },
  { x: 198, y: -54, scale: 0.6, rotateY: -13, opacity: 0.47, zIndex: 10 },
];

const MOBILE_POSES: readonly CardPose[] = [
  { x: -104, y: 26, scale: 1.0, rotateY: -6, opacity: 1.0, zIndex: 60 },
  { x: -36, y: 10, scale: 0.9, rotateY: -7, opacity: 0.92, zIndex: 50 },
  { x: 22, y: -6, scale: 0.81, rotateY: -8, opacity: 0.81, zIndex: 40 },
  { x: 70, y: -20, scale: 0.73, rotateY: -9, opacity: 0.69, zIndex: 30 },
  { x: 106, y: -32, scale: 0.66, rotateY: -10, opacity: 0.57, zIndex: 20 },
  { x: 130, y: -44, scale: 0.59, rotateY: -11, opacity: 0.46, zIndex: 10 },
];

const COMPACT_POSES: readonly CardPose[] = [
  { x: -92, y: 12, scale: 1.0, rotateY: -8, opacity: 1.0, zIndex: 60 },
  { x: -48, y: 6, scale: 0.91, rotateY: -9, opacity: 0.92, zIndex: 50 },
  { x: -8, y: 0, scale: 0.83, rotateY: -10, opacity: 0.82, zIndex: 40 },
  { x: 28, y: -5, scale: 0.75, rotateY: -11, opacity: 0.7, zIndex: 30 },
  { x: 60, y: -10, scale: 0.68, rotateY: -12, opacity: 0.58, zIndex: 20 },
  { x: 88, y: -14, scale: 0.61, rotateY: -13, opacity: 0.46, zIndex: 10 },
];

const CARD_TRANSITION = {
  type: "spring" as const,
  stiffness: 115,
  damping: 21,
  mass: 0.95,
};

/**
 * Sequential 6-card 3D floating Liquid Glass card depth stack (5 Academy tiers + Prompt Library).
 * Uses pure GPU compositor transforms (x, y, scale, rotateY, opacity) with zero
 * secondary canvas or particle systems.
 */
export function AcademyCardStack({
  cards,
  activeIndex,
  onSelectCard,
  onHoverChange,
  prefersReducedMotion,
  variant = "default",
  onNavigate,
}: AcademyCardStackProps) {
  const viewportTier = useSyncExternalStore(
    subscribeViewport,
    getViewportTierSnapshot,
    () => "desktop",
  );

  const isCompact = variant === "compact";
  const poses = isCompact
    ? COMPACT_POSES
    : viewportTier === "mobile"
      ? MOBILE_POSES
      : viewportTier === "tablet"
        ? TABLET_POSES
        : DESKTOP_POSES;

  const cardCount = cards.length;

  return (
    <div
      data-testid={isCompact ? "academy-mega-menu-card-stack" : "academy-card-stack"}
      data-active-tier={cards[activeIndex]?.id ?? "beginner"}
      data-card-count={cardCount}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      className={
        isCompact
          ? "relative mx-auto flex h-[132px] w-full max-w-[300px] items-center justify-center"
          : "relative mx-auto flex h-[248px] w-full max-w-[560px] items-center justify-center sm:h-[280px] lg:h-[300px]"
      }
      style={{ perspective: "1100px", transformStyle: "preserve-3d" }}
    >
      {cards.map((card, index) => {
        // Compute modular depth slot (0 = foreground, 1..5 receding depth behind it)
        const depthSlot = (index - activeIndex + cardCount) % cardCount;
        const pose = poses[depthSlot] ?? poses[poses.length - 1];
        const isForeground = depthSlot === 0;
        const stageNum = `0${index + 1}`;
        const isRouteCard = Boolean(card.href);
        const cardSizeClasses = isCompact
          ? "h-[104px] w-[78px] rounded-[13px] p-2"
          : "h-[138px] w-[106px] rounded-[16px] p-3 sm:h-[168px] sm:w-[130px] sm:rounded-[18px] sm:p-3.5 lg:h-[186px] lg:w-[140px] lg:rounded-[20px]";
        const cardClassName = `nx-academy-depth-card absolute flex cursor-pointer flex-col justify-between text-left transition-[border-color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${cardSizeClasses} ${
          isForeground
            ? "nx-academy-depth-card-active border-[1.5px] border-nx-accent"
            : "border border-nx-border-strong/75 hover:border-nx-accent/55"
        }`;
        const cardMotionProps = {
          initial: false as const,
          animate: {
            x: pose.x,
            y: pose.y,
            scale: pose.scale,
            rotateY: pose.rotateY,
            opacity: pose.opacity,
          },
          transition: prefersReducedMotion ? { duration: 0 } : CARD_TRANSITION,
          style: {
            zIndex: pose.zIndex,
            transformOrigin: "center center",
            transformStyle: "preserve-3d" as const,
          },
        };
        const cardInner = (
          <>
            {/* Top Subtle Stage Index Watermark + Optional Route Indicator */}
            <div className="flex items-start justify-between">
              <span
                className={`font-mono text-[10px] font-medium ${
                  isForeground ? "text-nx-accent/80" : "text-nx-text-muted/65"
                }`}
              >
                {stageNum}
              </span>
              {isRouteCard ? (
                <AnimatedIcon
                  name="arrow-up-right"
                  size={12}
                  animated={false}
                  className={isForeground ? "text-nx-accent" : "text-nx-text-muted/70"}
                />
              ) : null}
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
                  name={card.icon}
                  size={isCompact ? 20 : viewportTier === "mobile" ? 30 : 38}
                  animated={false}
                />
              </span>
            </div>

            {/* Bottom Index + Title (+ Concise Description for Prompt Library) */}
            <div className="space-y-0.5">
              <span
                className={`block font-mono font-medium ${
                  isCompact ? "text-[9px]" : "text-[10.5px]"
                } ${isForeground ? "text-nx-accent" : "text-nx-text-secondary"}`}
              >
                {stageNum}
              </span>
              <span
                className={`block font-heading font-semibold leading-tight ${
                  isCompact
                    ? "text-[10.5px]"
                    : "text-[13.5px] sm:text-[15px]"
                } ${
                  isForeground ? "text-nx-text-primary" : "text-nx-text-secondary"
                }`}
              >
                {card.label}
              </span>
              {!isCompact && card.description ? (
                <span className="hidden line-clamp-2 text-[9.5px] leading-[1.25] text-nx-text-secondary sm:block">
                  {card.description}
                </span>
              ) : null}
            </div>
          </>
        );

        if (card.href) {
          return (
            <MotionLink
              key={card.id}
              href={card.href}
              onClick={() => onNavigate?.()}
              data-testid={
                isCompact
                  ? `academy-mega-card-${card.id}`
                  : `academy-depth-card-${card.id}`
              }
              data-depth-slot={depthSlot}
              aria-label={`Open ${card.label} (${stageNum})`}
              className={cardClassName}
              {...cardMotionProps}
            >
              {cardInner}
            </MotionLink>
          );
        }

        return (
          <motion.button
            key={card.id}
            type="button"
            data-testid={
              isCompact
                ? `academy-mega-card-${card.id}`
                : `academy-depth-card-${card.id}`
            }
            data-depth-slot={depthSlot}
            aria-label={`Select stage ${stageNum}: ${card.label}`}
            aria-pressed={isForeground}
            onClick={() => onSelectCard(index)}
            className={cardClassName}
            {...cardMotionProps}
          >
            {cardInner}
          </motion.button>
        );
      })}
    </div>
  );
}
