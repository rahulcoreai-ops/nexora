"use client";

import { useMemo, useState } from "react";
import type {
  ContextItem,
  DiffEntry,
  InsightMetric,
  Recommendation,
  RecordsTableData,
} from "@/components/dashboard/chat/chat-types";
import { AnimatedIcon } from "@/components/ui/animated-icon";

export function RecommendationCards({
  items,
  disabled = false,
  onSelectPrompt,
}: {
  items: readonly Recommendation[];
  disabled?: boolean;
  onSelectPrompt: (prompt: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div
      data-testid="recommendation-cards"
      className="mt-3 grid gap-2 sm:grid-cols-2"
    >
      {items.map((rec) => (
        <button
          key={rec.id}
          type="button"
          disabled={disabled}
          onClick={() => onSelectPrompt(rec.actionPrompt)}
          className="group/rec cursor-pointer rounded-2xl border border-nx-border/75 bg-nx-surface/55 p-3 text-left transition-colors hover:border-nx-accent/55 hover:bg-nx-surface/85 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-nx-accent"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-nx-text-primary">
              {rec.title}
            </span>
            <AnimatedIcon
              name="arrow-right"
              size={12}
              animated={false}
              className="text-nx-text-muted transition-transform group-hover/rec:translate-x-0.5 group-hover/rec:text-nx-accent"
            />
          </div>
          <p className="mt-1 text-[11.5px] text-nx-text-secondary">
            {rec.rationale}
          </p>
          <span className="mt-2 inline-block font-mono text-[10px] text-nx-accent">
            {rec.impact}
          </span>
        </button>
      ))}
    </div>
  );
}

export function ContextCards({ items }: { items: readonly ContextItem[] }) {
  if (items.length === 0) return null;
  return (
    <div data-testid="context-cards" className="mt-3 grid gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="rounded-xl border border-nx-border/70 bg-nx-surface/55 px-3 py-2 text-[12px]"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-nx-text-muted">
            {item.label}
          </span>
          <p className="mt-0.5 font-medium text-nx-text-primary">{item.value}</p>
          <p className="text-[10.5px] text-nx-text-secondary">{item.source}</p>
        </div>
      ))}
    </div>
  );
}

export function InsightCards({ items }: { items: readonly InsightMetric[] }) {
  if (items.length === 0) return null;
  return (
    <div data-testid="insight-cards" className="mt-3 grid gap-2 sm:grid-cols-2">
      {items.map((ins) => (
        <div
          key={ins.id}
          className="rounded-xl border border-nx-border/70 bg-nx-surface/55 px-3 py-2.5 text-[12px]"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] text-nx-text-secondary">
              {ins.label}
            </span>
            {ins.delta ? (
              <span className="font-mono text-[10.5px] text-nx-accent">
                {ins.delta}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 font-heading text-[18px] font-semibold text-nx-text-primary">
            {ins.value}
          </p>
          <p className="text-[11px] text-nx-text-muted">{ins.note}</p>
        </div>
      ))}
    </div>
  );
}

export function DiffTable({ entries }: { entries: readonly DiffEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <div
      data-testid="diff-table"
      className="mt-3 overflow-x-auto rounded-2xl border border-nx-border/75 bg-nx-surface/55 text-[11.5px]"
    >
      <div className="border-b border-nx-border/50 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-nx-text-muted">
        Proposed Diff Preview
      </div>
      <div className="divide-y divide-nx-border/45">
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1 p-3">
            <p className="font-mono text-[11px] text-nx-text-primary">
              {entry.field}
            </p>
            <p className="rounded bg-red-500/10 px-2 py-1 font-mono text-[11px] text-red-400">
              - {entry.before}
            </p>
            <p className="rounded bg-nx-accent/10 px-2 py-1 font-mono text-[11px] text-nx-accent">
              + {entry.after}
            </p>
            {entry.note ? (
              <p className="text-[11px] text-nx-text-muted">{entry.note}</p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export function RecordsTable({ table }: { table: RecordsTableData }) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sortedRows = useMemo(() => {
    if (!sortCol) return table.rows;
    return [...table.rows].sort((a, b) => {
      const av = (a[sortCol] ?? "").toLowerCase();
      const bv = (b[sortCol] ?? "").toLowerCase();
      const cmp = av.localeCompare(bv, undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [sortCol, sortDir, table.rows]);

  const handleSort = (col: string) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  return (
    <div
      data-testid="records-table"
      className="mt-3 overflow-x-auto rounded-2xl border border-nx-border/75 bg-nx-surface/55 text-[12px]"
    >
      <div className="flex items-center justify-between border-b border-nx-border/50 px-3 py-2">
        <span className="font-medium text-nx-text-primary">{table.title}</span>
        <span className="font-mono text-[10px] text-nx-text-muted">
          {table.rows.length} row(s)
        </span>
      </div>
      {sortedRows.length === 0 ? (
        <p className="px-3 py-4 text-center text-[11.5px] text-nx-text-muted">
          No records available.
        </p>
      ) : (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-nx-border/45 text-[10.5px] font-mono uppercase text-nx-text-muted">
              {table.columns.map((col) => {
                const isSorted = sortCol === col;
                return (
                  <th
                    key={col}
                    aria-sort={
                      isSorted
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                    className="px-3 py-2 font-medium"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col)}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
                    >
                      <span>{col}</span>
                      {isSorted ? (
                        <span className="text-nx-accent">
                          {sortDir === "asc" ? "↑" : "↓"}
                        </span>
                      ) : null}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-nx-border/35">
            {sortedRows.map((row, idx) => (
              <tr key={idx}>
                {table.columns.map((col) => (
                  <td key={col} className="px-3 py-2 text-nx-text-secondary">
                    {row[col] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
