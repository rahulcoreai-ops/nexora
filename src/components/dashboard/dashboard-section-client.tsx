"use client";

import Link from "next/link";
import { useState } from "react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { DemoCustomerSwitcher } from "@/components/dashboard/demo-customer-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { DASHBOARD_MODELS } from "@/lib/dashboard/types";
import { useDemoUser } from "@/lib/demo/demo-user-context";

export interface DashboardSectionMeta {
  title: string;
  subtitle: string;
  category: string;
  existingHref?: string;
}

interface DashboardSectionClientProps {
  section: string;
  meta: DashboardSectionMeta;
}

export function DashboardSectionClient({
  section,
  meta,
}: DashboardSectionClientProps) {
  const {
    activeUser,
    profileCompletion,
    usage,
    projects,
    learning,
    achievements,
    preferences,
    subscription,
    advanceCourseLesson,
    updateDemoPreferences,
    updateDemoProfile,
  } = useDemoUser();

  const [bioDraft, setBioDraft] = useState(activeUser.bio);
  const [locationDraft, setLocationDraft] = useState(activeUser.location);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  return (
    <main className="min-h-dvh bg-nx-bg px-4 py-8 text-nx-text-primary sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-nx-border/65 pb-5">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="nx-glass-pill inline-flex items-center gap-2 rounded-full border border-nx-border-strong/75 px-3.5 py-1.5 text-[12px] font-medium text-nx-text-primary hover:border-nx-accent/55"
            >
              <NexoraMark className="size-4" />
              <span>Back to Chat Workspace</span>
            </Link>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-nx-accent">
              {meta.category}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <DemoCustomerSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <section className="nx-auth-card-glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-nx-text-primary sm:text-3xl">
                {meta.title}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-nx-text-secondary">
                {meta.subtitle}
              </p>
            </div>
            <span className="rounded-full border border-nx-accent/35 bg-nx-accent/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-nx-accent">
              Frontend Demo Mode
            </span>
          </div>

          {section === "projects" ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  data-testid={`project-card-${proj.id}`}
                  className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-accent">
                      {proj.category}
                    </span>
                    <span className="rounded-full border border-nx-border-strong/70 px-2 py-0.5 text-[10.5px] text-nx-text-secondary">
                      {proj.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] font-semibold text-nx-text-primary">
                    {proj.name}
                  </p>
                  <p className="mt-1 text-[12px] text-nx-text-secondary">
                    {proj.description}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-nx-text-muted">
                    <span>{proj.conversationIds.length} linked chats</span>
                    <span className="font-mono text-nx-text-primary">
                      {proj.progress}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-nx-surface-elevated">
                    <div
                      className="h-full rounded-full bg-nx-accent"
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {section === "academy" ? (
            <div className="mt-6 space-y-4">
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-3.5">
                  <p className="text-[11px] text-nx-text-muted">Enrolled Courses</p>
                  <p className="mt-1 text-xl font-semibold">
                    {learning.enrolledCoursesCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-3.5">
                  <p className="text-[11px] text-nx-text-muted">Lessons Completed</p>
                  <p className="mt-1 text-xl font-semibold">
                    {learning.completedLessons} / {learning.totalLessons}
                  </p>
                </div>
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-3.5">
                  <p className="text-[11px] text-nx-text-muted">Learning Hours</p>
                  <p className="mt-1 text-xl font-semibold">
                    {learning.totalLearningHours} hrs
                  </p>
                </div>
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-3.5">
                  <p className="text-[11px] text-nx-text-muted">Current Streak</p>
                  <p className="mt-1 text-xl font-semibold text-nx-accent">
                    {learning.currentStreakDays} days
                  </p>
                </div>
              </div>
              <div className="grid gap-3">
                {learning.courses.map((course) => (
                  <div
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-nx-text-primary">
                        {course.title}
                      </p>
                      <p className="text-[11.5px] text-nx-text-muted">
                        {course.instructorPlaceholder} • {course.completedLessons}/
                        {course.totalLessons} lessons
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[12px] font-semibold text-nx-accent">
                        {course.progressPercentage}%
                      </span>
                      <button
                        type="button"
                        onClick={() => advanceCourseLesson(course.id)}
                        className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11px] font-medium text-nx-text-primary hover:border-nx-accent/60"
                      >
                        {course.completedLessons >= course.totalLessons
                          ? "Replay"
                          : "+1 Lesson"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {section === "achievements" ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4"
                >
                  <p className="text-[14px] font-semibold text-nx-text-primary">
                    {ach.title}
                  </p>
                  <p className="mt-1 text-[12px] text-nx-text-secondary">
                    {ach.description}
                  </p>
                  <p className="mt-2 font-mono text-[10.5px] text-nx-accent">
                    Unlocked {ach.unlockedAt.slice(0, 10)}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {section === "usage" ? (
            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
                  <p className="text-[11.5px] text-nx-text-muted">Demo Credits Used</p>
                  <p className="mt-1 text-xl font-semibold text-nx-text-primary">
                    {usage.usedCredits.toLocaleString()} /{" "}
                    {usage.totalCredits.toLocaleString()}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-nx-accent">
                    {usage.usagePercentage}% used •{" "}
                    {usage.remainingCredits.toLocaleString()} remaining
                  </p>
                </div>
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
                  <p className="text-[11.5px] text-nx-text-muted">
                    Prompts & Conversations
                  </p>
                  <p className="mt-1 text-xl font-semibold text-nx-text-primary">
                    {usage.totalPrompts} prompts
                  </p>
                  <p className="mt-1 text-[11.5px] text-nx-text-secondary">
                    Across {usage.totalConversations} conversations •{" "}
                    {usage.averageDailyUsage} avg/day
                  </p>
                </div>
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
                  <p className="text-[11.5px] text-nx-text-muted">Current Plan</p>
                  <p className="mt-1 text-xl font-semibold text-nx-accent">
                    {usage.planLabel}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
                <p className="text-[12.5px] font-semibold text-nx-text-primary">
                  7-Day Demo Usage Breakdown
                </p>
                <div className="mt-3 grid grid-cols-7 gap-2">
                  {usage.dailyHistory.map((d) => (
                    <div
                      key={d.dayLabel}
                      className="rounded-xl border border-nx-border/60 bg-nx-bg/50 p-2 text-center"
                    >
                      <p className="font-mono text-[10px] text-nx-text-muted">
                        {d.dayLabel}
                      </p>
                      <p className="mt-1 text-[12px] font-semibold text-nx-text-primary">
                        {d.creditsUsed}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {section === "billing" ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
                <p className="text-[11.5px] text-nx-text-muted">Active Demo Plan</p>
                <p className="mt-1 text-xl font-semibold text-nx-accent">
                  {subscription.planLabel}
                </p>
                <p className="mt-1 text-[12px] text-nx-text-secondary">
                  Billing cycle: {subscription.billingCycle} •{" "}
                  {subscription.monthlyCredits.toLocaleString()} credits/mo
                </p>
              </div>
              <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
                <p className="text-[11.5px] text-nx-text-muted">Simulation Notice</p>
                <p className="mt-1 text-[12.5px] text-nx-text-secondary">
                  Billing and subscriptions are simulated in frontend demo mode. No
                  payment gateway is connected.
                </p>
              </div>
            </div>
          ) : null}

          {section === "profile" ? (
            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
                  <p className="text-[11.5px] text-nx-text-muted">Customer Name</p>
                  <p className="mt-1 text-[15px] font-semibold">{activeUser.name}</p>
                  <p className="mt-0.5 text-[12px] text-nx-text-secondary">
                    {activeUser.email}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-nx-accent">
                    Profile {profileCompletion}% complete • {activeUser.planLabel}
                  </p>
                </div>
                <div className="rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
                  <p className="text-[11.5px] text-nx-text-muted">Account Role</p>
                  <p className="mt-1 text-[15px] font-semibold capitalize">
                    {activeUser.role} ({activeUser.accountType})
                  </p>
                  <p className="mt-0.5 text-[12px] text-nx-text-secondary">
                    Member since {activeUser.createdAt.slice(0, 10)} •{" "}
                    {activeUser.location}
                  </p>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateDemoProfile({ bio: bioDraft, location: locationDraft });
                  setProfileSavedNotice(true);
                }}
                className="space-y-3 rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4"
              >
                <p className="text-[12.5px] font-semibold text-nx-text-primary">
                  Local Demo Profile Preferences
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-[12px] text-nx-text-secondary">
                    Location
                    <input
                      type="text"
                      value={locationDraft}
                      onChange={(e) => {
                        setLocationDraft(e.target.value);
                        setProfileSavedNotice(false);
                      }}
                      className="mt-1 h-9 w-full rounded-xl border border-nx-border-strong bg-nx-bg px-3 text-[12.5px] text-nx-text-primary"
                    />
                  </label>
                  <label className="block text-[12px] text-nx-text-secondary">
                    Bio
                    <input
                      type="text"
                      value={bioDraft}
                      onChange={(e) => {
                        setBioDraft(e.target.value);
                        setProfileSavedNotice(false);
                      }}
                      className="mt-1 h-9 w-full rounded-xl border border-nx-border-strong bg-nx-bg px-3 text-[12.5px] text-nx-text-primary"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="cursor-pointer rounded-full bg-nx-accent px-4 py-1.5 text-[12px] font-semibold text-nx-accent-contrast"
                  >
                    Save Demo Profile
                  </button>
                  {profileSavedNotice ? (
                    <span className="text-[11.5px] text-nx-accent">
                      Saved locally in browser demo state.
                    </span>
                  ) : null}
                </div>
              </form>
            </div>
          ) : null}

          {section === "settings" ? (
            <div className="mt-6 space-y-3 rounded-2xl border border-nx-border/75 bg-nx-bg-secondary/60 p-4">
              <label className="flex items-center justify-between gap-4 text-[13px]">
                <span>Default Workspace Model</span>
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
                <span>Compact Sidebar Density</span>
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
                <span>Prompt Coach Suggestions</span>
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
            </div>
          ) : null}

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center rounded-full bg-nx-accent px-5 text-[13px] font-semibold text-nx-accent-contrast transition-colors hover:bg-nx-accent-hover"
            >
              Return to AI Chat
            </Link>
            {meta.existingHref ? (
              <Link
                href={meta.existingHref}
                className="inline-flex h-10 items-center rounded-full border border-nx-border-strong/80 px-5 text-[13px] font-medium text-nx-text-primary hover:border-nx-accent/55"
              >
                Open Related Experience
              </Link>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
