export type BillingInterval = "monthly" | "yearly";

export type PlanId = "free-explorer" | "ai-plus";

export type CurrencyCode = "INR";

export interface PlanEntitlementPolicy {
  numericConfigured: boolean;
  dailyQuotaLabel: string;
  monthlyQuotaLabel: string;
  creditAllocationLabel: string;
  modelAccessPolicy: string;
  rateLimitPolicy: string;
}

export interface ComparisonCellMeta {
  access: string;
  detail: string;
}

export interface PlanFeatureMatrix {
  workspace: string;
  academy: string;
  promptCoach: string;
  memory: string;
  playground: string;
}

export type PlanFeatureDetailMatrix = Record<
  keyof PlanFeatureMatrix,
  ComparisonCellMeta
>;

export interface AdminPlanConfig {
  id: PlanId;
  name: string;
  badge: string;
  icon: "layers" | "sparkles";
  active: boolean;
  featured: boolean;
  currency: CurrencyCode;
  /** Major currency units (e.g. INR rupees), null when awaiting admin pricing configuration. */
  monthlyPriceAmount: number | null;
  /** Major currency units (e.g. INR rupees), null when awaiting admin pricing configuration. */
  yearlyPriceAmount: number | null;
  alwaysFree: boolean;
  billingMetadata: {
    monthlyFrequencyLabel: string;
    yearlyFrequencyLabel: string;
    monthlyBillingSummary: string;
    yearlyBillingSummary: string;
  };
  summary: string;
  usageTriggerLabel: string;
  entitlements: PlanEntitlementPolicy;
  featureMatrix: PlanFeatureMatrix;
  comparisonDetails: PlanFeatureDetailMatrix;
  highlights: readonly string[];
  ctaLabel: string;
  ctaHref: string;
}

export interface CheckoutIntegrationStatus {
  configured: boolean;
  provider: string | null;
  requiresAuthentication: boolean;
  serverValidated: boolean;
  reason: string;
}

/**
 * Current server checkout integration descriptor.
 * Update on server hydration when payment provider and database entitlements are attached.
 */
export const CHECKOUT_INTEGRATION_STATUS: CheckoutIntegrationStatus = {
  configured: false,
  provider: null,
  requiresAuthentication: true,
  serverValidated: true,
  reason:
    "Server payment gateway and database subscription sync are not yet connected in this environment.",
};

/**
 * Initial two-plan launch configuration preserving MY NEW IDEA decisions:
 * Free Explorer (capped configurable launch access) + AI Plus (higher configurable access).
 * Prices use null for AI Plus until populated by the admin pricing backend — never fabricated.
 */
export const ADMIN_PRICING_PLANS: readonly AdminPlanConfig[] = [
  {
    id: "free-explorer",
    name: "Free Explorer",
    badge: "START FREE",
    icon: "layers",
    active: true,
    featured: false,
    currency: "INR",
    monthlyPriceAmount: 0,
    yearlyPriceAmount: 0,
    alwaysFree: true,
    billingMetadata: {
      monthlyFrequencyLabel: "Always free",
      yearlyFrequencyLabel: "Always free",
      monthlyBillingSummary: "Usage limits apply · Server-configurable entitlements",
      yearlyBillingSummary: "Usage limits apply · Server-configurable entitlements",
    },
    summary:
      "Start learning structured prompting and working inside the adaptive workspace.",
    usageTriggerLabel: "Configurable usage limits",
    entitlements: {
      numericConfigured: false,
      dailyQuotaLabel: "Daily usage limits apply (server-configurable)",
      monthlyQuotaLabel: "Monthly usage limits apply (server-configurable)",
      creditAllocationLabel: "Starter AI credits · No unlimited credits",
      modelAccessPolicy: "Standard efficiency models only (costly models restricted)",
      rateLimitPolicy: "Abuse prevention & per-minute rate limits active",
    },
    featureMatrix: {
      workspace: "Basic",
      academy: "Beginner",
      promptCoach: "Basic",
      memory: "Essential",
      playground: "Limited",
    },
    comparisonDetails: {
      workspace: { access: "Basic", detail: "Core workspace flow" },
      academy: { access: "Beginner", detail: "Stage 01 foundation track" },
      promptCoach: { access: "Basic", detail: "Starter prompt hints" },
      memory: { access: "Essential", detail: "Session-scoped notes" },
      playground: { access: "Limited", detail: "Starter presets & caps" },
    },
    highlights: [
      "Basic AI Workspace",
      "Beginner Academy",
      "Basic Prompt Coach",
      "Essential Memory",
      "Starter Prompt Playground",
    ],
    ctaLabel: "Start for Free",
    ctaHref: "#get-started",
  },
  {
    id: "ai-plus",
    name: "AI Plus",
    badge: "MORE ROOM TO CREATE",
    icon: "sparkles",
    active: true,
    featured: true,
    currency: "INR",
    monthlyPriceAmount: null,
    yearlyPriceAmount: null,
    alwaysFree: false,
    billingMetadata: {
      monthlyFrequencyLabel: "Billed Monthly (configurable)",
      yearlyFrequencyLabel: "Billed Yearly (configurable)",
      monthlyBillingSummary:
        "Monthly quotas and credit pool governed by active admin plan config",
      yearlyBillingSummary:
        "Annual billing cadence governed by active admin plan config",
    },
    summary:
      "Deeper prompt coaching, expanded academy tracks, and persistent project context for serious builders and learners.",
    usageTriggerLabel: "Higher configurable usage",
    entitlements: {
      numericConfigured: false,
      dailyQuotaLabel: "Higher configurable daily usage allowance",
      monthlyQuotaLabel: "Higher configurable monthly quota (not unlimited)",
      creditAllocationLabel: "Configurable AI credit ledger allocation",
      modelAccessPolicy: "Permitted advanced reasoning models by server policy",
      rateLimitPolicy: "Priority configurable throughput & abuse guardrails",
    },
    featureMatrix: {
      workspace: "Expanded",
      academy: "Full Access",
      promptCoach: "Advanced",
      memory: "Persistent",
      playground: "Expanded",
    },
    comparisonDetails: {
      workspace: { access: "Expanded", detail: "Multi-view workflows" },
      academy: { access: "Full Access", detail: "All 01–05 learning stages" },
      promptCoach: { access: "Advanced", detail: "Deep critiques & diffs" },
      memory: { access: "Persistent", detail: "Cross-project memory" },
      playground: { access: "Expanded", detail: "Full comparison suite" },
    },
    highlights: [
      "Higher configurable AI usage",
      "Advanced Prompt Coach",
      "Expanded Academy tracks",
      "More Prompt Playground capabilities",
      "Persistent project context",
      "Advanced projects and workflows",
    ],
    ctaLabel: "Explore AI Plus",
    ctaHref: "#pricing",
  },
] as const;

