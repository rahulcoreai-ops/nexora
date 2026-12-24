"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { MenuIcon } from "@animateicons/react/lucide/menu-icon";
import { XIcon } from "@animateicons/react/lucide/x-icon";
import { useAuthModal } from "@/components/auth/auth-modal-provider";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { AcademyMegaMenu } from "@/components/layout/academy-mega-menu";
import { MegaMenuContainer } from "@/components/layout/mega-menu-container";
import { ProductMegaMenu } from "@/components/layout/product-mega-menu";
import { WorkspaceSearchDialog } from "@/components/layout/workspace-search-dialog";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { ButtonLink } from "@/components/ui/button";
import { GlassSurface } from "@/components/ui/glass-surface";
import { ACADEMY_TIERS, SITE_NAV_ITEMS } from "@/config/site";

type MegaMenuKey = "product" | "academy";

export function NavigationMenu() {
  const { openAuthModal } = useAuthModal();
  const [open, setOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<MegaMenuKey | null>(null);
  const [pointerLeftPx, setPointerLeftPx] = useState<number | null>(null);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<MegaMenuKey | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeNavHref, setActiveNavHref] = useState<string | null>(null);
  const [restoreSearchFocusEl, setRestoreSearchFocusEl] =
    useState<HTMLElement | null>(null);
  const drawerId = useId();
  const megaMenuId = useId();
  const mobileProductId = useId();
  const mobileAcademyId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const productMenuBtnRef = useRef<HTMLButtonElement>(null);
  const academyMenuBtnRef = useRef<HTMLButtonElement>(null);
  const productPillRef = useRef<HTMLDivElement>(null);
  const academyPillRef = useRef<HTMLDivElement>(null);
  const closeMenuTimerRef = useRef<number | null>(null);
  const openedByHoverRef = useRef<{ key: MegaMenuKey; at: number } | null>(null);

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

  const clearCloseTimer = () => {
    if (closeMenuTimerRef.current !== null) {
      window.clearTimeout(closeMenuTimerRef.current);
      closeMenuTimerRef.current = null;
    }
  };

  const updateCaretForMenu = (key: MegaMenuKey) => {
    if (typeof window === "undefined") return;
    const pillEl = key === "product" ? productPillRef.current : academyPillRef.current;
    if (!pillEl) return;
    const rect = pillEl.getBoundingClientRect();
    const containerWidth = Math.min(1160, Math.max(320, window.innerWidth - 64));
    const containerLeft = (window.innerWidth - containerWidth) / 2;
    const center = rect.left + rect.width / 2 - containerLeft;
    setPointerLeftPx(Math.max(48, Math.min(containerWidth - 48, Math.round(center))));
  };

  const openMegaMenu = (key: MegaMenuKey, viaHover = false) => {
    clearCloseTimer();
    updateCaretForMenu(key);
    if (viaHover && activeMegaMenu !== key) {
      openedByHoverRef.current = { key, at: Date.now() };
    }
    setActiveMegaMenu(key);
  };

  const scheduleCloseMegaMenu = () => {
    clearCloseTimer();
    closeMenuTimerRef.current = window.setTimeout(() => {
      openedByHoverRef.current = null;
      setActiveMegaMenu(null);
    }, 140);
  };

  const toggleMegaMenu = (key: MegaMenuKey) => {
    clearCloseTimer();
    if (activeMegaMenu === key) {
      const recentHover = openedByHoverRef.current;
      openedByHoverRef.current = null;
      if (recentHover && recentHover.key === key && Date.now() - recentHover.at < 450) {
        return;
      }
      setActiveMegaMenu(null);
      return;
    }
    openedByHoverRef.current = null;
    updateCaretForMenu(key);
    setActiveMegaMenu(key);
  };

  useEffect(() => {
    if (!activeMegaMenu) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const current = activeMegaMenu;
        setActiveMegaMenu(null);
        if (current === "product") {
          productMenuBtnRef.current?.focus();
        } else {
          academyMenuBtnRef.current?.focus();
        }
      }
    };

    const handlePointerDown = (event: globalThis.MouseEvent) => {
      const target = event.target as Node | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setActiveMegaMenu(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [activeMegaMenu]);

  useEffect(() => () => clearCloseTimer(), []);

  const closeDrawer = () => {
    setOpen(false);
  };

  const handleAnchorNavigation = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
    closeMobileDrawer = false,
  ) => {
    setActiveMegaMenu(null);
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
              const menuKey: MegaMenuKey | null =
                item.label === "Product"
                  ? "product"
                  : item.label === "Academy"
                    ? "academy"
                    : null;

              if (menuKey) {
                const isMenuOpen = activeMegaMenu === menuKey;
                return (
                  <div
                    key={item.href}
                    ref={menuKey === "product" ? productPillRef : academyPillRef}
                    onMouseEnter={() => openMegaMenu(menuKey, true)}
                    onMouseLeave={scheduleCloseMegaMenu}
                    className={`inline-flex items-center rounded-full transition-colors ${
                      isMenuOpen || isActive
                        ? "bg-nx-accent/14 text-nx-accent shadow-[0_0_20px_-8px_var(--nx-accent-glow)]"
                        : "text-nx-text-secondary hover:bg-nx-surface-elevated/70 hover:text-nx-text-primary"
                    }`}
                  >
                    <Link
                      href={item.href}
                      onClick={(e) => handleAnchorNavigation(e, item.href)}
                      aria-current={isActive ? "location" : undefined}
                      className="rounded-l-full py-2 pl-3.5 pr-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                    >
                      {item.label}
                    </Link>
                    <button
                      ref={menuKey === "product" ? productMenuBtnRef : academyMenuBtnRef}
                      type="button"
                      aria-expanded={isMenuOpen}
                      aria-controls={megaMenuId}
                      aria-label={`${item.label} menu`}
                      onClick={() => toggleMegaMenu(menuKey)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown" && !isMenuOpen) {
                          e.preventDefault();
                          openMegaMenu(menuKey);
                        }
                      }}
                      className="inline-flex cursor-pointer items-center rounded-r-full py-2 pl-1 pr-3 text-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                    >
                      <AnimatedIcon
                        name="chevron-down"
                        size={13}
                        animated={false}
                        className={`transition-transform duration-200 ${
                          isMenuOpen
                            ? "rotate-180 text-nx-accent"
                            : isActive
                              ? "text-nx-accent opacity-90"
                              : "opacity-70"
                        }`}
                      />
                    </button>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={scheduleCloseMegaMenu}
                  onClick={(e) => handleAnchorNavigation(e, item.href)}
                  aria-current={isActive ? "location" : undefined}
                  className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-nx-accent/12 text-nx-accent shadow-[0_0_20px_-8px_var(--nx-accent-glow)]"
                      : "text-nx-text-secondary hover:bg-nx-surface-elevated/70 hover:text-nx-text-primary"
                  }`}
                >
                  <span>{item.label}</span>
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
                href="/auth/sign-in"
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveMegaMenu(null);
                  openAuthModal({ mode: "sign-in" });
                }}
                className="nx-glass-pill rounded-full px-4.5"
              >
                Sign In
              </ButtonLink>
              <ButtonLink
                href="/auth/sign-up"
                variant="primary"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveMegaMenu(null);
                  openAuthModal({ mode: "sign-up" });
                }}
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
                  {SITE_NAV_ITEMS.map((item) => {
                    if (item.label === "Product") {
                      const isExpanded = expandedMobileGroup === "product";
                      return (
                        <div key={item.href} className="rounded-xl border border-nx-border/60 bg-nx-surface/40">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-controls={mobileProductId}
                            onClick={() =>
                              setExpandedMobileGroup(isExpanded ? null : "product")
                            }
                            className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium text-nx-text-primary"
                          >
                            <span>Product</span>
                            <AnimatedIcon
                              name="chevron-down"
                              size={14}
                              animated={false}
                              className={`transition-transform duration-200 ${
                                isExpanded ? "rotate-180 text-nx-accent" : "text-nx-text-secondary"
                              }`}
                            />
                          </button>
                          {isExpanded ? (
                            <div
                              id={mobileProductId}
                              className="space-y-1 border-t border-nx-border/60 px-2 py-2"
                            >
                              {[
                                { label: "AI Workspace", href: "#workspace" },
                                { label: "Prompt Coach", href: "#adaptive-intelligence" },
                                { label: "Prompt Library", href: "/prompt-library", isRoute: true },
                                { label: "Projects & Memory", href: "#adaptive-intelligence" },
                                { label: "Prompt Playground", href: "#playground" },
                              ].map((entry) => (
                                <Link
                                  key={entry.label}
                                  href={entry.href}
                                  onClick={(e) => {
                                    if (entry.isRoute) {
                                      closeDrawer();
                                      return;
                                    }
                                    handleAnchorNavigation(e, entry.href, true);
                                  }}
                                  className="block rounded-lg px-2.5 py-2 text-xs font-medium text-nx-text-secondary transition-colors hover:bg-nx-surface-elevated/80 hover:text-nx-text-primary"
                                >
                                  {entry.label}
                                </Link>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      );
                    }

                    if (item.label === "Academy") {
                      const isExpanded = expandedMobileGroup === "academy";
                      return (
                        <div key={item.href} className="rounded-xl border border-nx-border/60 bg-nx-surface/40">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-controls={mobileAcademyId}
                            onClick={() =>
                              setExpandedMobileGroup(isExpanded ? null : "academy")
                            }
                            className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium text-nx-text-primary"
                          >
                            <span>Academy</span>
                            <AnimatedIcon
                              name="chevron-down"
                              size={14}
                              animated={false}
                              className={`transition-transform duration-200 ${
                                isExpanded ? "rotate-180 text-nx-accent" : "text-nx-text-secondary"
                              }`}
                            />
                          </button>
                          {isExpanded ? (
                            <div
                              id={mobileAcademyId}
                              className="space-y-1 border-t border-nx-border/60 px-2 py-2"
                            >
                              {ACADEMY_TIERS.map((tier, idx) => (
                                <Link
                                  key={tier.id}
                                  href="#academy"
                                  onClick={(e) => handleAnchorNavigation(e, "#academy", true)}
                                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-nx-text-secondary transition-colors hover:bg-nx-surface-elevated/80 hover:text-nx-text-primary"
                                >
                                  <span className="font-mono text-[10px] text-nx-accent">
                                    0{idx + 1}
                                  </span>
                                  <span>{tier.level}</span>
                                </Link>
                              ))}
                              <Link
                                href="/prompt-library"
                                onClick={closeDrawer}
                                className="block rounded-lg px-2.5 py-1.5 text-xs font-semibold text-nx-accent transition-colors hover:bg-nx-accent/10"
                              >
                                Prompt Library ↗
                              </Link>
                            </div>
                          ) : null}
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={(e) => handleAnchorNavigation(e, item.href, true)}
                        className="rounded-xl px-3 py-2.5 text-sm font-medium text-nx-text-primary transition-colors hover:bg-nx-surface-elevated/80"
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="grid grid-cols-1 gap-2 border-t border-nx-border pt-3 sm:grid-cols-2">
                  <ButtonLink
                    href="/auth/sign-in"
                    variant="secondary"
                    size="md"
                    onClick={(e) => {
                      e.preventDefault();
                      closeDrawer();
                      openAuthModal({ mode: "sign-in" });
                    }}
                    className="nx-glass-pill w-full rounded-full"
                  >
                    Sign In
                  </ButtonLink>
                  <ButtonLink
                    href="/auth/sign-up"
                    variant="primary"
                    size="md"
                    onClick={(e) => {
                      e.preventDefault();
                      closeDrawer();
                      openAuthModal({ mode: "sign-up" });
                    }}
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

      <MegaMenuContainer
        activeMenu={activeMegaMenu}
        menuId={megaMenuId}
        label={
          activeMegaMenu === "product"
            ? "Product mega menu"
            : "Academy mega menu"
        }
        pointerLeftPx={pointerLeftPx}
        onMouseEnter={clearCloseTimer}
        onMouseLeave={scheduleCloseMegaMenu}
      >
        {activeMegaMenu === "product" ? (
          <ProductMegaMenu
            onNavigateAnchor={(e, href) => handleAnchorNavigation(e, href)}
            onNavigateRoute={() => setActiveMegaMenu(null)}
          />
        ) : activeMegaMenu === "academy" ? (
          <AcademyMegaMenu
            onNavigateAnchor={(e, href) => handleAnchorNavigation(e, href)}
            onNavigateRoute={() => setActiveMegaMenu(null)}
          />
        ) : null}
      </MegaMenuContainer>

      <WorkspaceSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        restoreFocusTo={restoreSearchFocusEl}
      />
    </header>
  );
}
