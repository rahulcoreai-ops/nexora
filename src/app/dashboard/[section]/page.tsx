import { notFound, redirect } from "next/navigation";
import {
  DashboardSectionClient,
  type DashboardSectionMeta,
} from "@/components/dashboard/dashboard-section-client";
import { getServerSession } from "@/lib/auth/session-cookie";

export const dynamic = "force-dynamic";

const CUSTOMER_SECTIONS: Record<string, DashboardSectionMeta> = {
  workspace: {
    title: "AI Workspace",
    subtitle: "Structured prompt discovery, scoped memory, and adaptive workflows.",
    category: "Workspace",
    existingHref: "/#workspace",
  },
  playground: {
    title: "Prompt Playground",
    subtitle: "Compare prompt variants side-by-side and inspect output trade-offs.",
    category: "Workspace",
    existingHref: "/#playground",
  },
  projects: {
    title: "My Projects",
    subtitle: "Organize reusable workspace contexts and linked conversations.",
    category: "Workspace",
  },
  library: {
    title: "Prompt Library",
    subtitle: "Discover, favorite, and reuse curated prompt templates.",
    category: "Workspace",
    existingHref: "/prompt-library",
  },
  academy: {
    title: "Prompt Engineering Academy",
    subtitle: "Progress from Beginner through Master across structured AI tracks.",
    category: "Learning",
    existingHref: "/#academy",
  },
  coach: {
    title: "Prompt Coach",
    subtitle: "Interactive prompt refinement and clarity coaching.",
    category: "Learning",
  },
  achievements: {
    title: "My Achievements",
    subtitle: "Track completed Academy stages and earned milestones.",
    category: "Learning",
  },
  usage: {
    title: "Usage & Credits",
    subtitle: "Transparent credit consumption and Free Explorer quota overview.",
    category: "Account",
  },
  billing: {
    title: "Subscription & Billing",
    subtitle: "Review Free Explorer and AI Plus membership entitlements.",
    category: "Account",
    existingHref: "/#pricing",
  },
  profile: {
    title: "My Profile",
    subtitle: "Customer identity, demo preferences, and workspace membership.",
    category: "Account",
  },
  settings: {
    title: "Settings",
    subtitle: "Manage interface theme and workspace preferences.",
    category: "Account",
  },
  security: {
    title: "Security",
    subtitle: "Session protection, password reset, and email verification status.",
    category: "Account",
    existingHref: "/auth/forgot-password",
  },
  help: {
    title: "Help & Support",
    subtitle: "Documentation, keyboard shortcuts, and support channels.",
    category: "Support",
  },
};

interface DashboardSectionPageProps {
  params: Promise<{ section: string }>;
}

export default async function DashboardSectionPage({
  params,
}: DashboardSectionPageProps) {
  const { section } = await params;
  const meta = CUSTOMER_SECTIONS[section];
  if (!meta) {
    notFound();
  }

  const session = await getServerSession();
  if (!session) {
    redirect(`/auth/sign-in?callbackUrl=/dashboard/${section}`);
  }

  return <DashboardSectionClient section={section} meta={meta} />;
}
