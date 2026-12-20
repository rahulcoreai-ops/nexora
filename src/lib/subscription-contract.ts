import {
  ADMIN_PRICING_PLANS,
  CHECKOUT_INTEGRATION_STATUS,
  type AdminPlanConfig,
  type BillingInterval,
  type PlanId,
} from "@/config/pricing";

export interface CheckoutIntentPayload {
  planId: PlanId;
  billingInterval: BillingInterval;
  /** Security contract: frontend never transmits price amounts or entitlement grants. */
  clientPriceOverrideAllowed: false;
  clientEntitlementGrantAllowed: false;
}

export interface SubscriptionActionOutcome {
  status:
    | "ready_onboarding"
    | "already_active_plan"
    | "checkout_unconfigured"
    | "checkout_ready";
  planId: PlanId;
  billingInterval: BillingInterval;
  title: string;
  message: string;
  payload: CheckoutIntentPayload;
}

export function buildCheckoutIntentPayload(
  planId: PlanId,
  billingInterval: BillingInterval,
): CheckoutIntentPayload {
  return {
    planId,
    billingInterval,
    clientPriceOverrideAllowed: false,
    clientEntitlementGrantAllowed: false,
  };
}

export function resolveSubscriptionAction(options: {
  plan: AdminPlanConfig;
  billingInterval: BillingInterval;
  isAuthenticated?: boolean;
  currentUserPlanId?: PlanId | null;
}): SubscriptionActionOutcome {
  const {
    plan,
    billingInterval,
    isAuthenticated = false,
    currentUserPlanId = null,
  } = options;

  const payload = buildCheckoutIntentPayload(plan.id, billingInterval);

  if (currentUserPlanId === plan.id) {
    return {
      status: "already_active_plan",
      planId: plan.id,
      billingInterval,
      title: `${plan.name} is your current plan`,
      message:
        "No duplicate subscription was created. Quotas remain managed by server entitlements.",
      payload,
    };
  }

  if (plan.alwaysFree) {
    return {
      status: "ready_onboarding",
      planId: plan.id,
      billingInterval,
      title: isAuthenticated
        ? "Free Explorer account onboarding ready"
        : "Registration required for Free Explorer",
      message:
        "Free Explorer operates under server-configured daily/monthly quotas and rate limits. Continue to onboarding below when account services are connected.",
      payload,
    };
  }

  if (!CHECKOUT_INTEGRATION_STATUS.configured) {
    return {
      status: "checkout_unconfigured",
      planId: plan.id,
      billingInterval,
      title: `AI Plus (${billingInterval === "yearly" ? "Yearly" : "Monthly"}) checkout not yet configured`,
      message:
        "Selection recorded for inspection only: no payment provider is configured, no charge occurred, and client selection cannot activate AI Plus entitlements without server verification.",
      payload,
    };
  }

  return {
    status: "checkout_ready",
    planId: plan.id,
    billingInterval,
    title: "Proceeding to server-validated checkout",
    message: `Preparing ${plan.name} (${billingInterval}) session via server authority.`,
    payload,
  };
}

export function getActivePricingPlans(
  plans: readonly AdminPlanConfig[] = ADMIN_PRICING_PLANS,
): readonly AdminPlanConfig[] {
  return plans.filter((plan) => plan.active);
}
