"use client";

import type { ComponentType } from "react";
import type { IconHandle } from "@animateicons/react";
import { ArrowRightIcon } from "@animateicons/react/lucide/arrow-right-icon";
import { ArrowUpRightIcon } from "@animateicons/react/lucide/arrow-up-right-icon";
import { AudioLinesIcon } from "@animateicons/react/lucide/audio-lines-icon";
import { BookOpenCheckIcon } from "@animateicons/react/lucide/book-open-check-icon";
import { BookmarkCheckIcon } from "@animateicons/react/lucide/bookmark-check-icon";
import { BookmarkIcon } from "@animateicons/react/lucide/bookmark-icon";
import { BrainIcon } from "@animateicons/react/lucide/brain-icon";
import { CheckIcon } from "@animateicons/react/lucide/check-icon";
import { ChevronDownIcon } from "@animateicons/react/lucide/chevron-down-icon";
import { CompassIcon } from "@animateicons/react/lucide/compass-icon";
import { EyeIcon } from "@animateicons/react/lucide/eye-icon";
import { GraduationCapIcon } from "@animateicons/react/lucide/graduation-cap-icon";
import { LayersIcon } from "@animateicons/react/lucide/layers-icon";
import { MessageSquareCodeIcon } from "@animateicons/react/lucide/message-square-code-icon";
import { MessageSquareDiffIcon } from "@animateicons/react/lucide/message-square-diff-icon";
import { PencilIcon } from "@animateicons/react/lucide/pencil-icon";
import { PlayIcon } from "@animateicons/react/lucide/play-icon";
import { PlusIcon } from "@animateicons/react/lucide/plus-icon";
import { RocketIcon } from "@animateicons/react/lucide/rocket-icon";
import { ShieldCheckIcon } from "@animateicons/react/lucide/shield-check-icon";
import { SlidersHorizontalIcon } from "@animateicons/react/lucide/sliders-horizontal-icon";
import { SparklesIcon } from "@animateicons/react/lucide/sparkles-icon";
import { TerminalIcon } from "@animateicons/react/lucide/terminal-icon";

export type AnimatedIconName =
  | "arrow-right"
  | "arrow-up-right"
  | "audio-lines"
  | "book-open-check"
  | "bookmark"
  | "bookmark-check"
  | "brain"
  | "check"
  | "chevron-down"
  | "compass"
  | "eye"
  | "graduation-cap"
  | "layers"
  | "message-square-code"
  | "message-square-diff"
  | "pencil"
  | "play"
  | "plus"
  | "rocket"
  | "shield-check"
  | "sliders"
  | "sparkles"
  | "terminal";

interface IconProps {
  size?: number;
  color?: string;
  className?: string;
  isAnimated?: boolean;
  ref?: React.Ref<IconHandle>;
}

const ICON_REGISTRY: Record<AnimatedIconName, ComponentType<IconProps>> = {
  "arrow-right": ArrowRightIcon,
  "arrow-up-right": ArrowUpRightIcon,
  "audio-lines": AudioLinesIcon,
  "book-open-check": BookOpenCheckIcon,
  bookmark: BookmarkIcon,
  "bookmark-check": BookmarkCheckIcon,
  brain: BrainIcon,
  check: CheckIcon,
  "chevron-down": ChevronDownIcon,
  compass: CompassIcon,
  eye: EyeIcon,
  "graduation-cap": GraduationCapIcon,
  layers: LayersIcon,
  "message-square-code": MessageSquareCodeIcon,
  "message-square-diff": MessageSquareDiffIcon,
  pencil: PencilIcon,
  play: PlayIcon,
  plus: PlusIcon,
  rocket: RocketIcon,
  "shield-check": ShieldCheckIcon,
  sliders: SlidersHorizontalIcon,
  sparkles: SparklesIcon,
  terminal: TerminalIcon,
};

export interface AnimatedIconProps {
  name: AnimatedIconName;
  size?: number;
  className?: string;
  animated?: boolean;
  label?: string;
}

export function AnimatedIcon({
  name,
  size = 18,
  className = "",
  animated = true,
  label,
}: AnimatedIconProps) {
  const IconComponent = ICON_REGISTRY[name];

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${className}`.trim()}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      <IconComponent size={size} color="currentColor" isAnimated={animated} />
    </span>
  );
}
