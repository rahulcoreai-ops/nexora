"use client";

import Link from "next/link";
import { CustomerPortalShell } from "@/components/dashboard/portal/customer-portal-shell";
import { PortalAcademy } from "@/components/dashboard/portal/portal-academy";
import { PortalAchievements } from "@/components/dashboard/portal/portal-achievements";
import { PortalLibrary } from "@/components/dashboard/portal/portal-library";
import { PortalOverview } from "@/components/dashboard/portal/portal-overview";
import { PortalPlayground } from "@/components/dashboard/portal/portal-playground";
import { PortalPracticeLab } from "@/components/dashboard/portal/portal-practice-lab";
import { PortalProfileSettings } from "@/components/dashboard/portal/portal-profile-settings";
import { PortalProjects } from "@/components/dashboard/portal/portal-projects";
import { PortalSubscription } from "@/components/dashboard/portal/portal-subscription";
import { PortalUsageCredits } from "@/components/dashboard/portal/portal-usage-credits";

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
  return (
    <CustomerPortalShell
      activeSection={section}
      title={meta.title}
      subtitle={meta.subtitle}
      category={meta.category}
    >
      {section === "overview" ? <PortalOverview /> : null}
      {section === "projects" ? <PortalProjects /> : null}
      {section === "playground" ? <PortalPlayground /> : null}
      {section === "library" ? <PortalLibrary /> : null}
      {section === "academy" ? <PortalAcademy /> : null}
      {section === "practice" ? <PortalPracticeLab /> : null}
      {section === "achievements" ? <PortalAchievements /> : null}
      {section === "usage" ? <PortalUsageCredits /> : null}
      {section === "billing" ? <PortalSubscription /> : null}
      {section === "profile" ? (
        <PortalProfileSettings initialTab="profile" />
      ) : null}
      {section === "settings" ? (
        <PortalProfileSettings initialTab="preferences" />
      ) : null}
      {section === "security" ? (
        <PortalProfileSettings initialTab="security" />
      ) : null}

      {section !== "overview" &&
      section !== "projects" &&
      section !== "playground" &&
      section !== "library" &&
      section !== "academy" &&
      section !== "practice" &&
      section !== "achievements" &&
      section !== "usage" &&
      section !== "billing" &&
      section !== "profile" &&
      section !== "settings" &&
      section !== "security" ? (
        <section className="nx-auth-card-glass rounded-3xl p-6 sm:p-8">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-nx-accent">
            {meta.category}
          </p>
          <h2 className="mt-1.5 font-heading text-xl font-semibold text-nx-text-primary sm:text-2xl">
            {meta.title}
          </h2>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-nx-text-secondary">
            {meta.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center rounded-full bg-nx-accent px-5 text-[13px] font-semibold text-nx-accent-contrast transition-colors hover:bg-nx-accent-hover"
            >
              Open AI Workspace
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
      ) : null}
    </CustomerPortalShell>
  );
}
