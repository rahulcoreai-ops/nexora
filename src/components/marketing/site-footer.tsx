"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { MotionReveal } from "@/components/motion/reveal";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Container } from "@/components/ui/container";

const CONTACT_EMAIL = "hello@nexora.example";

function YouTubeMark() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="size-4"
    >
      <rect
        x="2.25"
        y="4.25"
        width="15.5"
        height="11.5"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M8.5 7.5L13 10L8.5 12.5V7.5Z" fill="currentColor" />
    </svg>
  );
}

function XBrandMark() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="size-3.5"
    >
      <path
        d="M3.5 3.5L8.7 10.6L3.5 16.5H5.2L9.5 11.7L13.1 16.5H16.5L11 9.1L15.9 3.5H14.2L10.2 8.1L6.9 3.5H3.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SOCIAL_PLACEHOLDERS = [
  { id: "youtube", label: "YouTube" },
  { id: "github", label: "GitHub" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "x", label: "X" },
] as const;

export function SiteFooter() {
  const [emailCopied, setEmailCopied] = useState(false);
  const [socialNotice, setSocialNotice] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterFeedback, setNewsletterFeedback] = useState<string | null>(
    null,
  );

  const handleCopyEmail = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
      }
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1800);
    }
  };

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setNewsletterFeedback("Enter a valid email address to preview.");
      return;
    }
    setNewsletterFeedback(
      "Preview mode — newsletter subscriptions are not yet connected.",
    );
  };

  return (
    <footer className="relative z-10 pb-10 pt-6 sm:pb-12 sm:pt-8">
      <Container>
        <MotionReveal>
        {/* Main Rounded Liquid Glass Container */}
        <div className="nx-footer-glass rounded-[28px] p-6 sm:p-9 lg:rounded-[30px] lg:px-12 lg:py-11">
          {/* Four-Column Information Layout (29% / 22% / 25% / 24%) */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[29fr_22fr_25fr_24fr] lg:gap-7">
            {/* Column 1 — NEXORA Brand Identity */}
            <div className="space-y-4 lg:border-r lg:border-nx-border/75 lg:pr-7">
              <Link
                href="/#hero"
                className="inline-flex items-center gap-3 rounded-lg transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl border border-nx-accent/50 bg-nx-accent/10 shadow-[0_0_18px_-8px_var(--nx-accent-glow)]">
                  <NexoraMark className="size-6" />
                </span>
                <span className="font-heading text-lg font-semibold tracking-[0.06em] text-nx-text-primary">
                  NEXORA
                </span>
              </Link>

              <p className="max-w-[260px] text-[13px] leading-[1.6] text-nx-text-secondary">
                Adaptive AI Workspace + Prompt Engineering Academy. One
                ecosystem to work, learn, create, and grow with AI.
              </p>

              <div className="space-y-1.5">
                <div
                  role="group"
                  aria-label="NEXORA social channels (links pending configuration)"
                  className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap"
                >
                  {SOCIAL_PLACEHOLDERS.map((social) => (
                    <button
                      key={social.id}
                      type="button"
                      aria-disabled="true"
                      aria-label={`${social.label} (link not yet configured)`}
                      onClick={() =>
                        setSocialNotice(
                          `${social.label} link is not yet configured.`,
                        )
                      }
                      className="nx-glass-pill inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-full border border-nx-border-strong/80 text-nx-text-secondary transition-[border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-nx-accent/55 hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                    >
                      {social.id === "youtube" ? <YouTubeMark /> : null}
                      {social.id === "github" ? (
                        <AnimatedIcon name="github" size={15} animated={false} />
                      ) : null}
                      {social.id === "linkedin" ? (
                        <AnimatedIcon
                          name="linkedin"
                          size={15}
                          animated={false}
                        />
                      ) : null}
                      {social.id === "x" ? <XBrandMark /> : null}
                    </button>
                  ))}
                </div>
                {socialNotice ? (
                  <p
                    role="status"
                    aria-live="polite"
                    className="font-mono text-[10.5px] text-nx-text-secondary"
                  >
                    {socialNotice}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Column 2 — Product */}
            <div className="space-y-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-semibold text-nx-text-primary">
                <AnimatedIcon
                  name="layers"
                  size={15}
                  animated={false}
                  className="text-nx-accent"
                />
                <span>Product</span>
              </h2>
              <ul className="space-y-2.5 text-[13.5px] text-nx-text-secondary">
                <li>
                  <Link
                    href="/#how-it-works"
                    className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    <span>How NEXORA Works</span>
                    <AnimatedIcon
                      name="arrow-right"
                      size={13}
                      animated={false}
                      className="text-nx-accent"
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#adaptive-intelligence"
                    className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    Adaptive Intelligence
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#workspace"
                    className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    AI Workspace
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#pricing"
                    className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3 — Academy & Creation */}
            <div className="space-y-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-semibold text-nx-text-primary">
                <AnimatedIcon
                  name="graduation-cap"
                  size={15}
                  animated={false}
                  className="text-nx-accent"
                />
                <span>Academy &amp; Creation</span>
              </h2>
              <ul className="space-y-2.5 text-[13.5px] text-nx-text-secondary">
                <li>
                  <Link
                    href="/#academy"
                    className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    Prompt Engineering Tracks
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#playground"
                    className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    Prompt Playground
                  </Link>
                </li>
                <li>
                  <Link
                    href="/prompt-library"
                    className="nx-footer-library-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-nx-text-primary no-underline transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-nx-accent/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent sm:-ml-2.5"
                  >
                    <span>Prompt Library</span>
                    <span className="rounded-full bg-nx-accent px-2 py-0.5 font-mono text-[10px] font-semibold text-nx-accent-contrast">
                      New
                    </span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#devices"
                    className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    Responsive Design
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4 — Legal & Contact */}
            <div className="space-y-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-semibold text-nx-text-primary">
                <AnimatedIcon
                  name="shield-check"
                  size={15}
                  animated={false}
                  className="text-nx-accent"
                />
                <span>Legal &amp; Contact</span>
              </h2>
              <ul className="space-y-2.5 text-[13.5px] text-nx-text-secondary">
                <li>
                  <Link
                    href="/#get-started"
                    className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    Privacy Policy (Placeholder)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#get-started"
                    className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    Terms of Service (Placeholder)
                  </Link>
                </li>
                <li className="pt-0.5">
                  <div className="nx-glass-pill flex items-center justify-between gap-2 rounded-xl border border-nx-border-strong/80 px-3 py-2">
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <AnimatedIcon
                        name="mail"
                        size={14}
                        animated={false}
                        className="shrink-0 text-nx-accent"
                      />
                      <span className="truncate font-mono text-xs text-nx-text-primary">
                        {CONTACT_EMAIL}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label={
                        emailCopied
                          ? `Copied ${CONTACT_EMAIL}`
                          : `Copy ${CONTACT_EMAIL}`
                      }
                      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-nx-text-secondary transition-colors hover:bg-nx-surface-elevated hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                    >
                      <AnimatedIcon
                        name={emailCopied ? "check" : "copy"}
                        size={13}
                        animated={false}
                        className={emailCopied ? "text-nx-accent" : ""}
                      />
                    </button>
                  </div>
                  {emailCopied ? (
                    <span
                      role="status"
                      aria-live="polite"
                      className="mt-1 block font-mono text-[10.5px] text-nx-accent"
                    >
                      Copied contact email.
                    </span>
                  ) : null}
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter Subscription Panel (Honest Demo Preview) */}
          <div className="nx-footer-newsletter-panel mt-8 rounded-2xl p-4 sm:mt-10 sm:px-6 sm:py-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center lg:gap-6">
              <div className="flex items-start gap-3.5 sm:items-center">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-nx-accent/35 bg-nx-accent/12 text-nx-accent">
                  <AnimatedIcon name="sparkles" size={18} animated={false} />
                </span>
                <div className="space-y-0.5">
                  <h3 className="font-heading text-sm font-semibold text-nx-text-primary sm:text-[15px]">
                    Stay in the loop
                  </h3>
                  <p className="text-xs text-nx-text-secondary">
                    Get product updates, new tracks, and AI tips from NEXORA.
                  </p>
                </div>
              </div>

              <div className="w-full lg:w-auto lg:min-w-[430px]">
                <form
                  onSubmit={handleNewsletterSubmit}
                  noValidate
                  className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
                >
                  <label className="relative flex flex-1 items-center">
                    <span className="sr-only">Email address</span>
                    <AnimatedIcon
                      name="mail"
                      size={15}
                      animated={false}
                      className="pointer-events-none absolute left-3.5 text-nx-text-secondary"
                    />
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterFeedback) setNewsletterFeedback(null);
                      }}
                      placeholder="Enter your email"
                      aria-label="Enter your email"
                      className="h-10 w-full rounded-full border border-nx-border-strong/80 bg-nx-bg/65 pl-9 pr-4 text-xs text-nx-text-primary placeholder:text-nx-text-secondary/75 focus:border-nx-accent focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-nx-accent px-5 text-xs font-semibold text-nx-accent-contrast transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                  >
                    <span>Subscribe</span>
                    <AnimatedIcon
                      name="arrow-right"
                      size={14}
                      animated={false}
                    />
                  </button>
                </form>

                {newsletterFeedback ? (
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-1.5 font-mono text-[11px] text-nx-text-secondary"
                  >
                    {newsletterFeedback}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Brand Palette Row */}
        <div className="mt-5 flex flex-col justify-between gap-3 px-2 text-xs text-nx-text-secondary sm:flex-row sm:items-center">
          <p>© 2026 NEXORA. Working brand name — pre-launch web foundation.</p>
          <p className="inline-flex items-center gap-2 font-mono text-[11px]">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-nx-accent"
            />
            <span>Obsidian · Ivory · Muted Chartreuse</span>
          </p>
        </div>
        </MotionReveal>
      </Container>
    </footer>
  );
}
