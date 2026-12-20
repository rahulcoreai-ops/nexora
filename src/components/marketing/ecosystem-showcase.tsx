"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";

interface EcosystemCardSpec {
  id: "workspace" | "academy" | "playground" | "prompt-library";
  title: string;
  description: string;
  href: string;
  icon: AnimatedIconName;
  badge?: string;
  sequenceOrder: number;
  baseAngle: number;
}

const ECOSYSTEM_CARDS: readonly EcosystemCardSpec[] = [
  {
    id: "workspace",
    title: "AI Workspace",
    description: "Context-aware AI workflows and drafts.",
    href: "#workspace",
    icon: "layers",
    sequenceOrder: 0,
    baseAngle: Math.PI,
  },
  {
    id: "academy",
    title: "Academy",
    description: "Five structured prompt engineering stages.",
    href: "#academy",
    icon: "graduation-cap",
    sequenceOrder: 1,
    baseAngle: -Math.PI / 2,
  },
  {
    id: "playground",
    title: "Prompt Playground",
    description: "Compare and refine prompt variants.",
    href: "#playground",
    icon: "terminal",
    sequenceOrder: 2,
    baseAngle: 0,
  },
  {
    id: "prompt-library",
    title: "Prompt Library",
    description: "Save, organize and reuse prompt templates.",
    href: "/prompt-library",
    icon: "book-open-text",
    badge: "New",
    sequenceOrder: 3,
    baseAngle: Math.PI / 2,
  },
] as const;

const STAGGER_STEP_S = 0.14;
const BASE_DELAY_S = 0.06;
// Calm, organic planetary drift (~66s full revolution) rather than a rapid mechanical carousel
const ORBIT_RAD_PER_SEC = 0.095;

