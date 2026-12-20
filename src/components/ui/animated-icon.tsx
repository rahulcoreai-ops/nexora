"use client";

import type { ComponentType } from "react";
import type { IconHandle } from "@animateicons/react";
import { ArrowRightIcon } from "@animateicons/react/lucide/arrow-right-icon";
import { ArrowUpRightIcon } from "@animateicons/react/lucide/arrow-up-right-icon";
import { AudioLinesIcon } from "@animateicons/react/lucide/audio-lines-icon";
import { BookOpenCheckIcon } from "@animateicons/react/lucide/book-open-check-icon";
import { BookOpenIcon } from "@animateicons/react/lucide/book-open-icon";
import { BookOpenTextIcon } from "@animateicons/react/lucide/book-open-text-icon";
import { BookmarkCheckIcon } from "@animateicons/react/lucide/bookmark-check-icon";
import { BookmarkIcon } from "@animateicons/react/lucide/bookmark-icon";
import { BoxIcon } from "@animateicons/react/lucide/box-icon";
import { BrainIcon } from "@animateicons/react/lucide/brain-icon";
import { CalendarDaysIcon } from "@animateicons/react/lucide/calendar-days-icon";
import { CalendarIcon } from "@animateicons/react/lucide/calendar-icon";
import { ChartColumnIcon } from "@animateicons/react/lucide/chart-column-icon";
import { CheckIcon } from "@animateicons/react/lucide/check-icon";
import { ChevronDownIcon } from "@animateicons/react/lucide/chevron-down-icon";
import { ChevronRightIcon } from "@animateicons/react/lucide/chevron-right-icon";
import { CodeIcon } from "@animateicons/react/lucide/code-icon";
import { CodeXmlIcon } from "@animateicons/react/lucide/code-xml-icon";
import { CompassIcon } from "@animateicons/react/lucide/compass-icon";
import { CopyIcon } from "@animateicons/react/lucide/copy-icon";
import { CrownIcon } from "@animateicons/react/lucide/crown-icon";
import { DatabaseIcon } from "@animateicons/react/lucide/database-icon";
import { EllipsisIcon } from "@animateicons/react/lucide/ellipsis-icon";
import { EyeIcon } from "@animateicons/react/lucide/eye-icon";
import { FileTextIcon } from "@animateicons/react/lucide/file-text-icon";
import { FilterIcon } from "@animateicons/react/lucide/filter-icon";
import { FlagIcon } from "@animateicons/react/lucide/flag-icon";
import { FolderIcon } from "@animateicons/react/lucide/folder-icon";
import { GraduationCapIcon } from "@animateicons/react/lucide/graduation-cap-icon";
import { HouseIcon } from "@animateicons/react/lucide/house-icon";
import { InfoIcon } from "@animateicons/react/lucide/info-icon";
import { LayersIcon } from "@animateicons/react/lucide/layers-icon";
import { LayoutPanelTopIcon } from "@animateicons/react/lucide/layout-panel-top-icon";
import { ListChecksIcon } from "@animateicons/react/lucide/list-checks-icon";
import { MessageSquareCodeIcon } from "@animateicons/react/lucide/message-square-code-icon";
import { MessageSquareDiffIcon } from "@animateicons/react/lucide/message-square-diff-icon";
import { MonitorIcon } from "@animateicons/react/lucide/monitor-icon";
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
import { SproutIcon } from "@animateicons/react/lucide/sprout-icon";
import { TargetIcon } from "@animateicons/react/lucide/target-icon";
import { TerminalIcon } from "@animateicons/react/lucide/terminal-icon";
import { UserRoundIcon } from "@animateicons/react/lucide/user-round-icon";
import { WaypointsIcon } from "@animateicons/react/lucide/waypoints-icon";
import { WrenchIcon } from "@animateicons/react/lucide/wrench-icon";

export type AnimatedIconName =
  | "arrow-right"
  | "arrow-up-right"
  | "audio-lines"
  | "book-open"
  | "book-open-check"
  | "book-open-text"
  | "bookmark"
  | "bookmark-check"
  | "box"
  | "brain"
  | "calendar"
  | "calendar-days"
  | "chart-column"
  | "check"
  | "chevron-down"
  | "chevron-right"
  | "code"
  | "code-xml"
  | "compass"
  | "copy"
  | "crown"
  | "database"
  | "ellipsis"
  | "eye"
  | "file-text"
  | "filter"
  | "flag"
  | "folder"
  | "graduation-cap"
  | "house"
  | "info"
  | "layers"
  | "layout-panel-top"
  | "list-checks"
  | "message-square-code"
  | "message-square-diff"
  | "monitor"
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
  | "sprout"
  | "target"
  | "terminal"
  | "user-round"
  | "waypoints"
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
  "book-open": BookOpenIcon,
  "book-open-check": BookOpenCheckIcon,
  "book-open-text": BookOpenTextIcon,
  bookmark: BookmarkIcon,
  "bookmark-check": BookmarkCheckIcon,
  box: BoxIcon,
  brain: BrainIcon,
  calendar: CalendarIcon,
  "calendar-days": CalendarDaysIcon,
  "chart-column": ChartColumnIcon,
  check: CheckIcon,
  "chevron-down": ChevronDownIcon,
  "chevron-right": ChevronRightIcon,
  code: CodeIcon,
  "code-xml": CodeXmlIcon,
  compass: CompassIcon,
  copy: CopyIcon,
  crown: CrownIcon,
  database: DatabaseIcon,
  ellipsis: EllipsisIcon,
  eye: EyeIcon,
  "file-text": FileTextIcon,
  filter: FilterIcon,
  flag: FlagIcon,
  folder: FolderIcon,
  "graduation-cap": GraduationCapIcon,
  house: HouseIcon,
  info: InfoIcon,
  layers: LayersIcon,
  "layout-panel-top": LayoutPanelTopIcon,
  "list-checks": ListChecksIcon,
  "message-square-code": MessageSquareCodeIcon,
  "message-square-diff": MessageSquareDiffIcon,
  monitor: MonitorIcon,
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
  sprout: SproutIcon,
  target: TargetIcon,
  terminal: TerminalIcon,
  "user-round": UserRoundIcon,
  waypoints: WaypointsIcon,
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
