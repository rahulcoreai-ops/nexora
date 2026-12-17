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
import { CodeIcon } from "@animateicons/react/lucide/code-icon";
import { CompassIcon } from "@animateicons/react/lucide/compass-icon";
import { EllipsisIcon } from "@animateicons/react/lucide/ellipsis-icon";
import { EyeIcon } from "@animateicons/react/lucide/eye-icon";
import { FileTextIcon } from "@animateicons/react/lucide/file-text-icon";
import { FilterIcon } from "@animateicons/react/lucide/filter-icon";
import { FolderIcon } from "@animateicons/react/lucide/folder-icon";
import { GraduationCapIcon } from "@animateicons/react/lucide/graduation-cap-icon";
import { HouseIcon } from "@animateicons/react/lucide/house-icon";
import { LayersIcon } from "@animateicons/react/lucide/layers-icon";
import { LayoutPanelTopIcon } from "@animateicons/react/lucide/layout-panel-top-icon";
import { ListChecksIcon } from "@animateicons/react/lucide/list-checks-icon";
import { MessageSquareCodeIcon } from "@animateicons/react/lucide/message-square-code-icon";
import { MessageSquareDiffIcon } from "@animateicons/react/lucide/message-square-diff-icon";
import { PaperclipIcon } from "@animateicons/react/lucide/paperclip-icon";
import { PencilIcon } from "@animateicons/react/lucide/pencil-icon";
import { PlayIcon } from "@animateicons/react/lucide/play-icon";
import { PlusIcon } from "@animateicons/react/lucide/plus-icon";
import { RefreshCwIcon } from "@animateicons/react/lucide/refresh-cw-icon";
import { RepeatIcon } from "@animateicons/react/lucide/repeat-icon";
import { RocketIcon } from "@animateicons/react/lucide/rocket-icon";
import { SendIcon } from "@animateicons/react/lucide/send-icon";
import { SettingsIcon } from "@animateicons/react/lucide/settings-icon";
import { ShareIcon } from "@animateicons/react/lucide/share-icon";
import { ShieldCheckIcon } from "@animateicons/react/lucide/shield-check-icon";
import { SlidersHorizontalIcon } from "@animateicons/react/lucide/sliders-horizontal-icon";
import { SparklesIcon } from "@animateicons/react/lucide/sparkles-icon";
import { TerminalIcon } from "@animateicons/react/lucide/terminal-icon";
import { UserRoundIcon } from "@animateicons/react/lucide/user-round-icon";
import { WrenchIcon } from "@animateicons/react/lucide/wrench-icon";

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
  | "code"
  | "compass"
  | "ellipsis"
  | "eye"
  | "file-text"
  | "filter"
  | "folder"
  | "graduation-cap"
  | "house"
  | "layers"
  | "layout-panel-top"
  | "list-checks"
  | "message-square-code"
  | "message-square-diff"
  | "paperclip"
  | "pencil"
  | "play"
  | "plus"
  | "refresh-cw"
  | "repeat"
  | "rocket"
  | "send"
  | "settings"
  | "share"
  | "shield-check"
  | "sliders"
  | "sparkles"
  | "terminal"
  | "user-round"
  | "wrench";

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
  code: CodeIcon,
  compass: CompassIcon,
  ellipsis: EllipsisIcon,
  eye: EyeIcon,
  "file-text": FileTextIcon,
  filter: FilterIcon,
  folder: FolderIcon,
  "graduation-cap": GraduationCapIcon,
  house: HouseIcon,
  layers: LayersIcon,
  "layout-panel-top": LayoutPanelTopIcon,
  "list-checks": ListChecksIcon,
  "message-square-code": MessageSquareCodeIcon,
  "message-square-diff": MessageSquareDiffIcon,
  paperclip: PaperclipIcon,
  pencil: PencilIcon,
  play: PlayIcon,
  plus: PlusIcon,
  "refresh-cw": RefreshCwIcon,
  repeat: RepeatIcon,
  rocket: RocketIcon,
  send: SendIcon,
  settings: SettingsIcon,
  share: ShareIcon,
  "shield-check": ShieldCheckIcon,
  sliders: SlidersHorizontalIcon,
  sparkles: SparklesIcon,
  terminal: TerminalIcon,
  "user-round": UserRoundIcon,
  wrench: WrenchIcon,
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
