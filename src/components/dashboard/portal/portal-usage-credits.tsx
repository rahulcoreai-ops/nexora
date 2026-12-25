"use client";

import { useState } from "react";
import Link from "next/link";
import { useDemoUser } from "@/lib/demo/demo-user-context";

type ChartView = "daily" | "monthly";

const MONTHLY_DEMO_SERIES = [
  { label: "Jul", credits: 1420 },
  { label: "Aug", credits: 1890 },
  { label: "Sep", credits: 2340 },
  { label: "Oct", credits: 2150 },
  { label: "Nov", credits: 2890 },
  { label: "Dec", credits: 3200 },
];

const DEMO_CREDIT_HISTORY = [
  {
    id: "ch-1",
    action: "AI Workspace · Multi-step Architecture Chat",
    model: "NEXORA Adaptive",
    delta: "-120 credits",
    time: "Today, 10:24 AM",
  },
  {
    id: "ch-2",
    action: "Prompt Playground · Variant Comparison (A vs B)",
    model: "GPT-5 Preview",
    delta: "-65 credits",
    time: "Today, 09:12 AM",
  },
  {
    id: "ch-3",
    action: "Image Generation Studio · 2x Concept Previews",
    model: "Visual Studio (Demo)",
    delta: "-80 credits",
    time: "Yesterday",
  },
  {
    id: "ch-4",
    action: "Monthly Plan Allowance Reset",
    model: "Free Explorer",
    delta: "+10,000 credits",
    time: "Dec 01, 2026",
  },
];

