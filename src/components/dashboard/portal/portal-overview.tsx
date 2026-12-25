"use client";

import Link from "next/link";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { useDemoUser } from "@/lib/demo/demo-user-context";

export function PortalOverview() {
  const {
    activeUser,
    conversations,
    projects,
    usage,
    learning,
    achievements,
    subscription,
  } = useDemoUser();

  const earnedCount = achievements.filter((a) => a.completed).length;
  const remainingCredits = Math.max(0, usage.totalCredits - usage.usedCredits);
  const creditPct = usage.totalCredits > 0
    ? Math.min(100, Math.round((usage.usedCredits / usage.totalCredits) * 100))
    : 0;

  return (
    <div data-testid="portal-overview" className="space-y-6">
      {/* 1 & 2. Welcome Banner + Quick Actions */}
      <div className="nx-auth-card-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-6">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-nx-accent">
            Welcome back
          </p>
          <h2 className="mt-1 font-heading text-xl font-semibold text-nx-text-primary sm:text-2xl">
            Good to see you, {activeUser.name}
          </h2>
          <p className="mt-1 text-[13px] text-nx-text-secondary">
            Jump back into your AI Workspace, continue an Academy track, or refine prompts in the Playground.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-nx-accent px-4 text-[12px] font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover"
          >
            <AnimatedIcon name="message-circle-more" size={13.5} animated={false} />
            <span>Open AI Workspace</span>
          </Link>
          <Link
            href="/dashboard/playground"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-nx-border-strong px-4 text-[12px] font-medium text-nx-text-primary hover:border-nx-accent/55"
          >
            <span>Prompt Playground</span>
          </Link>
          <Link
            href="/dashboard/practice"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-nx-border-strong px-4 text-[12px] font-medium text-nx-text-primary hover:border-nx-accent/55"
          >
            <span>Practice Lab</span>
          </Link>
        </div>
      </div>

      {/* 3. KPI Strip: Credits, Learning, Achievements, Subscription */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/dashboard/usage"
          className="rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-4 transition-colors hover:border-nx-accent/50"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-text-muted">
            Available Credits (Demo)
          </p>
          <p className="mt-1 font-heading text-2xl font-semibold text-nx-text-primary">
            {remainingCredits.toLocaleString()}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-nx-surface-elevated">
            <div
              className="h-full rounded-full bg-nx-accent"
              style={{ width: `${creditPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-nx-text-secondary">
            {usage.usedCredits.toLocaleString()} / {usage.totalCredits.toLocaleString()} used
          </p>
        </Link>

        <Link
          href="/dashboard/academy"
          className="rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-4 transition-colors hover:border-nx-accent/50"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-text-muted">
            Learning Progress
          </p>
          <p className="mt-1 font-heading text-2xl font-semibold text-nx-text-primary">
            {learning.overallProgressPercentage}%
          </p>
          <p className="mt-2 text-[11.5px] text-nx-text-secondary">
            {learning.completedLessons} of {learning.totalLessons} lessons completed
          </p>
        </Link>

        <Link
          href="/dashboard/achievements"
          className="rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-4 transition-colors hover:border-nx-accent/50"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-text-muted">
            Achievements & Streak
          </p>
          <p className="mt-1 font-heading text-2xl font-semibold text-nx-text-primary">
            {earnedCount} / {achievements.length}
          </p>
          <p className="mt-2 text-[11.5px] text-nx-accent">
            5-day active streak (Demo)
          </p>
        </Link>

        <Link
          href="/dashboard/billing"
          className="rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-4 transition-colors hover:border-nx-accent/50"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-text-muted">
            Subscription
          </p>
          <p className="mt-1 font-heading text-2xl font-semibold text-nx-text-primary">
            {subscription.planLabel}
          </p>
          <p className="mt-2 text-[11.5px] text-nx-text-secondary">
            {subscription.status} · Manage plan →
          </p>
        </Link>
      </div>

      {/* 4. Recent Projects & Recent Conversations */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-nx-border/75 bg-nx-surface/55 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
              Recent Projects
            </h3>
            <Link
              href="/dashboard/projects"
              className="text-[11.5px] font-medium text-nx-accent hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {projects.slice(0, 3).map((proj) => (
              <Link
                key={proj.id}
                href="/dashboard/projects"
                className="flex items-center justify-between gap-3 rounded-xl border border-nx-border/60 bg-nx-bg/50 px-3.5 py-2.5 transition-colors hover:border-nx-accent/45"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-nx-text-primary">
                    {proj.name}
                  </p>
                  <p className="truncate text-[11px] text-nx-text-secondary">
                    {proj.category} · {proj.conversationIds.length} thread(s)
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-nx-border-strong px-2 py-0.5 text-[10px] text-nx-text-muted">
                  {proj.status}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-nx-border/75 bg-nx-surface/55 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
              Recent Workspace Activity
            </h3>
            <Link
              href="/dashboard"
              className="text-[11.5px] font-medium text-nx-accent hover:underline"
            >
              Open Chat →
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {conversations.slice(0, 3).map((conv) => (
              <Link
                key={conv.id}
                href={`/dashboard/chat/${conv.publicChatId}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-nx-border/60 bg-nx-bg/50 px-3.5 py-2.5 transition-colors hover:border-nx-accent/45"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-nx-text-primary">
                    {conv.title}
                  </p>
                  <p className="truncate text-[11px] text-nx-text-secondary">
                    {conv.messages.length} messages
                  </p>
                </div>
                <AnimatedIcon
                  name="arrow-right"
                  size={13}
                  animated={false}
                  className="shrink-0 text-nx-text-muted"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 5. Recommended Learning & Recent Prompts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-nx-border/75 bg-nx-surface/55 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
              Recommended Learning
            </h3>
            <Link
              href="/dashboard/academy"
              className="text-[11.5px] font-medium text-nx-accent hover:underline"
            >
              Academy →
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {learning.courses.slice(0, 2).map((course) => (
              <Link
                key={course.id}
                href="/dashboard/academy"
                className="block rounded-xl border border-nx-border/60 bg-nx-bg/50 px-3.5 py-2.5 hover:border-nx-accent/45"
              >
                <div className="flex items-center justify-between text-[12.5px] font-medium">
                  <span>{course.title}</span>
                  <span className="font-mono text-[10.5px] text-nx-accent">
                    {course.completedLessons}/{course.totalLessons} lessons
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-nx-text-secondary">
                  {course.instructorPlaceholder}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-nx-border/75 bg-nx-surface/55 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
              Recent Prompts & Library
            </h3>
            <Link
              href="/dashboard/library"
              className="text-[11.5px] font-medium text-nx-accent hover:underline"
            >
              Browse Library →
            </Link>
          </div>
          <div className="mt-3 space-y-2 text-[12px]">
            {[
              "SaaS Architecture & Schema Brief",
              "Executive Market Positioning Matrix",
              "TypeScript Hook Refactor Checklist",
            ].map((title) => (
              <Link
                key={title}
                href="/dashboard/library"
                className="flex items-center justify-between rounded-xl border border-nx-border/60 bg-nx-bg/50 px-3.5 py-2 text-nx-text-secondary hover:border-nx-accent/45 hover:text-nx-text-primary"
              >
                <span>{title}</span>
                <span className="font-mono text-[10px] text-nx-accent">Template</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
