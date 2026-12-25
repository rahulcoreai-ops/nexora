"use client";

import { useState } from "react";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { useDemoUser } from "@/lib/demo/demo-user-context";

type BillingCycle = "monthly" | "yearly";

interface PlanOption {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  credits: string;
  highlight?: boolean;
  features: string[];
}

const DEMO_PLANS: PlanOption[] = [
  {
    id: "free-explorer",
    name: "Free Explorer",
    monthlyPrice: 0,
    yearlyPrice: 0,
    credits: "10,000 demo credits / mo",
    features: [
      "AI Workspace chat & tools",
      "Prompt Playground (2 variants)",
      "Academy Foundations track",
      "Up to 5 active projects",
    ],
  },
  {
    id: "pro-creator",
    name: "Pro Creator",
    monthlyPrice: 19,
    yearlyPrice: 15,
    credits: "75,000 demo credits / mo",
    highlight: true,
    features: [
      "Priority adaptive model routing",
      "Unlimited Prompt Library collections",
      "Full Academy & Practice Lab",
      "Unlimited projects & exports",
    ],
  },
  {
    id: "team-studio",
    name: "Team Studio",
    monthlyPrice: 49,
    yearlyPrice: 39,
    credits: "250,000 demo credits / mo",
    features: [
      "Shared team prompt collections",
      "Advanced variant benchmarking",
      "Priority workspace support",
      "Custom role templates",
    ],
  },
];

const DEMO_INVOICES = [
  {
    id: "INV-2026-1201",
    date: "2026-12-01",
    plan: "Free Explorer (Demo)",
    amount: "$0.00",
    status: "Simulated Paid",
  },
  {
    id: "INV-2026-1101",
    date: "2026-11-01",
    plan: "Free Explorer (Demo)",
    amount: "$0.00",
    status: "Simulated Paid",
  },
];

