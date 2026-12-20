"use client";

export interface DemoCursorCoordinates {
  x: number;
  y: number;
  visible: boolean;
  clicking: boolean;
  label: string | null;
  targetKey: string | null;
}

interface WorkspaceDemoCursorOverlayProps {
  cursor: DemoCursorCoordinates;
  isTouchLayout: boolean;
  reducedMotion: boolean;
}

/**
 * Pure visual demonstration overlay (pointer-events: none) anchored dynamically to
 * real DOM element rects inside WorkspaceShowcaseApp. Never intercepts user input.
 */
export function WorkspaceDemoCursorOverlay({
  cursor,
  isTouchLayout,
  reducedMotion,
}: WorkspaceDemoCursorOverlayProps) {
  if (reducedMotion || !cursor.visible || isTouchLayout) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="workspace-demo-cursor"
      data-cursor-target={cursor.targetKey ?? "none"}
      data-cursor-clicking={cursor.clicking ? "true" : "false"}
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
    >
      <div
        className="absolute top-0 left-0 will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
        }}
      >
        {/* Subtle click ripple */}
        {cursor.clicking ? (
          <span
            data-testid="workspace-demo-cursor-ripple"
            className="absolute -top-2.5 -left-2.5 size-6 animate-ping rounded-full bg-nx-accent/45"
          />
        ) : null}

        {/* Tactile chartreuse contact dot on click */}
        <span
          className={`absolute -top-1 -left-1 size-2.5 rounded-full bg-nx-accent transition-transform duration-150 ${
            cursor.clicking ? "scale-125 opacity-95" : "scale-75 opacity-0"
          }`}
        />

        {/* Crisp native-proportioned pointer arrow */}
        <svg
          width="22"
          height="24"
          viewBox="0 0 22 24"
          fill="none"
          className={`relative -top-0.5 -left-0.5 drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)] transition-transform duration-150 ${
            cursor.clicking ? "scale-90" : "scale-100"
          }`}
        >
          <path
            d="M3.2 2.4L18.4 11.4L11.2 13.1L8.1 19.8L3.2 2.4Z"
            fill="#141816"
            stroke="#F3F5F2"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="15.5" cy="4.8" r="2.1" fill="#C7F36B" />
        </svg>

        {/* Compact contextual action label */}
        {cursor.label ? (
          <span className="mt-1 ml-3 inline-flex items-center whitespace-nowrap rounded-full border border-nx-accent/45 bg-nx-surface/95 px-2.5 py-0.5 font-mono text-[10px] font-medium text-nx-text-primary shadow-md backdrop-blur-sm">
            {cursor.label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
