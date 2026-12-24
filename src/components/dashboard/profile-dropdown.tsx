"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";

interface ProfileDropdownProps {
  open: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  planLabel: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

interface MenuItem {
  label: string;
  href: string;
  icon: AnimatedIconName;
}

const WORKSPACE_ITEMS: readonly MenuItem[] = [
  { label: "AI Workspace", href: "/dashboard/workspace", icon: "layers" },
  { label: "Prompt Playground", href: "/dashboard/playground", icon: "play" },
  { label: "My Projects", href: "/dashboard/projects", icon: "box" },
  { label: "Prompt Library", href: "/dashboard/library", icon: "book-open" },
];

const LEARNING_ITEMS: readonly MenuItem[] = [
  { label: "Academy", href: "/dashboard/academy", icon: "graduation-cap" },
  { label: "Prompt Coach", href: "/dashboard/coach", icon: "message-circle-more" },
  { label: "My Achievements", href: "/dashboard/achievements", icon: "sparkles" },
];

const ACCOUNT_ITEMS: readonly MenuItem[] = [
  { label: "Usage & Credits", href: "/dashboard/usage", icon: "sliders" },
  { label: "Subscription & Billing", href: "/dashboard/billing", icon: "check" },
  { label: "My Profile", href: "/dashboard/profile", icon: "user-round" },
  { label: "Settings", href: "/dashboard/settings", icon: "settings" },
  { label: "Security", href: "/dashboard/security", icon: "shield-check" },
];

export function ProfileDropdown({
  open,
  onClose,
  userName,
  userEmail,
  planLabel,
  triggerRef,
}: ProfileDropdownProps) {
  const router = useRouter();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const menuRef = useRef<HTMLDivElement>(null);
  const [signingOut, setSigningOut] = useState(false);

  const initial = (userName.trim()[0] || userEmail.trim()[0] || "N").toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        triggerRef.current?.focus();
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open, onClose, triggerRef]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/sign-out", { method: "POST" });
      onClose();
      router.push("/auth/sign-in");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const renderGroup = (items: readonly MenuItem[]) => (
    <div className="space-y-0.5 py-1.5">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          role="menuitem"
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-nx-text-primary transition-colors hover:bg-nx-surface-elevated/85 focus-visible:outline-2 focus-visible:outline-nx-accent"
        >
          <AnimatedIcon
            name={item.icon}
            size={14}
            animated={false}
            className="shrink-0 text-nx-text-secondary"
          />
          <span>{item.label}</span>
        </Link>
      ))}
    </div>
  );

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={menuRef}
          role="menu"
          aria-label="Customer account menu"
          data-testid="dashboard-profile-dropdown"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.17, ease: [0.22, 1, 0.36, 1] }
          }
          className="nx-auth-card-glass absolute right-0 top-12 z-40 w-[268px] max-h-[80dvh] overflow-y-auto rounded-2xl p-2.5 shadow-2xl"
        >
          {/* Profile Header */}
          <div className="flex items-center gap-3 border-b border-nx-border/75 px-2 pb-3 pt-1">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-nx-accent font-heading text-sm font-bold text-nx-accent-contrast">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-nx-text-primary">
                {userName}
              </p>
              <p className="truncate text-[11px] text-nx-text-secondary">
                {userEmail}
              </p>
              <span className="mt-1 inline-flex items-center rounded-full border border-nx-accent/35 bg-nx-accent/15 px-2 py-0.5 text-[10px] font-semibold text-nx-accent">
                {planLabel}
              </span>
            </div>
          </div>

          {/* Section A: Workspace */}
          <div className="border-b border-nx-border/65">
            {renderGroup(WORKSPACE_ITEMS)}
          </div>

          {/* Section B: Learning */}
          <div className="border-b border-nx-border/65">
            {renderGroup(LEARNING_ITEMS)}
          </div>

          {/* Section C: Account */}
          <div className="border-b border-nx-border/65">
            {renderGroup(ACCOUNT_ITEMS)}
          </div>

          {/* Section D: Support & Sign Out */}
          <div className="space-y-0.5 pt-1.5">
            <Link
              href="/dashboard/help"
              role="menuitem"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-nx-text-primary transition-colors hover:bg-nx-surface-elevated/85"
            >
              <AnimatedIcon
                name="message-circle"
                size={14}
                animated={false}
                className="shrink-0 text-nx-text-secondary"
              />
              <span>Help & Support</span>
            </Link>
            <button
              type="button"
              role="menuitem"
              disabled={signingOut}
              onClick={handleSignOut}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-60"
            >
              <AnimatedIcon
                name="arrow-right"
                size={14}
                animated={false}
                className="shrink-0"
              />
              <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