export function PortalSubscription() {
  const { subscription } = useDemoUser();
  const [cycle, setCycle] = useState<BillingCycle>("monthly");
  const [previewPlanId, setPreviewPlanId] = useState<string>(
    subscription.planId || "free-explorer",
  );
  const [modalPlan, setModalPlan] = useState<PlanOption | null>(null);
  const [invoiceModal, setInvoiceModal] = useState<(typeof DEMO_INVOICES)[0] | null>(
    null,
  );
  const [paymentLabel, setPaymentLabel] = useState("Demo Visa •••• 4242");

  const activePlan =
    DEMO_PLANS.find((p) => p.id === previewPlanId) ?? DEMO_PLANS[0];

  return (
    <div data-testid="portal-subscription" className="space-y-6">
      {/* Simulation Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nx-accent/30 bg-nx-accent/10 px-4 py-3 text-[12.5px]">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-nx-accent px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-nx-accent-contrast">
            Frontend Preview
          </span>
          <span className="text-nx-text-primary">
            Subscription changes and invoices are simulated locally. No real payment gateway is connected.
          </span>
        </div>
      </div>

      {/* Current Plan & Payment Method Preview */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="nx-auth-card-glass rounded-2xl p-5 lg:col-span-7">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-accent">
            Active Demo Plan
          </p>
          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-heading text-2xl font-semibold text-nx-text-primary">
              {activePlan.name}
            </h2>
            <span className="font-mono text-[12px] text-nx-text-secondary">
              {activePlan.credits}
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] text-nx-text-secondary">
            Billing cycle: <span className="capitalize">{cycle}</span> · Demo preview mode
          </p>
        </div>

        <div className="nx-auth-card-glass rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
              Payment Method (UI Preview)
            </p>
            <button
              type="button"
              onClick={() =>
                setPaymentLabel((prev) =>
                  prev.includes("4242")
                    ? "Demo Mastercard •••• 8888"
                    : "Demo Visa •••• 4242",
                )
              }
              className="cursor-pointer text-[11.5px] font-medium text-nx-accent hover:underline"
            >
              Switch Preview Card
            </button>
          </div>
          <p className="mt-2 font-heading text-[15px] font-semibold text-nx-text-primary">
            {paymentLabel}
          </p>
          <p className="mt-1 text-[11.5px] text-nx-text-muted">
            Expires 12/29 · Demo placeholder only
          </p>
        </div>
      </div>

      {/* Billing Cycle Toggle + Plan Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-heading text-[16px] font-semibold text-nx-text-primary">
            Compare Plans
          </h3>
          <div className="inline-flex rounded-full border border-nx-border-strong bg-nx-bg-secondary/70 p-0.5">
            {(["monthly", "yearly"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setCycle(mode)}
                className={`cursor-pointer rounded-full px-3.5 py-1 text-[12px] font-medium capitalize transition-colors ${
                  cycle === mode
                    ? "bg-nx-accent text-nx-accent-contrast"
                    : "text-nx-text-secondary hover:text-nx-text-primary"
                }`}
              >
                {mode === "yearly" ? "Yearly (Save 20%)" : "Monthly"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {DEMO_PLANS.map((plan) => {
            const isCurrent = plan.id === previewPlanId;
            const price = cycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                  isCurrent
                    ? "border-nx-accent/60 bg-nx-bg-secondary/85 shadow-lg"
                    : "border-nx-border/80 bg-nx-bg-secondary/55"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-heading text-lg font-semibold text-nx-text-primary">
                      {plan.name}
                    </h4>
                    {isCurrent ? (
                      <span className="rounded-full bg-nx-accent/15 px-2.5 py-0.5 font-mono text-[10px] text-nx-accent">
                        Active Preview
                      </span>
                    ) : plan.highlight ? (
                      <span className="rounded-full border border-nx-accent/35 px-2.5 py-0.5 font-mono text-[10px] text-nx-accent">
                        Popular
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-heading text-3xl font-semibold text-nx-text-primary">
                      ${price}
                    </span>
                    <span className="text-[12px] text-nx-text-muted">
                      / month {cycle === "yearly" && price > 0 ? "(billed yearly)" : ""}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-nx-accent">
                    {plan.credits}
                  </p>

                  <ul className="mt-4 space-y-2 text-[12.5px] text-nx-text-secondary">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <AnimatedIcon
                          name="check"
                          size={13}
                          animated={false}
                          className="text-nx-accent"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => setModalPlan(plan)}
                  className={`mt-5 h-9 w-full rounded-full text-[12.5px] font-semibold transition-colors ${
                    isCurrent
                      ? "cursor-default border border-nx-border text-nx-text-muted"
                      : "cursor-pointer bg-nx-accent text-nx-accent-contrast hover:bg-nx-accent-hover"
                  }`}
                >
                  {isCurrent ? "Current Demo Plan" : `Preview ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Billing History */}
      <div className="nx-auth-card-glass rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-[15px] font-semibold text-nx-text-primary">
            Billing History (Demo Preview)
          </h3>
        </div>
        <div className="mt-3 divide-y divide-nx-border/60">
          {DEMO_INVOICES.map((inv) => (
            <div
              key={inv.id}
              className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-[12.5px]"
            >
              <div>
                <p className="font-mono text-[12px] font-semibold text-nx-text-primary">
                  {inv.id}
                </p>
                <p className="text-[11.5px] text-nx-text-muted">
                  {inv.date} · {inv.plan}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] text-nx-text-primary">
                  {inv.amount}
                </span>
                <button
                  type="button"
                  onClick={() => setInvoiceModal(inv)}
                  className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11px] font-medium text-nx-text-primary hover:border-nx-accent/60"
                >
                  Preview Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upgrade/Downgrade Preview Modal */}
      {modalPlan ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview switch to ${modalPlan.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div className="nx-auth-card-glass w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <h3 className="font-heading text-lg font-semibold text-nx-text-primary">
              Preview Plan Switch: {modalPlan.name}
            </h3>
            <p className="mt-2 text-[13px] text-nx-text-secondary">
              This updates your local frontend demo preview to {modalPlan.name} (
              {modalPlan.credits}). No payment or billing API is called.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalPlan(null)}
                className="cursor-pointer rounded-full border border-nx-border-strong px-4 py-1.5 text-[12px] font-medium text-nx-text-primary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewPlanId(modalPlan.id);
                  setModalPlan(null);
                }}
                className="cursor-pointer rounded-full bg-nx-accent px-4 py-1.5 text-[12px] font-semibold text-nx-accent-contrast"
              >
                Apply Demo Preview
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Invoice Preview Modal */}
      {invoiceModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Invoice ${invoiceModal.id}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div className="nx-auth-card-glass w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-accent">
              Demo Invoice Preview
            </p>
            <h3 className="mt-1 font-heading text-lg font-semibold text-nx-text-primary">
              {invoiceModal.id}
            </h3>
            <div className="mt-4 space-y-2 rounded-xl border border-nx-border/75 bg-nx-bg-secondary/70 p-4 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-nx-text-muted">Date</span>
                <span className="font-mono text-nx-text-primary">{invoiceModal.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-nx-text-muted">Plan</span>
                <span className="text-nx-text-primary">{invoiceModal.plan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-nx-text-muted">Amount</span>
                <span className="font-mono font-semibold text-nx-accent">
                  {invoiceModal.amount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-nx-text-muted">Status</span>
                <span className="text-nx-text-secondary">{invoiceModal.status}</span>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setInvoiceModal(null)}
                className="cursor-pointer rounded-full bg-nx-accent px-4 py-1.5 text-[12px] font-semibold text-nx-accent-contrast"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
