"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { DemoCustomerSwitcher } from "@/components/dashboard/demo-customer-switcher";
import { ProfileDropdown } from "@/components/dashboard/profile-dropdown";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import {
  DASHBOARD_MODELS,
  DASHBOARD_WORKSPACES,
} from "@/lib/dashboard/types";
import type { DemoNotification } from "@/lib/demo/demo-data-types";

interface DashboardHeaderProps {
  userName: string;
  userEmail: string;
  planLabel: string;
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  onOpenMobileSidebar: () => void;
  notifications?: DemoNotification[];
  onMarkNotificationRead?: (id: string) => void;
  rightPanelOpen?: boolean;
  onToggleRightPanel?: () => void;
  aiMode?: "demo" | "live";
  onToggleAiMode?: () => void;
}

export function DashboardHeader({
  userName,
  userEmail,
  planLabel,
  selectedModelId,
  onSelectModel,
  onOpenMobileSidebar,
  notifications = [],
  onMarkNotificationRead,
  rightPanelOpen = false,
  onToggleRightPanel,
  aiMode = "demo",
  onToggleAiMode,
}: DashboardHeaderProps) {
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const avatarBtnRef = useRef<HTMLButtonElement>(null);

  const activeModel =
    DASHBOARD_MODELS.find((m) => m.id === selectedModelId) ?? DASHBOARD_MODELS[0];
  const initial = (userName.trim()[0] || userEmail.trim()[0] || "N").toUpperCase();

  return (
    <header className="relative z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-nx-border/65 px-4 sm:px-6">
      {/* Left: Mobile Sidebar Trigger + Workspace Selector */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          data-testid="mobile-sidebar-trigger"
          onClick={onOpenMobileSidebar}
          aria-label="Open conversation sidebar"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-nx-border-strong/80 bg-nx-surface/80 text-nx-text-primary lg:hidden"
        >
          <AnimatedIcon name="layers" size={16} animated={false} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setWorkspaceOpen((v) => !v);
              setModelOpen(false);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            aria-expanded={workspaceOpen}
            className="nx-glass-pill inline-flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-nx-border-strong/80 px-3.5 text-[12.5px] font-medium text-nx-text-primary transition-colors hover:border-nx-accent/55"
          >
            <AnimatedIcon
              name="layers"
              size={14}
              animated={false}
              className="text-nx-accent"
            />
            <span>AI Workspace</span>
            <AnimatedIcon
              name="chevron-down"
              size={13}
              animated={false}
              className="text-nx-text-secondary"
            />
          </button>

          {workspaceOpen ? (
            <div
              role="menu"
              className="nx-auth-card-glass absolute left-0 top-11 z-40 w-52 rounded-2xl p-1.5 shadow-xl"
            >
              {DASHBOARD_WORKSPACES.map((ws) => (
                <Link
                  key={ws.id}
                  href={ws.href}
                  role="menuitem"
                  onClick={() => setWorkspaceOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-medium text-nx-text-primary hover:bg-nx-surface-elevated"
                >
                  <span>{ws.label}</span>
                  <AnimatedIcon
                    name="arrow-up-right"
                    size={13}
                    animated={false}
                    className="text-nx-text-muted"
                  />
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Right: Model Selector, Notifications, Theme Toggle, Profile Avatar */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="relative hidden sm:block">
          <button
            type="button"
            data-testid="header-model-selector"
            onClick={() => {
              setModelOpen((v) => !v);
              setWorkspaceOpen(false);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            aria-expanded={modelOpen}
            className="nx-glass-pill inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-nx-border-strong/80 px-3.5 text-[12px] font-medium text-nx-text-primary transition-colors hover:border-nx-accent/55"
          >
            <AnimatedIcon
              name="sparkles"
              size={13.5}
              animated={false}
              className="text-nx-accent"
            />
            <span>{activeModel.label}</span>
            <AnimatedIcon
              name="chevron-down"
              size={13}
              animated={false}
              className="text-nx-text-secondary"
            />
          </button>

          {modelOpen ? (
            <div
              role="menu"
              className="nx-auth-card-glass absolute right-0 top-11 z-40 w-60 rounded-2xl p-1.5 shadow-xl"
            >
              {DASHBOARD_MODELS.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectModel(model.id);
                    setModelOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] text-nx-text-primary hover:bg-nx-surface-elevated"
                >
                  <span className="font-medium">{model.label}</span>
                  <span className="rounded-full border border-nx-border-strong px-2 py-0.5 text-[10px] text-nx-text-secondary">
                    {model.badge}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Dev-Only Demo Customer Switcher */}
        <DemoCustomerSwitcher />

        {onToggleAiMode ? (
          <button
            type="button"
            onClick={onToggleAiMode}
            data-testid="ai-mode-toggle"
            aria-label={`Switch AI runtime mode (current: ${aiMode === "live" ? "Live AI" : "Demo Mode"})`}
            className={`nx-glass-pill hidden h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-medium transition-colors md:inline-flex ${
              aiMode === "live"
                ? "border-nx-accent/65 bg-nx-accent/12 text-nx-accent"
                : "border-nx-border-strong/80 text-nx-text-secondary hover:text-nx-text-primary"
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${
                aiMode === "live" ? "bg-nx-accent" : "bg-nx-text-muted"
              }`}
            />
            <span>{aiMode === "live" ? "Live AI" : "Demo Mode"}</span>
          </button>
        ) : null}

        {onToggleRightPanel ? (
          <button
            type="button"
            onClick={onToggleRightPanel}
            aria-expanded={rightPanelOpen}
            aria-label="Toggle Workspace Context panel"
            data-testid="toggle-right-panel-btn"
            className={`nx-glass-pill hidden h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-[11.5px] font-medium transition-colors sm:inline-flex ${
              rightPanelOpen
                ? "border-nx-accent/55 text-nx-accent"
                : "border-nx-border-strong/80 text-nx-text-secondary hover:text-nx-text-primary"
            }`}
          >
            <AnimatedIcon name="layers" size={13} animated={false} />
            <span className="hidden xl:inline">Context</span>
          </button>
        ) : null}

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen((v) => !v);
              setModelOpen(false);
              setWorkspaceOpen(false);
              setProfileOpen(false);
            }}
            className="nx-glass-pill relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-nx-border-strong/80 text-nx-text-secondary transition-colors hover:border-nx-accent/55 hover:text-nx-text-primary"
          >
            <AnimatedIcon name="sparkles" size={14} animated={false} />
            {notifications.some((n) => !n.read) ? (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 size-2 rounded-full bg-nx-accent"
              />
            ) : null}
          </button>
          {notifOpen ? (
            <div
              data-testid="dashboard-notifications-popover"
              className="nx-auth-card-glass absolute right-0 top-11 z-40 max-h-80 w-72 overflow-y-auto rounded-2xl p-3 text-[12px] shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-nx-border/60 pb-2">
                <p className="font-semibold text-nx-text-primary">Notifications</p>
                <span className="font-mono text-[10px] text-nx-accent">
                  {notifications.filter((n) => !n.read).length} unread
                </span>
              </div>
              {notifications.length === 0 ? (
                <p className="mt-2.5 text-nx-text-secondary">
                  No new notifications. Workspace activity and prompt updates will
                  appear here.
                </p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onMarkNotificationRead?.(item.id)}
                      className={`w-full cursor-pointer rounded-xl border p-2 text-left transition-colors ${
                        item.read
                          ? "border-transparent bg-nx-bg-secondary/40 text-nx-text-secondary"
                          : "border-nx-accent/30 bg-nx-accent/10 text-nx-text-primary"
                      }`}
                    >
                      <p className="text-[11.5px] font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-[11px] opacity-85">{item.message}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>

        <ThemeToggle />

        {/* Profile Avatar & Dropdown */}
        <div className="relative">
          <button
            ref={avatarBtnRef}
            type="button"
            data-testid="dashboard-profile-trigger"
            aria-label="Open account menu"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            onClick={() => {
              setProfileOpen((v) => !v);
              setWorkspaceOpen(false);
              setModelOpen(false);
              setNotifOpen(false);
            }}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-nx-accent/70 bg-nx-surface-elevated font-heading text-xs font-bold text-nx-accent transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
          >
            {initial}
          </button>

          <ProfileDropdown
            open={profileOpen}
            onClose={() => setProfileOpen(false)}
            userName={userName}
            userEmail={userEmail}
            planLabel={planLabel}
            triggerRef={avatarBtnRef}
          />
        </div>
      </div>
    </header>
  );
}
