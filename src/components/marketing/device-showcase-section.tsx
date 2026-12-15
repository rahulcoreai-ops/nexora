"use client";

import { useState } from "react";
import { NexoraWorkspacePreview } from "@/components/marketing/workspace-preview";
import { MotionReveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

type DeviceTab = "all" | "desktop" | "tablet" | "mobile";

const DEVICE_TABS: readonly { id: DeviceTab; label: string; widths: string }[] = [
  { id: "all", label: "All Breakpoints", widths: "1440px – 360px" },
  { id: "desktop", label: "Desktop", widths: "1440px · 1280px · 1024px" },
  { id: "tablet", label: "Tablet", widths: "768px" },
  { id: "mobile", label: "Mobile", widths: "430px · 390px · 360px" },
];

export function DeviceShowcaseSection() {
  const [activeDevice, setActiveDevice] = useState<DeviceTab>("all");

  const showDesktop = activeDevice === "all" || activeDevice === "desktop";
  const showTablet = activeDevice === "all" || activeDevice === "tablet";
  const showMobile = activeDevice === "all" || activeDevice === "mobile";

  return (
    <section
      id="devices"
      data-river-stage="application"
      aria-labelledby="devices-heading"
      className="border-b border-nx-border/70 py-14 sm:py-20"
    >
      <Container>
        <MotionReveal className="space-y-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <SectionHeading
              id="devices-heading"
              eyebrow="Cross-Device Experience"
              heading="One adaptive workspace across desktop, tablet, and mobile"
              description="Each screen size uses a deliberate layout: full sidebar navigation on desktop, compact strip navigation on tablet, and single-column task flow on mobile."
            />
            <Badge variant="neutral" className="self-start lg:self-auto">
              Native Responsive Frames · PWA-Ready Architecture
            </Badge>
          </div>

          <div
            role="tablist"
            aria-label="Device layout previews"
            className="flex flex-wrap gap-2"
          >
            {DEVICE_TABS.map((tab) => {
              const selected = tab.id === activeDevice;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveDevice(tab.id)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    selected
                      ? "border-nx-accent bg-nx-accent text-nx-accent-contrast"
                      : "border-nx-border bg-nx-surface text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="hidden font-mono text-[10px] opacity-80 sm:inline">
                    {tab.widths}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {showDesktop ? (
              <div
                className={`space-y-3 ${
                  activeDevice === "desktop" ? "lg:col-span-12" : "lg:col-span-12"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-nx-accent">
                    Desktop Frame · 1440px / 1280px / 1024px
                  </span>
                  <span className="font-mono text-[11px] text-nx-text-secondary">
                    Sidebar + Multi-Column Canvas
                  </span>
                </div>
                <div className="overflow-x-auto rounded-3xl border border-nx-border-strong bg-nx-bg-secondary/45 p-3 sm:p-5">
                  <div className="min-w-[640px] lg:min-w-0">
                    <NexoraWorkspacePreview mode="desktop" interactive={false} />
                  </div>
                </div>
              </div>
            ) : null}

            {showTablet ? (
              <div
                className={`space-y-3 ${
                  activeDevice === "tablet" ? "lg:col-span-12" : "lg:col-span-7"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-nx-accent">
                    Tablet Frame · 768px
                  </span>
                  <span className="font-mono text-[11px] text-nx-text-secondary">
                    Top Strip Nav + Reflowed Grid
                  </span>
                </div>
                <div className="overflow-x-auto rounded-3xl border border-nx-border-strong bg-nx-bg-secondary/45 p-3 sm:p-4">
                  <div className="min-w-[460px] sm:min-w-0">
                    <NexoraWorkspacePreview mode="tablet" interactive={false} />
                  </div>
                </div>
              </div>
            ) : null}

            {showMobile ? (
              <div
                className={`space-y-3 ${
                  activeDevice === "mobile" ? "lg:col-span-12" : "lg:col-span-5"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-nx-accent">
                    Mobile Frame · 430px / 390px / 360px
                  </span>
                  <span className="font-mono text-[11px] text-nx-text-secondary">
                    Single-Column + 2-Up Task Chips
                  </span>
                </div>
                <div className="mx-auto w-full max-w-[390px] rounded-[2rem] border-2 border-nx-border-strong bg-nx-bg-secondary/45 p-3">
                  <NexoraWorkspacePreview mode="mobile" interactive={false} />
                </div>
              </div>
            ) : null}
          </div>
        </MotionReveal>
      </Container>
    </section>
  );
}
