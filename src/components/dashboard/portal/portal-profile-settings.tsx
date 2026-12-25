"use client";

import { useState } from "react";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { DASHBOARD_MODELS } from "@/lib/dashboard/types";
import { useDemoUser } from "@/lib/demo/demo-user-context";

type SettingsTab = "profile" | "preferences" | "security" | "notifications";

export function PortalProfileSettings({
  initialTab = "profile",
}: {
  initialTab?: SettingsTab;
}) {
  const {
    activeUser,
    profileCompletion,
    preferences,
    notifications,
    updateDemoProfile,
    updateDemoPreferences,
    markNotificationRead,
    resetDemoData,
  } = useDemoUser();

  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [bioDraft, setBioDraft] = useState(activeUser.bio);
  const [locationDraft, setLocationDraft] = useState(activeUser.location);
  const [savedNotice, setSavedNotice] = useState(false);

  const initials = activeUser.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div data-testid="portal-profile-settings" className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "profile", label: "Profile" },
            { id: "preferences", label: "Preferences" },
            { id: "security", label: "Security & Sessions" },
            {
              id: "notifications",
              label: `Notifications (${notifications.filter((n) => !n.read).length})`,
            },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              tab === item.id
                ? "bg-nx-accent text-nx-accent-contrast"
                : "border border-nx-border-strong bg-nx-bg-secondary/60 text-nx-text-secondary hover:text-nx-text-primary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === "profile" ? (
        <div className="space-y-5">
          <div className="nx-auth-card-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-2xl border border-nx-accent/40 bg-nx-accent/15 font-heading text-lg font-semibold text-nx-accent">
                {initials}
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-nx-text-primary">
                  {activeUser.name}
                </h3>
                <p className="text-[12.5px] text-nx-text-secondary">
                  {activeUser.email}
                </p>
                <p className="mt-1 font-mono text-[11px] text-nx-accent">
                  {activeUser.planLabel} · Profile {profileCompletion}% complete
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setBioDraft(activeUser.bio);
                setLocationDraft(activeUser.location);
                setSavedNotice(false);
                setEditModalOpen(true);
              }}
              className="cursor-pointer rounded-full bg-nx-accent px-4 py-2 text-[12px] font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover"
            >
              Edit Profile
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="nx-auth-card-glass rounded-2xl p-4">
              <p className="text-[11px] text-nx-text-muted">Role & Account Type</p>
              <p className="mt-1 text-[14px] font-semibold capitalize text-nx-text-primary">
                {activeUser.role} ({activeUser.accountType})
              </p>
              <p className="mt-1 text-[12px] text-nx-text-secondary">
                Member since {activeUser.createdAt.slice(0, 10)}
              </p>
            </div>
            <div className="nx-auth-card-glass rounded-2xl p-4">
              <p className="text-[11px] text-nx-text-muted">Location & Bio</p>
              <p className="mt-1 text-[14px] font-semibold text-nx-text-primary">
                {activeUser.location}
              </p>
              <p className="mt-1 text-[12px] text-nx-text-secondary">
                {activeUser.bio}
              </p>
            </div>
          </div>

          {savedNotice ? (
            <p className="text-[12px] font-medium text-nx-accent">
              Profile updated in local browser demo state.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Preferences Tab */}
      {tab === "preferences" ? (
        <div className="nx-auth-card-glass space-y-4 rounded-2xl p-5">
          <label className="flex flex-wrap items-center justify-between gap-4 text-[13px]">
            <span className="font-medium text-nx-text-primary">
              Default Workspace Model
            </span>
            <select
              value={preferences.defaultModelId}
              onChange={(e) =>
                updateDemoPreferences({ defaultModelId: e.target.value })
              }
              className="h-9 rounded-xl border border-nx-border-strong bg-nx-bg px-3 text-[12.5px] text-nx-text-primary"
            >
              {DASHBOARD_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 text-[13px]">
            <span className="font-medium text-nx-text-primary">
              Compact Sidebar Density
            </span>
            <input
              type="checkbox"
              checked={preferences.compactMode}
              onChange={(e) =>
                updateDemoPreferences({ compactMode: e.target.checked })
              }
              className="size-4 accent-[var(--nx-accent)]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 text-[13px]">
            <span className="font-medium text-nx-text-primary">
              Prompt Coach Suggestions
            </span>
            <input
              type="checkbox"
              checked={preferences.promptCoachSuggestions}
              onChange={(e) =>
                updateDemoPreferences({
                  promptCoachSuggestions: e.target.checked,
                })
              }
              className="size-4 accent-[var(--nx-accent)]"
            />
          </label>

          <div className="border-t border-nx-border/60 pt-4">
            <button
              type="button"
              onClick={resetDemoData}
              className="cursor-pointer rounded-full border border-nx-border-strong px-4 py-1.5 text-[12px] font-medium text-nx-text-primary hover:border-nx-accent/60"
            >
              Reset Local Demo Data
            </button>
          </div>
        </div>
      ) : null}

      {/* Security & Sessions Tab */}
      {tab === "security" ? (
        <div className="nx-auth-card-glass space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
                Active Sessions (Preview)
              </h3>
              <p className="text-[12px] text-nx-text-secondary">
                Frontend session preview for the current browser environment.
              </p>
            </div>
            <span className="rounded-full bg-nx-accent/15 px-2.5 py-0.5 font-mono text-[10px] text-nx-accent">
              Verified Demo
            </span>
          </div>

          <div className="rounded-xl border border-nx-border/75 bg-nx-bg-secondary/60 p-3.5 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="font-medium text-nx-text-primary">
                Current Browser Session
              </span>
              <span className="font-mono text-[11px] text-nx-accent">Active Now</span>
            </div>
            <p className="mt-1 text-[11.5px] text-nx-text-muted">
              Customer RBAC · Email Verified · Demo Auth Cookie
            </p>
          </div>
        </div>
      ) : null}

      {/* Notifications Tab */}
      {tab === "notifications" ? (
        <div className="nx-auth-card-glass space-y-3 rounded-2xl p-5">
          <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
            Notifications
          </h3>
          {notifications.length === 0 ? (
            <p className="text-[12.5px] text-nx-text-muted">No notifications yet.</p>
          ) : (
            <div className="divide-y divide-nx-border/60">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-[12.5px]"
                >
                  <div>
                    <p
                      className={`font-medium ${
                        n.read ? "text-nx-text-secondary" : "text-nx-text-primary"
                      }`}
                    >
                      {n.title}
                    </p>
                    <p className="text-[11.5px] text-nx-text-muted">{n.message}</p>
                  </div>
                  {!n.read ? (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11px] font-medium text-nx-accent hover:border-nx-accent"
                    >
                      Mark read
                    </button>
                  ) : (
                    <span className="font-mono text-[10.5px] text-nx-text-muted">
                      Read
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Edit Profile Modal */}
      {editModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Demo Profile"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateDemoProfile({ bio: bioDraft, location: locationDraft });
              setSavedNotice(true);
              setEditModalOpen(false);
            }}
            className="nx-auth-card-glass w-full max-w-md space-y-4 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-semibold text-nx-text-primary">
                Edit Profile
              </h3>
              <button
                type="button"
                aria-label="Close edit profile modal"
                onClick={() => setEditModalOpen(false)}
                className="cursor-pointer rounded-full border border-nx-border p-1.5 text-nx-text-muted hover:text-nx-text-primary"
              >
                <AnimatedIcon name="x" size={14} animated={false} />
              </button>
            </div>

            <label className="block text-[12px] text-nx-text-secondary">
              Location
              <input
                type="text"
                value={locationDraft}
                onChange={(e) => setLocationDraft(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-nx-border-strong bg-nx-bg px-3 text-[12.5px] text-nx-text-primary"
              />
            </label>

            <label className="block text-[12px] text-nx-text-secondary">
              Bio
              <textarea
                rows={3}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="mt-1 w-full rounded-xl border border-nx-border-strong bg-nx-bg p-3 text-[12.5px] text-nx-text-primary"
              />
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="cursor-pointer rounded-full border border-nx-border-strong px-4 py-1.5 text-[12px] font-medium text-nx-text-primary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-nx-accent px-4 py-1.5 text-[12px] font-semibold text-nx-accent-contrast"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