export function PortalUsageCredits() {
  const { usage, subscription } = useDemoUser();
  const [chartView, setChartView] = useState<ChartView>("daily");

  const dailyMax = Math.max(
    1,
    ...usage.dailyHistory.map((d) => d.creditsUsed),
  );
  const monthlyMax = Math.max(
    1,
    ...MONTHLY_DEMO_SERIES.map((m) => m.credits),
  );

  const breakdown = [
    {
      label: "AI Workspace & Chat",
      credits: Math.round(usage.usedCredits * 0.56),
      pct: 56,
    },
    {
      label: "Prompt Playground & Variants",
      credits: Math.round(usage.usedCredits * 0.24),
      pct: 24,
    },
    {
      label: "Image Generation Previews",
      credits: Math.round(usage.usedCredits * 0.12),
      pct: 12,
    },
    {
      label: "Practice Lab Evaluations",
      credits: Math.max(0, usage.usedCredits - Math.round(usage.usedCredits * 0.92)),
      pct: 8,
    },
  ];

  return (
    <div data-testid="portal-usage" className="space-y-6">
      {/* Demo Notice Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nx-accent/30 bg-nx-accent/10 px-4 py-3 text-[12.5px]">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-nx-accent px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-nx-accent-contrast">
            Demo Data
          </span>
          <span className="text-nx-text-primary">
            Usage metrics and credit balances are simulated locally for preview.
          </span>
        </div>
        <Link
          href="/dashboard/billing"
          className="font-medium text-nx-accent hover:underline"
        >
          View Plan Allowance →
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="nx-auth-card-glass rounded-2xl p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Credit Balance
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold text-nx-accent">
            {usage.remainingCredits.toLocaleString()}
          </p>
          <p className="mt-1 text-[11.5px] text-nx-text-secondary">
            of {usage.totalCredits.toLocaleString()} monthly allowance
          </p>
        </div>

        <div className="nx-auth-card-glass rounded-2xl p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Credits Used
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold text-nx-text-primary">
            {usage.usedCredits.toLocaleString()} /{" "}
            {usage.totalCredits.toLocaleString()}
          </p>
          <p className="mt-1 font-mono text-[11px] text-nx-text-secondary">
            {usage.usagePercentage}% of cycle consumed
          </p>
        </div>

        <div className="nx-auth-card-glass rounded-2xl p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Prompts & Chats
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold text-nx-text-primary">
            {usage.totalPrompts}
          </p>
          <p className="mt-1 text-[11.5px] text-nx-text-secondary">
            Across {usage.totalConversations} conversations
          </p>
        </div>

        <div className="nx-auth-card-glass rounded-2xl p-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Plan Allowance
          </p>
          <p className="mt-1.5 font-heading text-xl font-semibold text-nx-text-primary">
            {subscription.planLabel}
          </p>
          <p className="mt-1 text-[11.5px] text-nx-text-secondary">
            {usage.averageDailyUsage} avg credits/day
          </p>
        </div>
      </div>

      {/* Charts + Breakdown */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="nx-auth-card-glass rounded-2xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
                Credit Consumption Trend
              </h3>
              <p className="text-[12px] text-nx-text-secondary">
                {chartView === "daily"
                  ? "Last 7 days of simulated workspace activity"
                  : "Last 6 months of demo credit usage"}
              </p>
            </div>
            <div className="inline-flex rounded-full border border-nx-border-strong bg-nx-bg-secondary/70 p-0.5">
              {(["daily", "monthly"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setChartView(mode)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium capitalize transition-colors ${
                    chartView === mode
                      ? "bg-nx-accent text-nx-accent-contrast"
                      : "text-nx-text-secondary hover:text-nx-text-primary"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {chartView === "daily" ? (
            <div className="mt-6 grid h-44 grid-cols-7 items-end gap-2.5">
              {usage.dailyHistory.map((d) => {
                const heightPct = Math.max(
                  12,
                  Math.round((d.creditsUsed / dailyMax) * 100),
                );
                return (
                  <div
                    key={d.dayLabel}
                    className="flex h-full flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono text-[10px] text-nx-text-secondary">
                      {d.creditsUsed}
                    </span>
                    <div className="flex w-full flex-1 items-end rounded-xl bg-nx-surface-elevated/60 p-1">
                      <div
                        className="w-full rounded-lg bg-nx-accent/85 transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-nx-text-muted">
                      {d.dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 grid h-44 grid-cols-6 items-end gap-3">
              {MONTHLY_DEMO_SERIES.map((m) => {
                const heightPct = Math.max(
                  14,
                  Math.round((m.credits / monthlyMax) * 100),
                );
                return (
                  <div
                    key={m.label}
                    className="flex h-full flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono text-[10px] text-nx-text-secondary">
                      {m.credits}
                    </span>
                    <div className="flex w-full flex-1 items-end rounded-xl bg-nx-surface-elevated/60 p-1">
                      <div
                        className="w-full rounded-lg bg-nx-accent/85 transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-nx-text-muted">
                      {m.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Breakdown by Surface */}
        <div className="nx-auth-card-glass rounded-2xl p-5 lg:col-span-5">
          <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
            Usage Breakdown
          </h3>
          <p className="text-[12px] text-nx-text-secondary">
            Distribution across models, image previews, and workspace tools.
          </p>

          <div className="mt-4 space-y-3.5">
            {breakdown.map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-nx-text-primary">
                    {row.label}
                  </span>
                  <span className="font-mono text-[11px] text-nx-text-secondary">
                    {row.credits.toLocaleString()} ({row.pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-nx-surface-elevated">
                  <div
                    className="h-full rounded-full bg-nx-accent"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Credit History */}
      <div className="nx-auth-card-glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
            Recent Credit Activity
          </h3>
          <span className="font-mono text-[10.5px] text-nx-text-muted">
            Demo Ledger
          </span>
        </div>
        <div className="mt-3 divide-y divide-nx-border/60">
          {DEMO_CREDIT_HISTORY.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]"
            >
              <div>
                <p className="font-medium text-nx-text-primary">{entry.action}</p>
                <p className="text-[11.5px] text-nx-text-muted">
                  {entry.model} · {entry.time}
                </p>
              </div>
              <span
                className={`font-mono text-[12px] font-semibold ${
                  entry.delta.startsWith("+")
                    ? "text-nx-accent"
                    : "text-nx-text-secondary"
                }`}
              >
                {entry.delta}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
