"use client";

import { useState } from "react";
import type { TaskPlan as TaskPlanType } from "@/components/dashboard/chat/chat-types";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface TaskPlanProps {
  plan: TaskPlanType;
}

export function TaskPlan({ plan }: TaskPlanProps) {
  const [expanded, setExpanded] = useState(true);
  const completedCount = plan.items.filter(
    (item) => item.status === "completed",
  ).length;

  return (
    <div
      data-testid="task-plan-card"
      className="mt-3 rounded-2xl border border-nx-border/75 bg-nx-surface/60 px-3.5 py-2.5 text-[12.5px]"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full cursor-pointer items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-nx-accent"
      >
        <div className="flex min-w-0 items-center gap-2">
          <AnimatedIcon
            name="list-checks"
            size={13.5}
            animated={false}
            className="shrink-0 text-nx-accent"
          />
          <span className="truncate font-medium text-nx-text-primary">
            {plan.title}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-[10.5px] text-nx-text-muted">
            {completedCount}/{plan.items.length}
          </span>
          <AnimatedIcon
            name="chevron-down"
            size={12}
            animated={false}
            className={`text-nx-text-muted transition-transform duration-150 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {expanded ? (
        <ul className="mt-2.5 space-y-1.5 border-t border-nx-border/50 pt-2">
          {plan.items.map((item) => {
            const done = item.status === "completed";
            return (
              <li
                key={item.id}
                className="flex items-start justify-between gap-2 text-[12px]"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <span
                    aria-hidden="true"
                    className={`mt-1 inline-flex size-3.5 shrink-0 items-center justify-center rounded-full border ${
                      done
                        ? "border-nx-accent/70 bg-nx-accent/15 text-nx-accent"
                        : "border-nx-border-strong text-nx-text-muted"
                    }`}
                  >
                    {done ? (
                      <AnimatedIcon name="check" size={9} animated={false} />
                    ) : null}
                  </span>
                  <span className="text-nx-text-secondary">{item.title}</span>
                </div>
                <span className="shrink-0 font-mono text-[10px] uppercase text-nx-text-muted">
                  {item.status}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
