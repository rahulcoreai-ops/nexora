"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import type {
  ConversationGroup,
  ConversationRecord,
  CustomerUsageSnapshot,
} from "@/lib/dashboard/types";
import { Tooltip } from "@/ui/components/Tooltip";

interface DashboardSidebarProps {
  conversations: ConversationRecord[];
  activeConversationId: string | null;
  usage: CustomerUsageSnapshot | null;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => Promise<void>;
  onTogglePinConversation: (id: string, pinned: boolean) => Promise<void>;
  onArchiveConversation: (id: string) => Promise<void>;
  onDeleteConversation: (id: string) => Promise<void>;
}

const GROUP_ORDER: readonly ConversationGroup[] = [
  "Today",
  "Yesterday",
  "Previous 7 Days",
  "Older",
] as const;

function classifyDate(isoDate: string): ConversationGroup {
  const now = new Date();
  const target = new Date(isoDate);
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfYesterday = startOfToday - 86_400_000;
  const startOf7Days = startOfToday - 7 * 86_400_000;
  const t = target.getTime();
  if (t >= startOfToday) return "Today";
  if (t >= startOfYesterday) return "Yesterday";
  if (t >= startOf7Days) return "Previous 7 Days";
  return "Older";
}

export function DashboardSidebar({
  conversations,
  activeConversationId,
  usage,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onTogglePinConversation,
  onArchiveConversation,
  onDeleteConversation,
}: DashboardSidebarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ConversationRecord | null>(
    null,
  );

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
    }, 140);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    if (!menuOpenId && !deleteTarget) return;
    const onDocClick = () => setMenuOpenId(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpenId(null);
        setDeleteTarget(null);
      }
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpenId, deleteTarget]);

  const filtered = useMemo(() => {
    const base = debouncedQuery
      ? conversations.filter((c) =>
          c.title.toLowerCase().includes(debouncedQuery),
        )
      : conversations;
    return showAll ? base : base.slice(0, 12);
  }, [conversations, debouncedQuery, showAll]);

  const grouped = useMemo(() => {
    const map = new Map<ConversationGroup, ConversationRecord[]>();
    for (const g of GROUP_ORDER) map.set(g, []);
    for (const conv of filtered) {
      const g = classifyDate(conv.updatedAt);
      map.get(g)?.push(conv);
    }
    return map;
  }, [filtered]);

  const usagePct = usage && usage.totalCredits > 0
    ? Math.min(100, Math.round((usage.usedCredits / usage.totalCredits) * 100))
    : 0;
  const ringCircumference = 2 * Math.PI * 19;
  const ringOffset = ringCircumference - (usagePct / 100) * ringCircumference;

  const renderSidebarBody = (isMobileDrawer: boolean) => {
    const isCompact = collapsed && !isMobileDrawer;

    return (
      <div className="flex h-full flex-col bg-nx-surface/95 text-nx-text-primary backdrop-blur-xl">
        {/* Brand Header */}
        <div
          className={`flex items-center ${
            isCompact ? "justify-center px-2 py-4" : "justify-between px-4 py-4"
          }`}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-nx-accent"
            title="NEXORA Home"
          >
            <NexoraMark className="size-8 shrink-0" />
            {!isCompact ? (
              <div className="min-w-0">
                <span className="block font-heading text-[15px] font-semibold tracking-[0.12em] text-nx-text-primary">
                  NEXORA
                </span>
                <span className="block text-[10.5px] text-nx-text-secondary">
                  Adaptive AI Workspace
                </span>
              </div>
            ) : null}
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-nx-border-strong/80 bg-nx-bg-secondary/75 text-nx-text-secondary hover:text-nx-text-primary"
            >
              <AnimatedIcon name="x" size={14} animated={false} />
            </button>
          ) : null}
        </div>

        {/* New Chat Button */}
        <div className={isCompact ? "px-2 pb-3" : "px-4 pb-3"}>
          <button
            type="button"
            data-testid="new-chat-btn"
            onClick={() => {
              onNewChat();
              if (isMobileDrawer) onCloseMobile();
            }}
            title="New Chat"
            aria-label="New Chat"
            className={`inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-nx-accent font-semibold text-nx-accent-contrast shadow-[0_0_24px_-8px_var(--nx-accent-glow)] transition-[background-color,transform] duration-150 hover:bg-nx-accent-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
              isCompact ? "px-0 text-xs" : "px-4 text-[13px]"
            }`}
          >
            <AnimatedIcon name="plus" size={15} animated={false} />
            {!isCompact ? <span>New Chat</span> : null}
          </button>
        </div>

        {/* Search Conversations */}
        {!isCompact ? (
          <div className="px-4 pb-3">
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 text-nx-text-muted"
              >
                <AnimatedIcon name="waypoints" size={14} animated={false} />
              </span>
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search conversations..."
                aria-label="Search conversations"
                className="h-9 w-full rounded-full border border-nx-border-strong/75 bg-nx-bg-secondary/70 pl-9 pr-8 text-[12px] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none"
              />
              {searchInput ? (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-nx-text-muted hover:text-nx-text-primary"
                >
                  <AnimatedIcon name="x" size={12} animated={false} />
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Conversation History */}
        <div className="flex-1 overflow-y-auto px-2.5 py-1">
          {isCompact ? (
            <div className="flex flex-col items-center gap-1.5 py-1">
              {filtered.slice(0, 6).map((conv) => {
                const isActive = conv.id === activeConversationId;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    title={conv.title}
                    aria-label={conv.title}
                    onClick={() => onSelectConversation(conv.id)}
                    className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                      isActive
                        ? "border-nx-accent/70 bg-nx-accent/15 text-nx-accent"
                        : "border-transparent text-nx-text-secondary hover:bg-nx-surface-elevated/80 hover:text-nx-text-primary"
                    }`}
                  >
                    <AnimatedIcon
                      name="message-circle-more"
                      size={15}
                      animated={false}
                    />
                  </button>
                );
              })}
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-3 py-6 text-center text-[11.5px] text-nx-text-muted">
              {debouncedQuery
                ? "No matching conversations."
                : "No conversations yet. Start a new chat below."}
            </div>
          ) : (
            <div className="space-y-3.5">
              {GROUP_ORDER.map((group) => {
                const items = grouped.get(group) ?? [];
                if (items.length === 0) return null;
                return (
                  <div key={group} className="space-y-1">
                    <p className="px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-nx-text-muted">
                      {group}
                    </p>
                    {items.map((conv) => {
                      const isActive = conv.id === activeConversationId;
                      const isMenuOpen = menuOpenId === conv.id;
                      const isRenaming = renamingId === conv.id;

                      return (
                        <div
                          key={conv.id}
                          className={`group relative flex items-center rounded-xl px-2.5 py-1.5 transition-colors ${
                            isActive
                              ? "bg-nx-surface-elevated text-nx-text-primary"
                              : "text-nx-text-secondary hover:bg-nx-surface-elevated/60 hover:text-nx-text-primary"
                          }`}
                        >
                          {isRenaming ? (
                            <form
                              className="flex w-full items-center gap-1"
                              onSubmit={async (e) => {
                                e.preventDefault();
                                if (renameDraft.trim()) {
                                  await onRenameConversation(
                                    conv.id,
                                    renameDraft.trim(),
                                  );
                                }
                                setRenamingId(null);
                              }}
                            >
                              <input
                                type="text"
                                autoFocus
                                value={renameDraft}
                                onChange={(e) => setRenameDraft(e.target.value)}
                                onBlur={() => setRenamingId(null)}
                                aria-label="Rename conversation"
                                className="h-7 w-full rounded-lg border border-nx-accent bg-nx-bg-secondary px-2 text-[12px] text-nx-text-primary focus:outline-none"
                              />
                            </form>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectConversation(conv.id);
                                  if (isMobileDrawer) onCloseMobile();
                                }}
                                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-[12.5px] font-medium"
                              >
                                <AnimatedIcon
                                  name="message-circle-more"
                                  size={13.5}
                                  animated={false}
                                  className={
                                    conv.pinned || isActive
                                      ? "shrink-0 text-nx-accent"
                                      : "shrink-0 text-nx-text-muted"
                                  }
                                />
                                <span className="truncate">{conv.title}</span>
                              </button>

                              <button
                                type="button"
                                aria-label={`Actions for ${conv.title}`}
                                aria-expanded={isMenuOpen}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setMenuOpenId(isMenuOpen ? null : conv.id);
                                }}
                                className="ml-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-nx-text-muted opacity-0 transition-opacity hover:bg-nx-bg-secondary hover:text-nx-text-primary group-hover:opacity-100 focus-visible:opacity-100"
                              >
                                <span aria-hidden="true" className="text-xs leading-none">
                                  •••
                                </span>
                              </button>
                            </>
                          )}

                          {isMenuOpen ? (
                            <div
                              role="menu"
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-2 top-9 z-30 w-36 rounded-xl border border-nx-border-strong bg-nx-surface-elevated p-1 shadow-xl"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setMenuOpenId(null);
                                  onSelectConversation(conv.id);
                                }}
                                className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-left text-[11.5px] text-nx-text-primary hover:bg-nx-surface"
                              >
                                Open
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setMenuOpenId(null);
                                  setRenameDraft(conv.title);
                                  setRenamingId(conv.id);
                                }}
                                className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-left text-[11.5px] text-nx-text-primary hover:bg-nx-surface"
                              >
                                Rename
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={async () => {
                                  setMenuOpenId(null);
                                  await onTogglePinConversation(
                                    conv.id,
                                    !conv.pinned,
                                  );
                                }}
                                className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-left text-[11.5px] text-nx-text-primary hover:bg-nx-surface"
                              >
                                {conv.pinned ? "Unpin" : "Pin"}
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={async () => {
                                  setMenuOpenId(null);
                                  await onArchiveConversation(conv.id);
                                }}
                                className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-left text-[11.5px] text-nx-text-primary hover:bg-nx-surface"
                              >
                                Archive
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setMenuOpenId(null);
                                  setDeleteTarget(conv);
                                }}
                                className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-left text-[11.5px] text-red-400 hover:bg-nx-surface"
                              >
                                Delete
                              </button>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {conversations.length > 12 ? (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="mt-1 inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-[11.5px] font-medium text-nx-accent hover:underline"
                >
                  <span>
                    {showAll
                      ? "Show recent conversations"
                      : "View all conversations"}
                  </span>
                  <AnimatedIcon name="arrow-right" size={12} animated={false} />
                </button>
              ) : null}
            </div>
          )}
        </div>

        {/* Sidebar Footer — AI Usage Card */}
        <div className={isCompact ? "p-2" : "p-3.5"}>
          {isCompact ? (
            <Link
              href="/dashboard/usage"
              title={
                usage
                  ? `AI Usage: ${usage.usedCredits.toLocaleString()} / ${usage.totalCredits.toLocaleString()} credits`
                  : "AI Usage"
              }
              className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-nx-border-strong/75 bg-nx-bg-secondary/75 text-[11px] font-semibold text-nx-accent"
            >
              {usagePct}%
            </Link>
          ) : (
            <div
              data-testid="sidebar-usage-card"
              className="rounded-2xl border border-nx-border-strong/75 bg-nx-bg-secondary/70 p-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="relative flex size-11 shrink-0 items-center justify-center">
                  <svg className="size-11 -rotate-90" viewBox="0 0 44 44">
                    <circle
                      cx="22"
                      cy="22"
                      r="19"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      className="text-nx-border-strong/60"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r="19"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="text-nx-accent transition-[stroke-dashoffset] duration-300"
                    />
                  </svg>
                  <span className="absolute font-mono text-[10.5px] font-semibold text-nx-text-primary">
                    {usage ? `${usagePct}%` : "—"}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-nx-text-primary">
                    AI Usage
                  </p>
                  <p className="mt-0.5 text-[11px] text-nx-text-secondary">
                    {usage
                      ? `${usage.usedCredits.toLocaleString()} / ${usage.totalCredits.toLocaleString()} credits`
                      : "Usage syncing..."}
                  </p>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-nx-border/70">
                    <div
                      className="h-full rounded-full bg-nx-accent transition-[width] duration-300"
                      style={{ width: `${usagePct}%` }}
                    />
                  </div>
                </div>
              </div>

              <Link
                href="/dashboard/billing"
                className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full border border-nx-border-strong/80 bg-nx-surface/80 text-[11.5px] font-semibold text-nx-text-primary transition-colors hover:border-nx-accent/60 hover:text-nx-accent"
              >
                <AnimatedIcon name="sparkles" size={12.5} animated={false} className="text-nx-accent" />
                <span>Upgrade Plan</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        data-testid="dashboard-sidebar"
        data-collapsed={collapsed ? "true" : "false"}
        style={{ width: collapsed ? 72 : 300 }}
        className="relative hidden shrink-0 border-r border-nx-border/80 transition-[width] duration-200 ease-out lg:block xl:w-[320px]"
      >
        {renderSidebarBody(false)}

        <div className="absolute left-full top-[21px] z-40 -translate-x-1/2">
          <Tooltip
            content={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            position="right"
          >
            <button
              type="button"
              data-testid="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className={`inline-flex h-[22px] w-[32px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-nx-border-strong/85 bg-nx-surface/90 shadow-sm backdrop-blur-xl hover:border-nx-accent/65 hover:bg-nx-surface-elevated/95 hover:shadow-[0_0_14px_-4px_var(--nx-accent-glow)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                prefersReducedMotion
                  ? ""
                  : "transition-[background-color,border-color,box-shadow,transform] duration-150 hover:scale-[1.06] active:scale-[0.94]"
              }`}
            >
              <span
                aria-hidden="true"
                data-testid="sidebar-dot-red"
                data-active={collapsed ? "true" : "false"}
                className={`size-1.5 rounded-full ${
                  prefersReducedMotion ? "" : "transition-all duration-150"
                } ${
                  collapsed
                    ? "scale-110 bg-[#E06C6C] shadow-[0_0_8px_rgba(224,108,108,0.65)]"
                    : "scale-95 bg-nx-text-muted/30"
                }`}
              />
              <span
                aria-hidden="true"
                data-testid="sidebar-dot-green"
                data-active={!collapsed ? "true" : "false"}
                className={`size-1.5 rounded-full ${
                  prefersReducedMotion ? "" : "transition-all duration-150"
                } ${
                  !collapsed
                    ? "scale-110 bg-nx-accent shadow-[0_0_8px_var(--nx-accent-glow)]"
                    : "scale-95 bg-nx-text-muted/30"
                }`}
              />
            </button>
          </Tooltip>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            key="dashboard-mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) onCloseMobile();
            }}
            className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={prefersReducedMotion ? false : { x: -300 }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: -300 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              }
              className="h-full w-[300px] max-w-[85vw] border-r border-nx-border-strong"
            >
              {renderSidebarBody(true)}
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete conversation confirmation"
          data-testid="sidebar-delete-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="nx-auth-card-glass w-full max-w-sm rounded-2xl p-5 shadow-2xl">
            <h2 className="font-heading text-[15px] font-semibold text-nx-text-primary">
              Delete conversation?
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-nx-text-secondary">
              This will remove{" "}
              <span className="font-medium text-nx-text-primary">
                &ldquo;{deleteTarget.title}&rdquo;
              </span>{" "}
              from your local workspace history.
            </p>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-full border border-nx-border-strong px-3.5 py-1.5 text-[12px] text-nx-text-secondary hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="sidebar-confirm-delete-btn"
                onClick={async () => {
                  const target = deleteTarget;
                  setDeleteTarget(null);
                  await onDeleteConversation(target.id);
                }}
                className="cursor-pointer rounded-full bg-red-500/90 px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
