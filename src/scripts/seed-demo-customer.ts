import { isDemoSeedAllowed, seedDemoCustomerAccount } from "../lib/auth/store";
import { seedDemoDashboardData } from "../lib/dashboard/store";
import { DEMO_CUSTOMER_EMAIL, DEMO_CUSTOMER_ID } from "../lib/demo/demo-data";

export function runDemoCustomerSeed(): {
  ok: boolean;
  message: string;
  conversationsAdded: number;
} {
  if (!isDemoSeedAllowed()) {
    return {
      ok: false,
      message:
        "Refused to seed demo customer in production without NEXORA_ENABLE_DEMO_SEED=true.",
      conversationsAdded: 0,
    };
  }

  const userRes = seedDemoCustomerAccount({
    id: DEMO_CUSTOMER_ID,
    email: DEMO_CUSTOMER_EMAIL,
    name: "Rahul Karmakar",
  });
  if (!userRes.seeded) {
    return {
      ok: false,
      message: userRes.reason,
      conversationsAdded: 0,
    };
  }

  const dashRes = seedDemoDashboardData(DEMO_CUSTOMER_ID);
  return {
    ok: true,
    message: userRes.created
      ? `Seeded demo customer ${userRes.user.email} (${userRes.user.role}) and ${dashRes.conversationsAdded} conversations.`
      : `Demo customer ${userRes.user.email} already present; added ${dashRes.conversationsAdded} missing conversations.`,
    conversationsAdded: dashRes.conversationsAdded,
  };
}

if (
  typeof process !== "undefined" &&
  process.argv[1]?.includes("seed-demo-customer")
) {
  const result = runDemoCustomerSeed();
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    process.exit(1);
  }
}
