"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { DemoCustomerSwitcher } from "@/components/dashboard/demo-customer-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: AnimatedIconName;
}

interface NavGroup {
  group: string;
  items: readonly NavItem[];
}

export const CUSTOMER_PORTAL_NAV: readonly NavGroup[] = [
  {
    group: "MAIN",
    items: [
      { id: "overview", label: "Overview", href: "/dashboard/overview", icon: "house" },
      { id: "chat", label: "AI Workspace", href: "/dashboard", icon: "message-circle-more" },
      { id: "projects", label: "Projects", href: "/dashboard/projects", icon: "folder" },
    ],
  },
  {
    group: "CREATE & EXPLORE",
    items: [
      { id: "playground", label: "Prompt Playground", href: "/dashboard/playground", icon: "code-xml" },
      { id: "library", label: "Prompt Library", href: "/dashboard/library", icon: "book-open-text" },
    ],
  },
  {
    group: "LEARN",
    items: [
      { id: "academy", label: "Academy", href: "/dashboard/academy", icon: "graduation-cap" },
      { id: "practice", label: "Practice Lab", href: "/dashboard/practice", icon: "terminal" },
      { id: "achievements", label: "Achievements", href: "/dashboard/achievements", icon: "crown" },
    ],
  },
  {
    group: "ACCOUNT",
    items: [
      { id: "usage", label: "Usage & Credits", href: "/dashboard/usage", icon: "chart-column" },
      { id: "billing", label: "Subscription", href: "/dashboard/billing", icon: "layers" },
      { id: "profile", label: "Profile & Settings", href: "/dashboard/profile", icon: "settings" },
    ],
  },
] as const;

interface CustomerPortalShellProps {
  activeSection: string;
  title: string;
  subtitle: string;
  category: string;
  children: ReactNode;
}

export function CustomerPortalShell({
  activeSection,
  title,
  subtitle,
  category,
  children,
}: CustomerPortalShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileNavOpen]);

  const normalizedActive =
    activeSection === "settings" || activeSection === "security"
      ? "profile"
      : activeSection === "coach"
        ? "practice"
        : activeSection;

  const renderNav = (onNavigate?: () => void) => (
    <nav aria-label="Customer Portal navigation" className="space-y-5 px-3 py-4">
      {CUSTOMER_PORTAL_NAV.map((group) => (
        <div key={group.group} className="space-y-1">
          <p className="px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-nx-text-muted">
            {group.group}
          </p>
          {group.items.map((item) => {
            const isActive = item.id === normalizedActive;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onNavigate}
                data-testid={`portal-nav-${item.id}`}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium transition-colors ${
                  isActive
                    ? "bg-nx-accent/15 text-nx-accent"
                    : "text-nx-text-secondary hover:bg-nx-surface-elevated/70 hover:text-nx-text-primary"
                }`}
              >
                <AnimatedIcon
                  name={item.icon}
                  size={14}
                  animated={false}
                  className={isActive ? "text-nx-accent" : "text-nx-text-muted"}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div
      data-testid="customer-portal-shell"
      className="flex min-h-dvh w-full bg-nx-bg text-nx-text-primary"
    >
      {/* Desktop Portal Sidebar */}
      <aside className="hidden w-[256px] shrink-0 flex-col border-r border-nx-border/75 bg-nx-surface/90 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-nx-border/60 px-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <NexoraMark className="size-7 shrink-0" />
            <div>
              <span className="block font-heading text-[14px] font-semibold tracking-[0.12em]">
                NEXORA
              </span>
              <span className="block text-[10px] text-nx-text-muted">
                Customer Portal
              </span>
            </div>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">{renderNav()}</div>
      </aside>

      {/* Mobile Portal Drawer */}
      {mobileNavOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Customer Portal navigation drawer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
          className="fixed inset-0 z-50 flex bg-black/65 backdrop-blur-sm lg:hidden"
        >
          <aside className="flex h-full w-[270px] flex-col border-r border-nx-border bg-nx-surface shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-nx-border/60 px-4">
              <div className="flex items-center gap-2">
                <NexoraMark className="size-7" />
                <span className="font-heading text-[14px] font-semibold tracking-[0.12em]">
                  NEXORA
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close portal navigation"
                className="cursor-pointer rounded-lg p-1.5 text-nx-text-secondary hover:text-nx-text-primary"
              >
                <AnimatedIcon name="x" size={15} animated={false} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNav(() => setMobileNavOpen(false))}
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-nx-border/65 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open portal navigation"
              data-testid="portal-mobile-nav-btn"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-nx-border-strong/80 bg-nx-surface/80 text-nx-text-primary lg:hidden"
            >
              <AnimatedIcon name="layers" size={15} animated={false} />
            </button>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-nx-accent">
              {category}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/dashboard"
              className="nx-glass-pill hidden h-9 items-center gap-1.5 rounded-full border border-nx-border-strong/80 px-3 text-[11.5px] font-medium text-nx-text-primary hover:border-nx-accent/55 sm:inline-flex"
            >
              <AnimatedIcon name="message-circle-more" size={13} animated={false} className="text-nx-accent" />
              <span>AI Workspace</span>
            </Link>
            <DemoCustomerSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-nx-border/55 pb-5">
              <div>
                <h1 className="font-heading text-2xl font-semibold tracking-tight text-nx-text-primary sm:text-3xl">
                  {title}
                </h1>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-nx-text-secondary">
                  {subtitle}
                </p>
              </div>
              <span className="rounded-full border border-nx-accent/35 bg-nx-accent/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-nx-accent">
                Frontend Demo Mode
              </span>
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