const subscribeSmBreakpoint = (cb: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(min-width: 640px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const getIsOrbitalSnapshot = (): boolean => {
  if (typeof window === "undefined") return true;
  return window.innerWidth >= 640;
};

/**
 * Compact, realistic product-module UI preview inside each ecosystem card.
 * Uses strictly grounded demo representations of real NEXORA workflows.
 */
function ModuleMiniPreview({ id }: { id: EcosystemCardSpec["id"] }) {
  switch (id) {
    case "workspace":
      return (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-nx-border/80 bg-nx-bg-secondary/75 px-2.5 py-1.5 text-[11px] text-nx-text-secondary">
          <span className="truncate font-mono text-[10.5px] text-nx-text-primary/85">
            Draft brief...
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-nx-accent">
            <span className="size-1.5 rounded-full bg-nx-accent" aria-hidden="true" />
            Context
          </span>
        </div>
      );
    case "academy":
      return (
        <div className="space-y-1.5 rounded-lg border border-nx-border/80 bg-nx-bg-secondary/75 px-2.5 py-1.5">
          <div className="flex items-center justify-between text-[10.5px]">
            <span className="font-medium text-nx-text-primary/90">Stage 01</span>
            <span className="text-nx-text-secondary">5 Tracks</span>
          </div>
          <div className="grid grid-cols-5 gap-1" aria-hidden="true">
            <span className="h-1 rounded-full bg-nx-accent" />
            <span className="h-1 rounded-full bg-nx-accent/55" />
            <span className="h-1 rounded-full bg-nx-border-strong" />
            <span className="h-1 rounded-full bg-nx-border-strong" />
            <span className="h-1 rounded-full bg-nx-border-strong" />
          </div>
        </div>
      );
    case "playground":
      return (
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-nx-border/80 bg-nx-bg-secondary/75 p-1 text-[10.5px]">
          <span className="rounded-md px-2 py-1 text-center text-nx-text-secondary">
            Original
          </span>
          <span className="rounded-md border border-nx-accent/40 bg-nx-accent/12 px-2 py-1 text-center font-medium text-nx-accent">
            Improved
          </span>
        </div>
      );
    case "prompt-library":
      return (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-nx-border/80 bg-nx-bg-secondary/75 px-2.5 py-1.5 text-[11px]">
          <span className="truncate font-medium text-nx-text-primary/90">
            Coding · TS Diff
          </span>
          <span className="shrink-0 text-[10.5px] text-nx-accent">
            Saved
          </span>
        </div>
      );
  }
}

interface OrbitalSatelliteCardProps {
  card: EcosystemCardSpec;
  orbitAngle: MotionValue<number>;
  rx: number;
  ry: number;
  cardWidth: number;
  isVisible: boolean;
  prefersReducedMotion: boolean;
  isInteractiveFocus: boolean;
  onActivate: (id: EcosystemCardSpec["id"]) => void;
  onDeactivate: (id: EcosystemCardSpec["id"]) => void;
  onNavigateAnchor?: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
}

function OrbitalSatelliteCard({
  card,
  orbitAngle,
  rx,
  ry,
  cardWidth,
  isVisible,
  prefersReducedMotion,
  isInteractiveFocus,
  onActivate,
  onDeactivate,
  onNavigateAnchor,
}: OrbitalSatelliteCardProps) {
  const isExternalRoute = card.href.startsWith("/");
  const delay = BASE_DELAY_S + card.sequenceOrder * STAGGER_STEP_S;

  const hoverSpring = useSpring(isInteractiveFocus ? 1 : 0, {
    stiffness: 260,
    damping: 26,
  });

  useEffect(() => {
    hoverSpring.set(isInteractiveFocus ? 1 : 0);
  }, [hoverSpring, isInteractiveFocus]);

  const theta = useTransform(orbitAngle, (a) => a + card.baseAngle);
  const depth = useTransform(theta, (t) =>
    prefersReducedMotion ? 0 : Math.sin(t),
  );
  const x = useTransform(theta, (t) => Math.round(rx * Math.cos(t) * 10) / 10);
  const y = useTransform(theta, (t) => Math.round(ry * Math.sin(t) * 10) / 10);

  // Keep Z strictly positive (+24..+100px) so Chromium 3D hit-testing never loses rear cards
  const z = useTransform([depth, hoverSpring], ([d, h]: number[]) =>
    prefersReducedMotion ? 60 + h * 24 : 60 + d * 36 + h * 28,
  );
  const scale = useTransform([depth, hoverSpring], ([d, h]: number[]) =>
    prefersReducedMotion ? 1 + h * 0.025 : 0.92 + (d + 1) * 0.055 + h * 0.035,
  );
  const opacity = useTransform([depth, hoverSpring], ([d, h]: number[]) =>
    prefersReducedMotion ? 1 : Math.min(1, 0.84 + (d + 1) * 0.08 + h * 0.16),
  );
  // Restrained, natural perspective tilt (zero horizontal twist / rotateZ wobble)
  const rotateY = useTransform([theta, hoverSpring], ([t, h]: number[]) =>
    prefersReducedMotion ? 0 : -5.5 * Math.cos(t) * (1 - h * 0.85),
  );
  const rotateX = useTransform([theta, hoverSpring], ([t, h]: number[]) =>
    prefersReducedMotion ? 0 : -2.5 * Math.sin(t) * (1 - h * 0.85),
  );

  const zIndexTransform = useTransform([depth, hoverSpring], ([d, h]: number[]) => {
    if (h > 0.05) return 50;
    if (prefersReducedMotion) return card.id === "prompt-library" ? 32 : 20;
    return d > 0.25 ? 32 + Math.round(d * 8) : 12 + Math.round((d + 1) * 5);
  });

  return (
    <motion.div
      data-testid={`ecosystem-motion-${card.id}`}
      data-sequence-index={card.sequenceOrder}
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
      animate={isVisible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              duration: 0.45,
              delay,
              ease: [0.22, 1, 0.36, 1],
            }
      }
      className="pointer-events-none"
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: `${cardWidth}px`,
        marginLeft: `${-cardWidth / 2}px`,
        marginTop: "-58px",
        zIndex: isInteractiveFocus ? 50 : zIndexTransform,
        transformStyle: "preserve-3d",
      }}
    >
      <motion.div
        className="pointer-events-none"
        style={{
          x,
          y,
          z,
          scale,
          opacity,
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
          willChange: "transform, opacity",
        }}
      >
        <Link
          href={card.href}
          data-testid={`ecosystem-card-${card.id}`}
          onPointerEnter={() => onActivate(card.id)}
          onPointerLeave={() => onDeactivate(card.id)}
          onFocus={() => onActivate(card.id)}
          onBlur={() => onDeactivate(card.id)}
          onClick={
            isExternalRoute
              ? undefined
              : (e) => onNavigateAnchor?.(e, card.href)
          }
          className="nx-ecosystem-node-card pointer-events-auto group flex flex-col justify-between gap-2 rounded-[16px] p-3 text-left no-underline transition-[border-color,box-shadow] duration-200 ease-out hover:border-nx-accent/65 hover:shadow-[0_18px_36px_-16px_rgba(0,0,0,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-6.5 shrink-0 items-center justify-center rounded-md border border-nx-border-strong bg-nx-surface-elevated/70 text-nx-text-secondary transition-colors group-hover:border-nx-accent/55 group-hover:text-nx-accent">
                <AnimatedIcon name={card.icon} size={14} animated={false} />
              </span>
              <span className="font-heading text-[13px] font-semibold leading-tight text-nx-text-primary transition-colors group-hover:text-nx-accent">
                {card.title}
              </span>
            </div>

            {card.badge ? (
              <span className="shrink-0 whitespace-nowrap rounded-full border border-nx-accent/50 bg-nx-accent-subtle px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-nx-accent">
                {card.badge}
              </span>
            ) : null}
          </div>

          <p className="text-[11px] leading-[1.32] text-nx-text-secondary">
            {card.description}
          </p>

          <ModuleMiniPreview id={card.id} />
        </Link>
      </motion.div>
    </motion.div>
  );
}

