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
    baseAngle: Math.PI, // Left-mid orbital origin
  },
  {
    id: "academy",
    title: "Academy",
    description: "Five structured prompt engineering stages.",
    href: "#academy",
    icon: "graduation-cap",
    sequenceOrder: 1,
    baseAngle: -Math.PI / 2, // Upper orbital crown
  },
  {
    id: "playground",
    title: "Prompt Playground",
    description: "Compare and refine prompt variants.",
    href: "#playground",
    icon: "terminal",
    sequenceOrder: 2,
    baseAngle: 0, // Right-mid orbital origin
  },
  {
    id: "prompt-library",
    title: "Prompt Library",
    description: "Save, organize and reuse prompt templates.",
    href: "/prompt-library",
    icon: "book-open-text",
    badge: "New",
    sequenceOrder: 3,
    baseAngle: Math.PI / 2, // Front lower arc
  },
] as const;

const STAGGER_STEP_S = 0.14;
const BASE_DELAY_S = 0.06;
const ORBIT_RAD_PER_SEC = 0.24; // Smooth planetary orbit (~26s/revolution)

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
    stiffness: 320,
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

  const z = useTransform([depth, hoverSpring], ([d, h]: number[]) =>
    prefersReducedMotion ? 60 + h * 30 : 64 + d * 56 + h * 42,
  );
  const scale = useTransform([depth, hoverSpring], ([d, h]: number[]) =>
    prefersReducedMotion
      ? 1 + h * 0.03
      : 0.86 + (d + 1) * 0.095 + h * 0.055,
  );
  const opacity = useTransform([depth, hoverSpring], ([d, h]: number[]) =>
    prefersReducedMotion ? 1 : Math.min(1, 0.76 + (d + 1) * 0.12 + h * 0.24),
  );
  const rotateY = useTransform([theta, hoverSpring], ([t, h]: number[]) =>
    prefersReducedMotion ? 0 : -11 * Math.cos(t) * (1 - h * 0.75),
  );
  const rotateX = useTransform([theta, hoverSpring], ([t, h]: number[]) =>
    prefersReducedMotion ? 0 : -4.5 * Math.sin(t) * (1 - h * 0.75),
  );
  const rotateZ = useTransform([theta, hoverSpring], ([t, h]: number[]) =>
    prefersReducedMotion ? 0 : 1.6 * Math.cos(t) * (1 - h * 0.75),
  );
  const zIndexTransform = useTransform([depth, hoverSpring], ([d, h]: number[]) => {
    if (h > 0.05) return 50;
    if (prefersReducedMotion) return card.id === "prompt-library" ? 32 : 20;
    return d > 0.25 ? 32 + Math.round(d * 10) : 12 + Math.round((d + 1) * 5);
  });

  return (
    <motion.div
      data-testid={`ecosystem-motion-${card.id}`}
      data-sequence-index={card.sequenceOrder}
      initial={
        prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }
      }
      animate={
        isVisible
          ? { opacity: 1, scale: 1 }
          : { opacity: 0, scale: 0.9 }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              duration: 0.48,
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
        marginTop: "-46px",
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
          rotateZ,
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
          className="nx-ecosystem-node-card pointer-events-auto group flex min-h-[84px] flex-col justify-between gap-1.5 rounded-[18px] px-3.5 py-2.5 text-left no-underline transition-[border-color,box-shadow] duration-200 ease-out hover:border-nx-accent/75 hover:shadow-[0_20px_38px_-14px_var(--nx-accent-glow)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex size-7.5 shrink-0 items-center justify-center rounded-lg border border-nx-accent/45 bg-nx-accent/14 text-nx-accent transition-transform duration-200 group-hover:scale-110 group-hover:border-nx-accent/75">
              <AnimatedIcon name={card.icon} size={15} animated={false} />
            </span>

            {card.badge ? (
              <span className="shrink-0 whitespace-nowrap rounded-full border border-nx-accent/60 bg-nx-accent-subtle px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-nx-accent">
                {card.badge}
              </span>
            ) : null}
          </div>

          <div className="space-y-0.5">
            <span className="block font-heading text-[13px] font-semibold leading-tight text-nx-text-primary transition-colors group-hover:text-nx-accent">
              {card.title}
            </span>
            <span className="block line-clamp-2 text-[11px] leading-[1.3] text-nx-text-secondary">
              {card.description}
            </span>
          </div>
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
  const cardWidth = stageWidth >= 550 ? 172 : 154;
  const rx = Math.max(152, Math.round((stageWidth - cardWidth - 10) / 2));
  const ry = stageWidth >= 550 ? 112 : 106;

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
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-32 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--nx-accent)_22%,transparent),transparent_72%)] blur-xl"
        />
        <div className="relative z-10 grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2">
          <div
            data-testid="ecosystem-card-nexora"
            className="min-[400px]:col-span-2"
          >
            <div className="nx-ecosystem-center-card flex flex-col items-center justify-center gap-1.5 rounded-[18px] px-4 py-3.5 text-center">
              <div className="inline-flex size-11 items-center justify-center rounded-xl border border-nx-accent/70 bg-nx-accent/16 shadow-[0_0_26px_-6px_var(--nx-accent-glow)]">
                <NexoraMark className="size-7" />
              </div>
              <div className="space-y-0.5">
                <span className="block font-heading text-[15px] font-semibold tracking-[0.07em] text-nx-text-primary">
                  NEXORA
                </span>
                <span className="block text-[11px] leading-snug text-nx-text-secondary">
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
                  className="nx-ecosystem-node-card group flex h-full min-h-[84px] flex-col justify-between gap-1.5 rounded-[16px] px-3.5 py-2.5 text-left no-underline transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-nx-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex size-7.5 shrink-0 items-center justify-center rounded-lg border border-nx-accent/40 bg-nx-accent/12 text-nx-accent">
                      <AnimatedIcon name={card.icon} size={15} animated={false} />
                    </span>
                    {card.badge ? (
                      <span className="shrink-0 whitespace-nowrap rounded-full border border-nx-accent/55 bg-nx-accent-subtle px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-nx-accent">
                        {card.badge}
                      </span>
                    ) : null}
                  </div>
                  <div className="space-y-0.5">
                    <span className="block font-heading text-[13px] font-semibold leading-tight text-nx-text-primary group-hover:text-nx-accent">
                      {card.title}
                    </span>
                    <span className="block line-clamp-2 text-[11px] leading-[1.3] text-nx-text-secondary">
                      {card.description}
                    </span>
                  </div>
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
        height: `${ry * 2 + 128}px`,
        perspective: "1200px",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Ambient floor luminescence under central NEXORA (static foreground layer, zero background animation) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--nx-accent)_28%,transparent),transparent_72%)] blur-xl"
      />

      {/* Orbital path geometry guides matching elliptical 3D ring */}
      <svg
        aria-hidden="true"
        viewBox="0 0 608 320"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <ellipse
          cx="304"
          cy="160"
          rx="252"
          ry="116"
          stroke="currentColor"
          strokeWidth="1.15"
          className="text-nx-accent/28"
        />
        <ellipse
          cx="304"
          cy="160"
          rx="182"
          ry="84"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="4 6"
          className="text-nx-accent/20"
        />
      </svg>

      {/* Central NEXORA Anchor — Dead Center, Visually Stable, Prominent, Never Obscured */}
      <div
        data-testid="ecosystem-card-nexora"
        className="pointer-events-auto absolute left-1/2 top-1/2 w-[178px]"
        style={{
          zIndex: 25,
          transform: "translate3d(-50%, -50%, 60px)",
        }}
      >
        <div className="nx-ecosystem-center-card flex flex-col items-center justify-center gap-1.5 rounded-[20px] px-4 py-4 text-center">
          <div className="inline-flex size-12 items-center justify-center rounded-xl border border-nx-accent/75 bg-nx-accent/18 shadow-[0_0_28px_-6px_var(--nx-accent-glow)]">
            <NexoraMark className="size-7.5" />
          </div>
          <div className="space-y-0.5">
            <span className="block font-heading text-[15px] font-semibold tracking-[0.08em] text-nx-text-primary">
              NEXORA
            </span>
            <span className="block text-[11px] leading-snug text-nx-text-secondary">
              One adaptive AI ecosystem.
            </span>
          </div>
        </div>
      </div>

      {/* Four Independent 3D Orbiting Feature Cards */}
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
