import Link from "next/link";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="relative z-10 bg-nx-bg-secondary py-12">
      <Container>
        <div className="grid grid-cols-1 gap-8 border-b border-nx-border pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="#top" className="inline-flex items-center gap-2.5">
              <NexoraMark className="size-6" />
              <span className="font-heading text-sm font-semibold tracking-[0.06em] text-nx-text-primary">
                NEXORA
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-nx-text-secondary">
              Adaptive AI Workspace + Prompt Engineering Academy. Working brand
              name; product preview build.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-nx-text-primary">
              Product
            </h2>
            <ul className="space-y-1.5 text-sm text-nx-text-secondary">
              <li>
                <Link href="#how-it-works" className="hover:text-nx-text-primary">
                  How NEXORA Works
                </Link>
              </li>
              <li>
                <Link href="#adaptive-intelligence" className="hover:text-nx-text-primary">
                  Adaptive Intelligence
                </Link>
              </li>
              <li>
                <Link href="#workspace" className="hover:text-nx-text-primary">
                  AI Workspace
                </Link>
              </li>
              <li>
                <Link href="#pricing" className="hover:text-nx-text-primary">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-nx-text-primary">
              Academy
            </h2>
            <ul className="space-y-1.5 text-sm text-nx-text-secondary">
              <li>
                <Link href="#academy" className="hover:text-nx-text-primary">
                  Prompt Engineering Tracks
                </Link>
              </li>
              <li>
                <Link href="#playground" className="hover:text-nx-text-primary">
                  Prompt Playground
                </Link>
              </li>
              <li>
                <Link href="#devices" className="hover:text-nx-text-primary">
                  Responsive Design
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-nx-text-primary">
              Legal & Contact
            </h2>
            <ul className="space-y-1.5 text-sm text-nx-text-secondary">
              <li>
                <Link href="#get-started" className="hover:text-nx-text-primary">
                  Privacy Policy (Placeholder)
                </Link>
              </li>
              <li>
                <Link href="#get-started" className="hover:text-nx-text-primary">
                  Terms of Service (Placeholder)
                </Link>
              </li>
              <li className="font-mono text-xs text-nx-text-secondary">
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
