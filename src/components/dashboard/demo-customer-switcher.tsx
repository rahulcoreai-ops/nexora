"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { useDemoUser } from "@/lib/demo/demo-user-context";

export function DemoCustomerSwitcher() {
  const {
    isDemoSwitcherAllowed,
    allUsers,
    activeUser,
    switchDemoUser,
    resetDemoData,
  } = useDemoUser();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open]);

  if (!isDemoSwitcherAllowed) {
    return null;
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        data-testid="demo-customer-switcher-btn"
        className="nx-glass-pill inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-nx-accent/35 px-2.5 text-[12px] font-medium text-nx-text-primary transition-colors hover:border-nx-accent/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
      >
        <span className="rounded-md bg-nx-accent/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-nx-accent">
          DEMO MODE
        </span>
        <span className="hidden max-w-[110px] truncate sm:inline">
          {activeUser.name}
        </span>
        <AnimatedIcon
          name="chevron-down"
          size={13}
          animated={false}
          className={`text-nx-text-secondary transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Switch demo customer"
          data-testid="demo-customer-switcher-menu"
          className="nx-auth-card-glass absolute right-0 top-11 z-50 w-72 rounded-2xl p-2.5 shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between px-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-nx-text-muted">
              Dev Demo Customers
            </span>
            <span className="text-[10.5px] text-nx-text-secondary">
              Frontend Only
            </span>
          </div>

          <div className="space-y-1">
            {allUsers.map((user) => {
              const isSelected = user.id === activeUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  data-testid={`demo-user-option-${user.id}`}
                  onClick={() => {
                    switchDemoUser(user.id);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    isSelected
                      ? "bg-nx-accent/14 text-nx-text-primary ring-1 ring-nx-accent/40"
                      : "text-nx-text-secondary hover:bg-nx-bg-secondary/60 hover:text-nx-text-primary"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-nx-border-strong/70 bg-nx-bg-secondary text-[11px] font-semibold text-nx-accent">
                      {user.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-medium text-nx-text-primary">
                        {user.name}
                      </p>
                      <p className="truncate text-[10.5px] text-nx-text-muted">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-nx-border-strong/60 px-2 py-0.5 text-[10px] text-nx-text-secondary">
                    {user.planLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2 border-t border-nx-border/70 pt-2">
            <button
              type="button"
              data-testid="demo-reset-data-btn"
              onClick={() => {
                resetDemoData();
                setOpen(false);
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-nx-border-strong/70 px-3 py-1.5 text-[11.5px] font-medium text-nx-text-secondary transition-colors hover:border-nx-accent/50 hover:text-nx-text-primary"
            >
              Reset Demo Data
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
