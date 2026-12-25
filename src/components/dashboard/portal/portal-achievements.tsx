"use client";

import { useMemo, useState } from "react";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { useDemoUser } from "@/lib/demo/demo-user-context";

type AchievementFilter = "all" | "earned" | "locked";

interface RewardEntry {
  id: string;
  title: string;
  reward: string;
  date: string;
  status: string;
}

const DEMO_REWARDS: RewardEntry[] = [
  {
    id: "rw-1",
    title: "First Structured Prompt",
    reward: "+250 Demo Bonus Credits",
    date: "2026-11-18",
    status: "Credited (Demo)",
  },
  {
    id: "rw-2",
    title: "7-Day Learning Streak",
    reward: "Explorer Streak Badge + 500 Demo Credits",
    date: "2026-12-10",
    status: "Credited (Demo)",
  },
  {
    id: "rw-3",
    title: "Academy Track Completion",
    reward: "Foundations Certificate Preview",
    date: "Pending",
    status: "80% Progress",
  },
];

export function PortalAchievements() {
  const { achievements, learning } = useDemoUser();
  const [filter, setFilter] = useState<AchievementFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const earnedCount = achievements.filter((a) => a.completed).length;
  const lockedCount = achievements.length - earnedCount;

  const filteredAchievements = useMemo(() => {
    if (filter === "earned") return achievements.filter((a) => a.completed);
    if (filter === "locked") return achievements.filter((a) => !a.completed);
    return achievements;
  }, [achievements, filter]);

  const selectedAchievement = useMemo(
    () => achievements.find((a) => a.id === selectedId) ?? null,
    [achievements, selectedId],
  );

  const milestones = [
    {
      id: "ms-lessons",
      label: "Lessons Completed",
      current: learning.completedLessons,
      target: Math.max(1, learning.totalLessons),
      unit: "lessons",
    },
    {
      id: "ms-streak",
      label: "Learning Streak",
      current: learning.currentStreakDays,
      target: 14,
      unit: "days",
    },
    {
      id: "ms-badges",
      label: "Badges Unlocked",
      current: earnedCount,
      target: Math.max(1, achievements.length),
      unit: "badges",
    },
  ];

  return (
    <div data-testid="portal-achievements" className="space-y-6">
      {/* Top Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="nx-auth-card-glass rounded-2xl p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Earned Badges
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold text-nx-text-primary">
            {earnedCount}{" "}
            <span className="text-sm font-normal text-nx-text-muted">
              / {achievements.length}
            </span>
          </p>
          <p className="mt-1 text-[11.5px] text-nx-accent">
            {Math.round((earnedCount / Math.max(1, achievements.length)) * 100)}% collected
          </p>
        </div>

        <div className="nx-auth-card-glass rounded-2xl p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Active Streak
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold text-nx-accent">
            {learning.currentStreakDays} days
          </p>
          <p className="mt-1 text-[11.5px] text-nx-text-secondary">
            Next streak milestone: 14 days
          </p>
        </div>

        <div className="nx-auth-card-glass rounded-2xl p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Learning Hours
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold text-nx-text-primary">
            {learning.totalLearningHours} hrs
          </p>
          <p className="mt-1 text-[11.5px] text-nx-text-secondary">
            Across {learning.enrolledCoursesCount} active tracks
          </p>
        </div>

        <div className="nx-auth-card-glass rounded-2xl p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Remaining Locked
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold text-nx-text-primary">
            {lockedCount}
          </p>
          <p className="mt-1 text-[11.5px] text-nx-text-secondary">
            Complete Academy & Practice tasks
          </p>
        </div>
      </div>

      {/* Milestone Progress */}
      <div className="nx-auth-card-glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
              Milestone Progress
            </h3>
            <p className="text-[12px] text-nx-text-secondary">
              Progress indicators derived from your local demo learning state.
            </p>
          </div>
          <span className="rounded-full border border-nx-border-strong bg-nx-bg-secondary/70 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-nx-text-muted">
            Demo Progress
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {milestones.map((ms) => {
            const pct = Math.min(100, Math.round((ms.current / ms.target) * 100));
            return (
              <div
                key={ms.id}
                className="rounded-xl border border-nx-border/75 bg-nx-bg-secondary/60 p-3.5"
              >
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-nx-text-primary">{ms.label}</span>
                  <span className="font-mono text-[11px] text-nx-accent">{pct}%</span>
                </div>
                <p className="mt-1 text-[11.5px] text-nx-text-muted">
                  {ms.current} / {ms.target} {ms.unit}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-nx-surface-elevated">
                  <div
                    className="h-full rounded-full bg-nx-accent transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar + Badges Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `All (${achievements.length})` },
                { id: "earned", label: `Earned (${earnedCount})` },
                { id: "locked", label: `Locked (${lockedCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? "bg-nx-accent text-nx-accent-contrast"
                      : "border border-nx-border-strong bg-nx-bg-secondary/60 text-nx-text-secondary hover:text-nx-text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAchievements.map((ach) => (
            <button
              key={ach.id}
              type="button"
              onClick={() => setSelectedId(ach.id)}
              className={`group cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                ach.completed
                  ? "border-nx-accent/35 bg-nx-bg-secondary/75 hover:border-nx-accent/70"
                  : "border-nx-border/75 bg-nx-bg-secondary/45 opacity-80 hover:opacity-100"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex size-10 items-center justify-center rounded-xl border ${
                    ach.completed
                      ? "border-nx-accent/40 bg-nx-accent/15 text-nx-accent"
                      : "border-nx-border bg-nx-surface-elevated text-nx-text-muted"
                  }`}
                >
                  <AnimatedIcon
                    name={ach.icon}
                    size={17}
                    animated={false}
                  />
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${
                    ach.completed
                      ? "bg-nx-accent/15 text-nx-accent"
                      : "bg-nx-surface-elevated text-nx-text-muted"
                  }`}
                >
                  {ach.completed ? "Earned" : "Locked"}
                </span>
              </div>

              <h4 className="mt-3 text-[14px] font-semibold text-nx-text-primary group-hover:text-nx-accent">
                {ach.title}
              </h4>
              <p className="mt-1 line-clamp-2 text-[12px] text-nx-text-secondary">
                {ach.description}
              </p>

              <p className="mt-3 font-mono text-[10.5px] text-nx-text-muted">
                {ach.completed && ach.unlockedAt
                  ? `Unlocked ${ach.unlockedAt.slice(0, 10)}`
                  : "Click to view unlock criteria"}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Reward History Preview */}
      <div className="nx-auth-card-glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
            Reward History Preview
          </h3>
          <span className="font-mono text-[10.5px] text-nx-text-muted">
            Demo Preview · Non-monetary
          </span>
        </div>

        <div className="mt-3 divide-y divide-nx-border/60">
          {DEMO_REWARDS.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]"
            >
              <div>
                <p className="font-medium text-nx-text-primary">{item.title}</p>
                <p className="text-[11.5px] text-nx-text-secondary">{item.reward}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[11px] text-nx-accent">{item.status}</p>
                <p className="font-mono text-[10.5px] text-nx-text-muted">{item.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievement Detail Modal */}
      {selectedAchievement ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedAchievement.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div className="nx-auth-card-glass w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex size-11 items-center justify-center rounded-xl border ${
                    selectedAchievement.completed
                      ? "border-nx-accent/40 bg-nx-accent/15 text-nx-accent"
                      : "border-nx-border bg-nx-surface-elevated text-nx-text-muted"
                  }`}
                >
                  <AnimatedIcon
                    name={selectedAchievement.icon}
                    size={20}
                    animated={false}
                  />
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-accent">
                    {selectedAchievement.completed ? "Unlocked Achievement" : "Locked Achievement"}
                  </span>
                  <h3 className="font-heading text-lg font-semibold text-nx-text-primary">
                    {selectedAchievement.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close achievement detail"
                onClick={() => setSelectedId(null)}
                className="cursor-pointer rounded-full border border-nx-border p-1.5 text-nx-text-muted hover:text-nx-text-primary"
              >
                <AnimatedIcon name="x" size={14} animated={false} />
              </button>
            </div>

            <p className="mt-4 text-[13px] leading-relaxed text-nx-text-secondary">
              {selectedAchievement.description}
            </p>

            <div className="mt-4 rounded-xl border border-nx-border/75 bg-nx-bg-secondary/70 p-3.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-nx-text-muted">Status</span>
                <span className="font-medium text-nx-text-primary">
                  {selectedAchievement.completed ? "Earned" : "In Progress"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-nx-text-muted">Date</span>
                <span className="font-mono text-nx-text-secondary">
                  {selectedAchievement.completed && selectedAchievement.unlockedAt
                    ? selectedAchievement.unlockedAt.slice(0, 10)
                    : "Not yet unlocked"}
                </span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="cursor-pointer rounded-full bg-nx-accent px-4 py-1.5 text-[12px] font-semibold text-nx-accent-contrast"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
