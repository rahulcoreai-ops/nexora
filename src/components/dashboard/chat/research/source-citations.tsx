"use client";

import { useState } from "react";
import type {
  ResearchResult,
  SourceCitation,
} from "@/components/dashboard/chat/chat-types";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Badge } from "@/ui/components/Badge";

interface SourceCitationsProps {
  research: ResearchResult;
}

export function SourceCitations({ research }: SourceCitationsProps) {
  const [selectedCitation, setSelectedCitation] =
    useState<SourceCitation | null>(research.citations[0] ?? null);

  return (
    <section
      data-testid="research-citations-panel"
      aria-label="Research summary and source citations"
      className="mt-3 space-y-2.5 rounded-2xl border border-nx-border/75 bg-nx-surface/55 p-3.5 text-[12.5px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-nx-border/50 pb-2">
        <div className="flex items-center gap-2">
          <AnimatedIcon
            name="book-open-text"
            size={13.5}
            animated={false}
            className="text-nx-accent"
          />
          <span className="font-medium text-nx-text-primary">
            Research Summary & Sources
          </span>
        </div>
        <Badge variant="muted" size="sm" className="font-mono text-[10px]">
          Demo Reference Preview
        </Badge>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-nx-border/60 bg-nx-bg/50 p-2.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-text-muted">
            Sourced Summary
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-nx-text-secondary">
            {research.sourcedSummary}
          </p>
        </div>
        <div className="rounded-xl border border-nx-border/60 bg-nx-bg/50 p-2.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-accent">
            Generated Interpretation
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-nx-text-secondary">
            {research.interpretation}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-text-muted">
          Sources
        </span>
        {research.citations.map((cit) => {
          const active = selectedCitation?.id === cit.id;
          return (
            <button
              key={cit.id}
              type="button"
              data-testid={`citation-chip-${cit.index}`}
              onClick={() =>
                setSelectedCitation((prev) =>
                  prev?.id === cit.id ? null : cit,
                )
              }
              aria-expanded={active}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-nx-accent ${
                active
                  ? "border-nx-accent/65 bg-nx-accent/15 text-nx-text-primary"
                  : "border-nx-border-strong/70 bg-nx-bg/60 text-nx-text-secondary hover:border-nx-accent/45"
              }`}
            >
              <span className="font-mono text-[10px] text-nx-accent">
                [{cit.index}]
              </span>
              <span className="max-w-[160px] truncate">{cit.domain}</span>
            </button>
          );
        })}
      </div>

      {selectedCitation ? (
        <div
          data-testid="citation-detail-card"
          className="rounded-xl border border-nx-border/65 bg-nx-bg/65 p-2.5 text-[12px]"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-medium text-nx-text-primary">
                [{selectedCitation.index}] {selectedCitation.title}
              </p>
              <p className="font-mono text-[10.5px] text-nx-text-muted">
                {selectedCitation.domain}
              </p>
            </div>
            <a
              href={selectedCitation.url}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-nx-border-strong/70 px-2 py-0.5 text-[10.5px] text-nx-text-secondary hover:border-nx-accent/55 hover:text-nx-text-primary"
            >
              <span>Inspect</span>
              <AnimatedIcon name="arrow-up-right" size={10} animated={false} />
            </a>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-nx-text-secondary">
            {selectedCitation.excerpt}
          </p>
        </div>
      ) : null}

      <p className="text-[11px] text-nx-text-muted">{research.caveat}</p>
    </section>
  );
}
