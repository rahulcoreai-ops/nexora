"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MotionReveal } from "@/components/motion/reveal";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Container } from "@/components/ui/container";
import {
  ADMIN_PRICING_PLANS,
  CHECKOUT_INTEGRATION_STATUS,
  COMPARISON_COLUMNS,
  resolvePlanPriceView,
  type AdminPlanConfig,
  type BillingInterval,
  type PlanId,
} from "@/config/pricing";
import {
  getActivePricingPlans,
  resolveSubscriptionAction,
  type SubscriptionActionOutcome,
} from "@/lib/subscription-contract";

interface PricingSectionProps {
  plans?: readonly AdminPlanConfig[];
  initialInterval?: BillingInterval;
  isAuthenticated?: boolean;
  currentUserPlanId?: PlanId | null;
}

const PILL_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 30,
};

export function PricingSection({
  plans = ADMIN_PRICING_PLANS,
  initialInterval = "monthly",
  isAuthenticated = false,
  currentUserPlanId = null,
}: PricingSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [billingInterval, setBillingInterval] =
    useState<BillingInterval>(initialInterval);
  const [expandedUsagePlan, setExpandedUsagePlan] = useState<PlanId | null>(
    null,
  );
  const [actionOutcome, setActionOutcome] =
    useState<SubscriptionActionOutcome | null>(null);
  const [showTransparencyNote, setShowTransparencyNote] = useState(false);

  const activePlans = getActivePricingPlans(plans);

  const handleIntervalChange = (nextInterval: BillingInterval) => {
    setBillingInterval(nextInterval);
    setActionOutcome(null);
    dispatchRiverPulse("clarity", 0.45);
  };

  const handlePlanAction = (plan: AdminPlanConfig) => {
    const outcome = resolveSubscriptionAction({
      plan,
      billingInterval,
      isAuthenticated,
      currentUserPlanId,
    });
    setActionOutcome(outcome);
    dispatchRiverPulse("clarity", 0.75);

    if (
      outcome.status === "ready_onboarding" &&
      typeof document !== "undefined"
    ) {
      const target = document.getElementById("get-started");
      if (target && typeof target.scrollIntoView === "function") {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    }
  };

  return (
    <section
      id="pricing"
      data-river-stage="clarity"
      aria-labelledby="pricing-heading"
      className="relative border-b border-nx-border/70 py-9 sm:py-10"
    >
      <Container>
        <MotionReveal className="space-y-4 lg:space-y-5">
          {/* Centered Pricing Hero */}
          <div className="mx-auto max-w-4xl space-y-2 text-center">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-nx-accent">
              Launch Plans
            </p>

            <h2
              id="pricing-heading"
              className="font-heading text-[1.8rem] font-semibold leading-[1.1] tracking-[-0.03em] text-nx-text-primary sm:text-[2.15rem] lg:text-[2.35rem]"
            >
              Start free. Expand{" "}
              <span className="text-nx-accent">your intelligence</span> when
              you&apos;re ready.
            </h2>

            <p className="mx-auto max-w-2xl text-[13.5px] leading-[1.5] text-nx-text-secondary sm:text-[0.92rem]">
              Flexible plans with configurable quotas and transparent
              entitlements for your AI workspace, learning, and creative
              workflows.
            </p>
          </div>

          {/* Monthly / Yearly Segmented Billing Toggle */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <span className="hidden text-xs font-medium text-nx-text-secondary sm:inline">
              Flexible billing
            </span>

            <div
              role="group"
              aria-label="Billing interval selector"
              className="nx-glass-pill inline-flex items-center rounded-full border border-nx-border-strong/75 p-1"
            >
              {(["monthly", "yearly"] as const).map((intervalOption) => {
                const isSelected = billingInterval === intervalOption;
                const label =
                  intervalOption === "monthly" ? "Monthly" : "Yearly";
                return (
                  <button
                    key={intervalOption}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleIntervalChange(intervalOption)}
                    className={`relative inline-flex min-h-[36px] max-md:min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-4 py-1 text-[12.5px] font-medium no-underline transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                      isSelected
                        ? "font-semibold text-nx-accent-contrast"
                        : "text-nx-text-secondary hover:text-nx-text-primary"
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="pricing-billing-indicator"
                        transition={
                          prefersReducedMotion ? { duration: 0 } : PILL_SPRING
                        }
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-nx-accent shadow-[0_0_20px_-6px_var(--nx-accent-glow)]"
                      />
                    ) : null}
                    <AnimatedIcon
                      name={
                        intervalOption === "monthly"
                          ? "calendar"
                          : "calendar-days"
                      }
                      size={14}
                      animated={false}
                      className="relative z-10"
                    />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            <span
              data-testid="pricing-billing-cadence-label"
              className="text-xs font-medium text-nx-text-secondary"
            >
              {billingInterval === "yearly"
                ? "Annual billing"
                : "Monthly billing"}
            </span>
          </div>

          {/* Dual Compact Launch Plan Cards */}
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2 lg:gap-5">
            {activePlans.map((plan) => {
              const priceView = resolvePlanPriceView(plan, billingInterval);
              const isUsageExpanded = expandedUsagePlan === plan.id;
              const isCurrentPlan = currentUserPlanId === plan.id;

              return (
                <article
                  key={plan.id}
                  data-testid={`pricing-card-${plan.id}`}
                  className={`flex flex-col rounded-[20px] p-4 sm:px-5 sm:py-4 ${
                    plan.featured
                      ? "nx-pricing-plus-card"
                      : "nx-pricing-explorer-card"
                  }`}
                >
                  <div className="flex flex-1 flex-col gap-2">
                    {/* Plan Header + Badge */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl border ${
                            plan.featured
                              ? "border-nx-accent/55 bg-nx-accent/14 text-nx-accent shadow-[0_0_18px_-8px_var(--nx-accent-glow)]"
                              : "border-nx-border-strong/75 bg-nx-surface-elevated/70 text-nx-accent"
                          }`}
                        >
                          <AnimatedIcon
                            name={plan.icon}
                            size={17}
                            animated={false}
                          />
                        </span>
                        <h3 className="font-heading text-lg font-semibold tracking-tight text-nx-text-primary sm:text-[1.25rem]">
                          {plan.name}
                        </h3>
                      </div>

                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] ${
                          plan.featured
                            ? "border-nx-accent/50 bg-nx-accent-subtle text-nx-accent"
                            : "border-nx-border-strong/75 bg-nx-surface-elevated/60 text-nx-accent/90"
                        }`}
                      >
                        {plan.badge}
                      </span>
                    </div>

                    {/* Price & Frequency Display */}
                    <div
                      data-testid={`pricing-price-${plan.id}`}
                      className="space-y-0.5"
                    >
                      {plan.alwaysFree ? (
                        <div className="flex flex-wrap items-baseline gap-2.5">
                          <span className="font-heading text-[1.85rem] leading-none font-semibold tracking-tight text-nx-text-primary sm:text-[2rem]">
                            {priceView.headline}
                          </span>
                          <span className="text-[13px] text-nx-text-secondary">
                            {priceView.frequencyLabel}
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`font-heading font-semibold tracking-tight leading-tight ${
                                priceView.isConfiguredPrice
                                  ? "text-[1.85rem] text-nx-text-primary sm:text-[2rem]"
                                  : "text-[1.25rem] text-nx-accent sm:text-[1.4rem]"
                              }`}
                            >
                              {priceView.headline}
                            </span>
                            {priceView.savingsBadge ? (
                              <span className="rounded-full border border-nx-accent/45 bg-nx-accent/12 px-2.5 py-0.5 font-mono text-[10px] font-medium text-nx-accent">
                                {priceView.savingsBadge}
                              </span>
                            ) : null}
                          </div>
                          <p className="text-[12px] text-nx-text-secondary">
                            {priceView.frequencyLabel}
                          </p>
                        </>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-[13px] leading-[1.45] text-nx-text-secondary">
                      {plan.summary}
                    </p>

                    {/* Expandable Configurable Usage Limits Accordion */}
                    <div className="rounded-xl border border-nx-border-strong/75 bg-nx-bg-secondary/60">
                      <button
                        type="button"
                        aria-expanded={isUsageExpanded}
                        aria-controls={`usage-details-${plan.id}`}
                        onClick={() =>
                          setExpandedUsagePlan((prev) =>
                            prev === plan.id ? null : plan.id,
                          )
                        }
                        className="flex min-h-[36px] max-md:min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-left text-[12px] font-medium text-nx-text-primary transition-colors hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                      >
                        <span className="inline-flex items-center gap-2">
                          <AnimatedIcon
                            name="sliders"
                            size={13}
                            animated={false}
                            className="text-nx-accent"
                          />
                          <span>{plan.usageTriggerLabel}</span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex text-nx-text-secondary transition-transform duration-150 ${
                            isUsageExpanded ? "rotate-90 text-nx-accent" : ""
                          }`}
                        >
                          <AnimatedIcon
                            name="chevron-right"
                            size={13}
                            animated={false}
                          />
                        </span>
                      </button>

                      {isUsageExpanded ? (
                        <div
                          id={`usage-details-${plan.id}`}
                          className="space-y-1 border-t border-nx-border/70 px-3 py-2.5 font-mono text-[11px] leading-snug text-nx-text-secondary"
                        >
                          <p>{plan.entitlements.dailyQuotaLabel}</p>
                          <p>{plan.entitlements.monthlyQuotaLabel}</p>
                          <p>{plan.entitlements.creditAllocationLabel}</p>
                          <p>{plan.entitlements.modelAccessPolicy}</p>
                          <p>{plan.entitlements.rateLimitPolicy}</p>
                        </div>
                      ) : null}
                    </div>

                    {/* Feature Highlights Checklist */}
                    <ul className="space-y-1 pt-0.5">
                      {plan.highlights.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-[12.5px] leading-[1.35] text-nx-text-primary sm:text-[13px]"
                        >
                          <AnimatedIcon
                            name="check"
                            size={14}
                            animated={false}
                            className="mt-0.5 shrink-0 text-nx-accent"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Aligned Bottom Card CTA */}
                  <button
                    type="button"
                    disabled={isCurrentPlan}
                    data-testid={`pricing-cta-${plan.id}`}
                    onClick={() => handlePlanAction(plan)}
                    className={`mt-3 inline-flex min-h-[42px] max-md:min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-2 text-[13px] font-semibold no-underline transition-[background-color,border-color,color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent disabled:cursor-default disabled:opacity-65 ${
                      plan.featured
                        ? "border-transparent bg-nx-accent text-nx-accent-contrast shadow-[0_0_24px_-6px_var(--nx-accent-glow)] hover:bg-nx-accent-hover"
                        : "nx-glass-pill border-nx-accent/55 text-nx-text-primary hover:border-nx-accent hover:bg-nx-accent/10"
                    }`}
                  >
                    <span>
                      {isCurrentPlan ? `Current Plan · ${plan.name}` : plan.ctaLabel}
                    </span>
                    {!isCurrentPlan ? (
                      <AnimatedIcon
                        name="arrow-up-right"
                        size={14}
                        animated={false}
                      />
                    ) : null}
                  </button>
                </article>
              );
            })}
          </div>

          {/* Honest Checkout / Subscription Selection Status Panel */}
          {actionOutcome ? (
            <div
              role="status"
              aria-live="polite"
              data-testid="pricing-action-status"
              className="nx-glass-panel rounded-2xl border border-nx-accent/45 px-5 py-3.5"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div className="space-y-0.5">
                  <p className="font-heading text-sm font-semibold text-nx-text-primary">
                    {actionOutcome.title}
                  </p>
                  <p className="text-xs leading-relaxed text-nx-text-secondary sm:text-[12.5px]">
                    {actionOutcome.message}
                  </p>
                </div>
                <span className="shrink-0 self-start rounded-full border border-nx-border-strong px-3 py-1 font-mono text-[10.5px] text-nx-accent sm:self-center">
                  {actionOutcome.payload.planId} ·{" "}
                  {actionOutcome.payload.billingInterval}
                  {!CHECKOUT_INTEGRATION_STATUS.configured
                    ? " · server checkout pending"
                    : ""}
                </span>
              </div>
            </div>
          ) : null}

          {/* Redesigned Plan Comparison Dashboard */}
          <div
            data-testid="pricing-plan-comparison"
            className="nx-pricing-comparison-card rounded-[22px] p-5 sm:p-6"
          >
            {/* Shared Header Bar */}
            <div className="flex flex-col justify-between gap-2 border-b border-nx-border/75 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-nx-accent/40 bg-nx-accent/12 text-nx-accent">
                  <AnimatedIcon
                    name="chart-column"
                    size={17}
                    animated={false}
                  />
                </span>
                <div>
                  <h3 className="font-heading text-base font-semibold text-nx-text-primary sm:text-[1.08rem]">
                    Plan Comparison
                  </h3>
                  <p className="text-xs text-nx-text-secondary sm:text-[13px]">
                    A clear comparison of what each membership includes.
                  </p>
                </div>
              </div>

              <span className="self-start rounded-full border border-nx-border-strong/70 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-nx-text-secondary sm:self-center">
                Entitlement Matrix
              </span>
            </div>

            {/* Desktop & Tablet 6-Column Semantic Table */}
            <div className="hidden overflow-x-auto pt-2 md:block">
              <table className="w-full min-w-[700px] table-fixed border-separate border-spacing-y-2 text-left">
                <thead>
                  <tr className="border-b border-nx-border/60">
                    <th
                      scope="col"
                      className="w-[188px] lg:w-[216px] py-2.5 pl-4 pr-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-nx-text-secondary"
                    >
                      Plan
                    </th>

                    {COMPARISON_COLUMNS.map((col) => (
                      <th
                        key={col.key}
                        scope="col"
                        className="py-2.5 px-3 font-heading text-[12.5px] font-semibold text-nx-text-primary"
                      >
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <AnimatedIcon
                            name={col.icon}
                            size={14}
                            animated={false}
                            className="shrink-0 text-nx-accent"
                          />
                          <span>{col.label}</span>
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {activePlans.map((plan) => (
                    <tr
                      key={plan.id}
                      data-testid={`comparison-row-${plan.id}`}
                      className={
                        plan.featured
                          ? "nx-pricing-comparison-plus-row"
                          : "nx-pricing-comparison-free-row"
                      }
                    >
                      <th
                        scope="row"
                        className={`rounded-l-xl border-y border-l py-3.5 pl-4 pr-3 align-middle ${
                          plan.featured
                            ? "border-nx-accent/35"
                            : "border-nx-border/70"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg border ${
                              plan.featured
                                ? "border-nx-accent/50 bg-nx-accent/15 text-nx-accent"
                                : "border-nx-border-strong/70 bg-nx-surface-elevated/70 text-nx-text-secondary"
                            }`}
                          >
                            <AnimatedIcon
                              name={plan.icon}
                              size={14}
                              animated={false}
                            />
                          </span>
                          <div className="min-w-0">
                            <span className="block font-heading text-[13.5px] font-semibold text-nx-text-primary">
                              {plan.name}
                            </span>
                            <span
                              className={`block font-mono text-[10px] uppercase tracking-wider ${
                                plan.featured
                                  ? "text-nx-accent"
                                  : "text-nx-text-secondary"
                              }`}
                            >
                              {plan.featured ? "Paid Membership" : "Free Tier"}
                            </span>
                          </div>
                        </div>
                      </th>

                      {COMPARISON_COLUMNS.map((col, idx) => {
                        const cell = plan.comparisonDetails[col.key];
                        const isLast = idx === COMPARISON_COLUMNS.length - 1;
                        return (
                          <td
                            key={col.key}
                            className={`border-y py-3.5 px-3 align-middle ${
                              plan.featured
                                ? "border-nx-accent/35"
                                : "border-nx-border/70"
                            } ${
                              isLast
                                ? "rounded-r-xl border-r"
                                : ""
                            }`}
                          >
                            <div className="space-y-0.5">
                              <span
                                className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium ${
                                  plan.featured
                                    ? "text-nx-text-primary"
                                    : "text-nx-text-primary/90"
                                }`}
                              >
                                <AnimatedIcon
                                  name="check"
                                  size={12}
                                  animated={false}
                                  className="shrink-0 text-nx-accent"
                                />
                                <span>{cell.access}</span>
                              </span>
                              <span className="block pl-4.5 text-[11px] leading-tight text-nx-text-secondary">
                                {cell.detail}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Comparison Cards (Zero Horizontal Overflow) */}
            <div className="mt-4 space-y-3 md:hidden">
              {activePlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-2xl border p-4 space-y-2.5 ${
                    plan.featured
                      ? "nx-pricing-comparison-plus-row border-nx-accent/45"
                      : "nx-pricing-comparison-free-row border-nx-border bg-nx-surface/65"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-nx-border/60 pb-2">
                    <div className="flex items-center gap-2">
                      <AnimatedIcon
                        name={plan.icon}
                        size={15}
                        animated={false}
                        className="text-nx-accent"
                      />
                      <span className="font-heading text-sm font-semibold text-nx-text-primary">
                        {plan.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-nx-accent">
                      {plan.featured ? "Paid Membership" : "Free Tier"}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 gap-2">
                    {COMPARISON_COLUMNS.map((col) => {
                      const cell = plan.comparisonDetails[col.key];
                      return (
                        <div
                          key={col.key}
                          className="flex items-start justify-between gap-3 text-xs"
                        >
                          <dt className="inline-flex items-center gap-1.5 text-nx-text-secondary">
                            <AnimatedIcon
                              name={col.icon}
                              size={13}
                              animated={false}
                              className="shrink-0 text-nx-accent"
                            />
                            <span>{col.label}</span>
                          </dt>
                          <dd className="text-right">
                            <span className="inline-flex items-center gap-1 font-medium text-nx-text-primary">
                              <AnimatedIcon
                                name="check"
                                size={12}
                                animated={false}
                                className="text-nx-accent"
                              />
                              <span>{cell.access}</span>
                            </span>
                            <span className="block text-[10.5px] text-nx-text-secondary">
                              {cell.detail}
                            </span>
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              ))}
            </div>
          </div>

          {/* Transparent Configurable Usage & Entitlement Footer Pill */}
          <div className="flex flex-col items-center gap-2 text-center">
            <button
              type="button"
              aria-expanded={showTransparencyNote}
              aria-controls="pricing-usage-transparency"
              onClick={() => setShowTransparencyNote((prev) => !prev)}
              className="nx-glass-pill inline-flex min-h-[38px] max-md:min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-nx-border-strong/75 px-4.5 py-1.5 text-xs text-nx-text-secondary transition-colors hover:border-nx-accent/55 hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent sm:text-[12.5px]"
            >
              <AnimatedIcon
                name="info"
                size={15}
                animated={false}
                className="shrink-0 text-nx-text-secondary"
              />
              <span>
                Usage limits and entitlements are configurable. No deceptive
                promises.
              </span>
            </button>

            {showTransparencyNote ? (
              <p
                id="pricing-usage-transparency"
                className="max-w-2xl text-xs leading-relaxed text-nx-text-secondary"
              >
                Free Explorer includes capped daily and monthly quotas. AI Plus
                provides higher configurable quotas and AI credits governed by
                active plan policies, model availability, and server-side rate
                limiting.
              </p>
            ) : null}
          </div>
        </MotionReveal>
      </Container>
    </section>
  );
}