interface EcosystemShowcaseProps {
  prefersReducedMotion: boolean;
  onNavigateAnchor?: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export function EcosystemShowcase({
  prefersReducedMotion,
  onNavigateAnchor,
}: EcosystemShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { amount: 0.05 });
  const hasEnteredView = useInView(containerRef, { once: true, amount: "some" });
  const isVisible = prefersReducedMotion || hasEnteredView;

  const isOrbitalBreakpoint = useSyncExternalStore(
    subscribeSmBreakpoint,
    getIsOrbitalSnapshot,
    () => true,
  );

  const [measuredWidth, setMeasuredWidth] = useState(608);
  const [activeCardId, setActiveCardId] = useState<
    EcosystemCardSpec["id"] | null
  >(null);
  const [tabVisible, setTabVisible] = useState(true);

  const orbitAngle = useMotionValue(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const updateWidth = () => {
      const nextW = Math.round(el.getBoundingClientRect().width);
      if (nextW > 0) setMeasuredWidth(nextW);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleVisibility = () => {
      setTabVisible(document.visibilityState !== "hidden");
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const isOrbitalMode = isOrbitalBreakpoint && measuredWidth >= 460;

  useAnimationFrame((_, deltaMs) => {
    if (
      prefersReducedMotion ||
      !isOrbitalMode ||
      !inView ||
      !tabVisible ||
      activeCardId !== null
    ) {
      return;
    }
    const clampedDt = Math.min(deltaMs, 64) / 1000;
    orbitAngle.set((orbitAngle.get() + ORBIT_RAD_PER_SEC * clampedDt) % (Math.PI * 2));
  });

  const handleActivate = (id: EcosystemCardSpec["id"]) => {
    setActiveCardId(id);
  };

  const handleDeactivate = (id: EcosystemCardSpec["id"]) => {
    setActiveCardId((prev) => (prev === id ? null : prev));
  };

  const stageWidth = Math.max(460, Math.min(608, measuredWidth));
  const cardWidth = stageWidth >= 550 ? 196 : 168;
  const rx = Math.max(146, Math.round((stageWidth - cardWidth - 12) / 2));
  const ry = stageWidth >= 550 ? 128 : 120;

  const showcaseMode = !isOrbitalMode
    ? "compact-mobile"
    : prefersReducedMotion
      ? "reduced"
      : "3d-orbit";

  if (!isOrbitalMode) {
    return (
      <div
        ref={containerRef}
        data-testid="get-started-ecosystem"
        data-orbital-mode={showcaseMode}
        className="relative mx-auto w-full max-w-[460px]"
      >
        <div className="relative z-10 grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2">
          <div
            data-testid="ecosystem-card-nexora"
            className="min-[400px]:col-span-2"
          >
            <div className="nx-ecosystem-center-card flex flex-col items-center justify-center gap-1.5 rounded-[18px] px-4 py-3.5 text-center">
              <div className="inline-flex size-10 items-center justify-center rounded-xl border border-nx-accent/45 bg-nx-accent/10">
                <NexoraMark className="size-6.5" />
              </div>
              <div className="space-y-0.5">
                <span className="block font-heading text-[15px] font-semibold tracking-[0.06em] text-nx-text-primary">
                  NEXORA
                </span>
                <span className="block text-[11.5px] leading-snug text-nx-text-secondary">
                  One adaptive AI ecosystem.
                </span>
              </div>
            </div>
          </div>

          {ECOSYSTEM_CARDS.map((card) => {
            const isExternalRoute = card.href.startsWith("/");
            const delay = BASE_DELAY_S + card.sequenceOrder * STAGGER_STEP_S;
            return (
              <motion.div
                key={card.id}
                data-testid={`ecosystem-motion-${card.id}`}
                data-sequence-index={card.sequenceOrder}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.96 }
                }
                animate={
                  isVisible
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 12, scale: 0.96 }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }
                }
              >
                <Link
                  href={card.href}
                  data-testid={`ecosystem-card-${card.id}`}
                  onClick={
                    isExternalRoute
                      ? undefined
                      : (e) => onNavigateAnchor?.(e, card.href)
                  }
                  className="nx-ecosystem-node-card group flex h-full flex-col justify-between gap-2 rounded-[16px] p-3 text-left no-underline transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-nx-accent/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-6.5 shrink-0 items-center justify-center rounded-md border border-nx-border-strong bg-nx-surface-elevated/70 text-nx-text-secondary">
                        <AnimatedIcon name={card.icon} size={14} animated={false} />
                      </span>
                      <span className="font-heading text-[13px] font-semibold leading-tight text-nx-text-primary group-hover:text-nx-accent">
                        {card.title}
                      </span>
                    </div>
                    {card.badge ? (
                      <span className="shrink-0 whitespace-nowrap rounded-full border border-nx-accent/50 bg-nx-accent-subtle px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-nx-accent">
                        {card.badge}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] leading-[1.32] text-nx-text-secondary">
                    {card.description}
                  </p>
                  <ModuleMiniPreview id={card.id} />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="get-started-ecosystem"
      data-orbital-mode={showcaseMode}
      className="pointer-events-none relative mx-auto w-full max-w-[608px] select-none"
      style={{
        height: `${ry * 2 + 146}px`,
        perspective: "1200px",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Central NEXORA Anchor — Architectural Centerpiece, Visually Stable */}
      <div
        data-testid="ecosystem-card-nexora"
        className="pointer-events-auto absolute left-1/2 top-1/2 w-[172px]"
        style={{
          zIndex: 25,
          transform: "translate3d(-50%, -50%, 60px)",
        }}
      >
        <div className="nx-ecosystem-center-card flex flex-col items-center justify-center gap-1.5 rounded-[18px] px-3.5 py-3 text-center">
          <div className="inline-flex size-11 items-center justify-center rounded-xl border border-nx-accent/45 bg-nx-accent/10">
            <NexoraMark className="size-6.5" />
          </div>
          <div className="space-y-0.5">
            <span className="block font-heading text-[15px] font-semibold tracking-[0.06em] text-nx-text-primary">
              NEXORA
            </span>
            <span className="block text-[11.5px] leading-snug text-nx-text-secondary">
              One adaptive AI ecosystem.
            </span>
          </div>
        </div>
      </div>

      {/* Four Independent 3D Product Modules */}
      {ECOSYSTEM_CARDS.map((card) => (
        <OrbitalSatelliteCard
          key={card.id}
          card={card}
          orbitAngle={orbitAngle}
          rx={rx}
          ry={ry}
          cardWidth={cardWidth}
          isVisible={isVisible}
          prefersReducedMotion={prefersReducedMotion}
          isInteractiveFocus={activeCardId === card.id}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
          onNavigateAnchor={onNavigateAnchor}
        />
      ))}
    </div>
  );
}
