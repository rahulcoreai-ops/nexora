"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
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
  const [restoreSearchFocusEl, setRestoreSearchFocusEl] =
    useState<HTMLElement | null>(null);
  const drawerId = useId();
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

  const closeDrawer = () => {
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 pt-3 sm:pt-4">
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
            {SITE_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-nx-text-secondary transition-colors hover:bg-nx-surface-elevated/70 hover:text-nx-text-primary"
              >
                <span>{item.label}</span>
                {item.label === "Product" ? (
                  <AnimatedIcon
                    name="chevron-down"
                    size={13}
                    animated={false}
                    className="opacity-70"
                  />
                ) : null}
              </Link>
            ))}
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
                className="nx-glass-pill rounded-full px-4.5"
              >
                Sign In
              </ButtonLink>
              <ButtonLink
                href="#get-started"
                variant="primary"
                size="sm"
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
                      onClick={closeDrawer}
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
                    onClick={closeDrawer}
                    className="nx-glass-pill w-full rounded-full"
                  >
                    Sign In
                  </ButtonLink>
                  <ButtonLink
                    href="#get-started"
                    variant="primary"
                    size="md"
                    onClick={closeDrawer}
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
