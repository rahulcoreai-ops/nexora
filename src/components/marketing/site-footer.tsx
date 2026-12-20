import Link from "next/link";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-nx-border/70 bg-nx-bg-secondary py-12">
      <Container>
        <div className="grid grid-cols-1 gap-8 border-b border-nx-border pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/#hero"
              className="inline-flex items-center gap-2.5 rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
            >
              <NexoraMark className="size-6" />
              <span className="font-heading text-sm font-semibold tracking-[0.06em] text-nx-text-primary">
                NEXORA
              </span>
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-nx-text-secondary">
              Adaptive AI Workspace + Prompt Engineering Academy. Working brand
              name; product preview build.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-nx-text-primary">
              Product
            </h2>
            <ul className="space-y-2 text-sm text-nx-text-secondary">
              <li>
                <Link
                  href="/#how-it-works"
                  className="inline-flex items-center rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                >
                  How NEXORA Works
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

          <div className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-nx-text-primary">
              Academy &amp; Creation
            </h2>
            <ul className="space-y-2 text-sm text-nx-text-secondary">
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
                  className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                >
                  <span>Prompt Library</span>
                  <span className="rounded-full border border-nx-accent/35 bg-nx-accent/12 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-nx-accent">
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

          <div className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-nx-text-primary">
              Legal &amp; Contact
            </h2>
            <ul className="space-y-2 text-sm text-nx-text-secondary">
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
              <li className="pt-0.5 font-mono text-xs text-nx-text-secondary">
                Contact: hello@nexora.example
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 pt-6 text-xs text-nx-text-secondary sm:flex-row sm:items-center">
          <p>© 2026 NEXORA. Working brand name — pre-launch web foundation.</p>
          <p className="font-mono text-[11px]">
            Obsidian · Ivory · Muted Chartreuse
          </p>
        </div>
      </Container>
    </footer>
  );
}
