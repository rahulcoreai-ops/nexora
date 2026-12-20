"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { MenuIcon } from "@animateicons/react/lucide/menu-icon";
import { XIcon } from "@animateicons/react/lucide/x-icon";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { WorkspaceSearchDialog } from "@/components/layout/workspace-search-dialog";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { ButtonLink } from "@/components/ui/button";
import { GlassSurface } from "@/components/ui/glass-surface";
import { SITE_NAV_ITEMS } from "@/config/site";

export function NavigationMenu() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeNavHref, setActiveNavHref] = useState<string | null>(null);
  const [restoreSearchFocusEl, setRestoreSearchFocusEl] =
    useState<HTMLElement | null>(null);
  const drawerId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleGlobalShortcut = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        if (!searchOpen) {
          const active =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : searchButtonRef.current;
          setRestoreSearchFocusEl(active);
          setSearchOpen(true);
        } else {
          setSearchOpen(false);
        }
      }
    };

    window.addEventListener("keydown", handleGlobalShortcut);
    return () => window.removeEventListener("keydown", handleGlobalShortcut);
  }, [searchOpen]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (typeof document === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }
    const visibleMap = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) {
            visibleMap.set(href, entry.intersectionRatio);
          } else {
            visibleMap.delete(href);
          }
        }
        let bestHref: string | null = null;
        let bestRatio = 0;
        for (const [href, ratio] of visibleMap.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestHref = href;
          }
        }
        setActiveNavHref(bestHref);
      },
      { threshold: [0.15, 0.35, 0.55] },
    );

    const observedIds = [
      ...SITE_NAV_ITEMS.map((item) => item.href.replace(/^#/, "")),
      "get-started",
    ];

    for (const id of observedIds) {
      const target = document.getElementById(id);
      if (target) io.observe(target);
    }

    const syncFromHash = () => {
      const hash = window.location.hash;
      if (!hash) {
        setActiveNavHref(null);
        return;
      }
      setActiveNavHref(hash);
      const target = document.getElementById(hash.slice(1));
      if (target) {
        const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 78;
        const clearance = Math.max(96, Math.round(headerHeight + 18));
        const destinationTop = Math.max(
          0,
          Math.round(target.getBoundingClientRect().top + window.scrollY - clearance),
        );
        window.scrollTo({ top: destinationTop, behavior: "auto" });
      }
    };

    window.addEventListener("popstate", syncFromHash);
    window.addEventListener("hashchange", syncFromHash);

    return () => {
      io.disconnect();
      window.removeEventListener("popstate", syncFromHash);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, []);

  const closeDrawer = () => {
    setOpen(false);
  };

  const handleAnchorNavigation = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
    closeMobileDrawer = false,
  ) => {
    if (!href.startsWith("#")) return;
    if (closeMobileDrawer) {
      setOpen(false);
    }
    if (typeof window === "undefined" || typeof document === "undefined") return;

    const targetId = href.slice(1);
    const targetEl = document.getElementById(targetId);
    if (!targetEl) {
      event.preventDefault();
      window.location.assign(`/${href}`);
      return;
    }

    event.preventDefault();
    setActiveNavHref(href);

    try {
      window.history.pushState(null, "", href);
    } catch {
      // Ignore history restriction in non-standard contexts
    }

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scrollToSection = () => {
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 78;
      const clearance = Math.max(96, Math.round(headerHeight + 18));
      const destinationTop = Math.max(
        0,
        Math.round(targetEl.getBoundingClientRect().top + window.scrollY - clearance),
      );
      window.scrollTo({
        top: destinationTop,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    };

    if (closeMobileDrawer) {
      window.requestAnimationFrame(scrollToSection);
    } else {
      scrollToSection();
    }
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-40 pt-3 sm:pt-4">
      <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <GlassSurface
          variant="nav"
          as="div"
          className="flex items-center justify-between gap-4 rounded-2xl px-4 py-2 sm:px-6 lg:min-h-[62px] lg:rounded-full lg:px-7 lg:py-2.5"
        >
          <div className="flex items-center gap-5">
            <Link
              href="#top"
              className="inline-flex shrink-0 items-center gap-3 rounded-full py-1 pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
            >
              <NexoraMark className="size-7 sm:size-8" />
              <span className="font-heading text-sm font-semibold tracking-[0.09em] text-nx-text-primary sm:text-base">
                NEXORA
              </span>
            </Link>
            <span
              aria-hidden="true"
              className="hidden h-6 w-px bg-nx-border-strong lg:block"
            />
          </div>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-2 lg:flex xl:gap-5"
          >
            {SITE_NAV_ITEMS.map((item) => {
              const isActive = activeNavHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchorNavigation(e, item.href)}
                  aria-current={isActive ? "location" : undefined}
                  className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-nx-accent/12 text-nx-accent shadow-[0_0_20px_-8px_var(--nx-accent-glow)]"
                      : "text-nx-text-secondary hover:bg-nx-surface-elevated/70 hover:text-nx-text-primary"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.label === "Product" || item.label === "Academy" ? (
                    <AnimatedIcon
                      name="chevron-down"
                      size={13}
                      animated={false}
                      className={isActive ? "text-nx-accent opacity-90" : "opacity-70"}
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              ref={searchButtonRef}
              type="button"
              onClick={() => {
                setRestoreSearchFocusEl(searchButtonRef.current);
                setSearchOpen(true);
              }}
              aria-label="Search workspace and prompts"
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              aria-keyshortcuts="Meta+k Control+k"
              className="nx-glass-pill hidden size-9 items-center justify-center rounded-full text-nx-text-secondary transition-colors hover:border-nx-border-strong hover:text-nx-text-primary lg:inline-flex"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="size-4"
              >
                <circle
                  cx="8.75"
                  cy="8.75"
                  r="5.25"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M12.75 12.75L16.5 16.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <ThemeToggle />

            <div className="hidden items-center gap-2.5 lg:flex">
              <ButtonLink
                href="#get-started"
                variant="secondary"
                size="sm"
                onClick={(e) => handleAnchorNavigation(e, "#get-started")}
                className="nx-glass-pill rounded-full px-4.5"
              >
                Sign In
              </ButtonLink>
              <ButtonLink
                href="#get-started"
                variant="primary"
                size="sm"
                onClick={(e) => handleAnchorNavigation(e, "#get-started")}
                className="nx-accent-glow rounded-full px-5 font-semibold"
              >
                <span>Start for Free</span>
                <AnimatedIcon name="arrow-up-right" size={14} />
              </ButtonLink>
            </div>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-controls={drawerId}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              className="nx-glass-pill inline-flex min-h-9 min-w-9 items-center justify-center rounded-full text-nx-text-primary transition-colors hover:border-nx-border-strong lg:hidden"
            >
              <span aria-hidden="true" className="inline-flex items-center">
                {open ? (
                  <XIcon size={17} color="currentColor" />
                ) : (
                  <MenuIcon size={17} color="currentColor" />
                )}
              </span>
            </button>
          </div>
        </GlassSurface>

        {open ? (
          <div className="mt-2 lg:hidden">
            <div
              aria-hidden="true"
              onClick={closeDrawer}
              className="fixed inset-0 z-30 bg-black/50"
            />
            <GlassSurface
              variant="nav"
              as="div"
              className="relative z-40 rounded-2xl p-4"
            >
              <div
                id={drawerId}
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between border-b border-nx-border pb-2.5">
                  <span className="font-mono text-xs uppercase tracking-wider text-nx-text-secondary">
                    Navigation
                  </span>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      triggerRef.current?.focus();
                    }}
                    aria-label="Close navigation menu"
                    className="nx-glass-pill inline-flex min-h-9 min-w-9 items-center justify-center rounded-full text-nx-text-primary"
                  >
                    <XIcon size={16} color="currentColor" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Mobile" className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      setRestoreSearchFocusEl(triggerRef.current);
                      setSearchOpen(true);
                    }}
                    className="mb-1 flex items-center justify-between rounded-xl border border-nx-border bg-nx-bg-secondary/75 px-3 py-2.5 text-left text-sm font-medium text-nx-text-primary transition-colors hover:border-nx-accent/50"
                  >
                    <span>Search workspace &amp; prompts</span>
                    <span className="font-mono text-[10px] text-nx-text-secondary">
                      ⌘K
                    </span>
                  </button>
                  {SITE_NAV_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={(e) => handleAnchorNavigation(e, item.href, true)}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium text-nx-text-primary transition-colors hover:bg-nx-surface-elevated/80"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>

                <div className="grid grid-cols-1 gap-2 border-t border-nx-border pt-3 sm:grid-cols-2">
                  <ButtonLink
                    href="#get-started"
                    variant="secondary"
                    size="md"
                    onClick={(e) => handleAnchorNavigation(e, "#get-started", true)}
                    className="nx-glass-pill w-full rounded-full"
                  >
                    Sign In
                  </ButtonLink>
                  <ButtonLink
                    href="#get-started"
                    variant="primary"
                    size="md"
                    onClick={(e) => handleAnchorNavigation(e, "#get-started", true)}
                    className="nx-accent-glow w-full rounded-full"
                  >
                    <span>Start for Free</span>
                    <AnimatedIcon name="arrow-up-right" size={14} />
                  </ButtonLink>
                </div>
              </div>
            </GlassSurface>
          </div>
        ) : null}
      </div>

      <WorkspaceSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        restoreFocusTo={restoreSearchFocusEl}
      />
    </header>
  );
}
