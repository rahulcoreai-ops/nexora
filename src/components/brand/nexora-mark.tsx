export function NexoraMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        className="fill-nx-surface-elevated stroke-nx-border-strong"
        strokeWidth="1.25"
      />
      <path
        d="M9.5 22.5V9.5L22.5 22.5V9.5"
        className="stroke-nx-accent"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
