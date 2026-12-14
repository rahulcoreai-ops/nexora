import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  heading: string;
  description?: string;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  id?: string;
  children?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  heading,
  description,
  align = "left",
  as: HeadingTag = "h2",
  id,
  children,
}: SectionHeadingProps) {
  const alignClasses =
    align === "center" ? "mx-auto text-center items-center" : "text-left items-start";

  const headingSize =
    HeadingTag === "h1"
      ? "text-3xl sm:text-4xl lg:text-5xl"
      : HeadingTag === "h2"
        ? "text-2xl sm:text-3xl lg:text-[2.125rem]"
        : "text-xl sm:text-2xl";

  return (
    <div className={`flex max-w-2xl flex-col gap-3 ${alignClasses}`}>
      {eyebrow ? (
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-nx-accent">
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag
        id={id}
        className={`font-heading font-semibold tracking-tight text-nx-text-primary leading-[1.14] text-balance ${headingSize}`}
      >
        {heading}
      </HeadingTag>
      {description ? (
        <p className="text-base leading-relaxed text-nx-text-secondary sm:text-[1.0625rem]">
          {description}
        </p>
      ) : null}
      {children}
    </div>
  );
}
