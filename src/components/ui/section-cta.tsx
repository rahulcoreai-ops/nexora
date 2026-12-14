import { AnimatedIcon } from "@/components/ui/animated-icon";
import { ButtonLink } from "@/components/ui/button";

interface SectionCTAProps {
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionCTA({
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  align = "left",
  className = "",
}: SectionCTAProps) {
  const alignClass = align === "center" ? "justify-center" : "justify-start";

  return (
    <div className={`flex flex-wrap items-center gap-3 ${alignClass} ${className}`.trim()}>
      <ButtonLink href={primaryHref} variant="primary" size="lg">
        <span>{primaryLabel}</span>
        <AnimatedIcon name="arrow-up-right" size={16} />
      </ButtonLink>
      {secondaryLabel && secondaryHref ? (
        <ButtonLink href={secondaryHref} variant="secondary" size="lg">
          <span>{secondaryLabel}</span>
          <AnimatedIcon name="arrow-right" size={16} />
        </ButtonLink>
      ) : null}
    </div>
  );
}