export interface ComparisonColumnDefinition {
  key: keyof PlanFeatureMatrix;
  label: string;
  icon: "monitor" | "graduation-cap" | "sparkles" | "layers" | "play";
}

export const COMPARISON_COLUMNS: readonly ComparisonColumnDefinition[] = [
  { key: "workspace", label: "AI Workspace", icon: "monitor" },
  { key: "academy", label: "Academy", icon: "graduation-cap" },
  { key: "promptCoach", label: "Prompt Coach", icon: "sparkles" },
  { key: "memory", label: "Memory", icon: "layers" },
  { key: "playground", label: "Playground", icon: "play" },
] as const;

export function formatInrAmount(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface ResolvedPlanPriceView {
  headline: string;
  isConfiguredPrice: boolean;
  frequencyLabel: string;
  billingSummary: string;
  savingsBadge: string | null;
}

export function resolvePlanPriceView(
  plan: AdminPlanConfig,
  interval: BillingInterval,
): ResolvedPlanPriceView {
  if (plan.alwaysFree) {
    return {
      headline: formatInrAmount(0),
      isConfiguredPrice: true,
      frequencyLabel:
        interval === "yearly"
          ? plan.billingMetadata.yearlyFrequencyLabel
          : plan.billingMetadata.monthlyFrequencyLabel,
      billingSummary:
        interval === "yearly"
          ? plan.billingMetadata.yearlyBillingSummary
          : plan.billingMetadata.monthlyBillingSummary,
      savingsBadge: null,
    };
  }

  const configuredAmount =
    interval === "yearly" ? plan.yearlyPriceAmount : plan.monthlyPriceAmount;

  const frequencyLabel =
    interval === "yearly"
      ? plan.billingMetadata.yearlyFrequencyLabel
      : plan.billingMetadata.monthlyFrequencyLabel;

  const billingSummary =
    interval === "yearly"
      ? plan.billingMetadata.yearlyBillingSummary
      : plan.billingMetadata.monthlyBillingSummary;

  if (configuredAmount === null) {
    return {
      headline: "Admin-configurable price",
      isConfiguredPrice: false,
      frequencyLabel,
      billingSummary,
      savingsBadge: null,
    };
  }

  // Only surface real savings if both monthly and yearly configured prices mathematically support one
  let savingsBadge: string | null = null;
  if (
    interval === "yearly" &&
    plan.monthlyPriceAmount !== null &&
    plan.yearlyPriceAmount !== null &&
    plan.monthlyPriceAmount > 0
  ) {
    const annualAtMonthlyRate = plan.monthlyPriceAmount * 12;
    if (plan.yearlyPriceAmount < annualAtMonthlyRate) {
      const pct = Math.round(
        ((annualAtMonthlyRate - plan.yearlyPriceAmount) / annualAtMonthlyRate) *
          100,
      );
      if (pct > 0) {
        savingsBadge = `Save ${pct}% annually`;
      }
    }
  }

  return {
    headline: formatInrAmount(configuredAmount),
    isConfiguredPrice: true,
    frequencyLabel,
    billingSummary,
    savingsBadge,
  };
}
