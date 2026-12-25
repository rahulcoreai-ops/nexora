import { notFound, redirect } from "next/navigation";
import {
  DashboardSectionClient,
  type DashboardSectionMeta,
} from "@/components/dashboard/dashboard-section-client";
import { getServerSession } from "@/lib/auth/session-cookie";

export const dynamic = "force-dynamic";

const CUSTOMER_SECTIONS: Record<string, DashboardSectionMeta> = {
  overview: {
    title: "Customer Overview",
    subtitle: "Your unified NEXORA workspace, learning progress, credits, and recent activity.",
    category: "Main",
  },
  workspace: {
    title: "AI Workspace",
    subtitle: "Structured prompt discovery, scoped memory, and adaptive workflows.",
    category: "Workspace",
    existingHref: "/#workspace",
  },
  playground: {
    title: "Prompt Playground",
    subtitle: "Author, test variables, tune parameters, and compare prompt variants.",
    category: "Create & Explore",
    existingHref: "/#playground",
  },
  projects: {
    title: "My Projects",
    subtitle: "Organize reusable workspace contexts and linked conversations.",
    category: "Main",
  },
  library: {
    title: "Prompt Library",
    subtitle: "Discover, favorite, organize collections, and reuse curated prompt templates.",
    category: "Create & Explore",
    existingHref: "/prompt-library",
  },
  academy: {
    title: "NEXORA Academy",
    subtitle: "Progress from Beginner through Master across structured AI courses and lessons.",
    category: "Learn",
    existingHref: "/#academy",
  },
  practice: {
    title: "Practice Lab",
    subtitle: "Hands-on prompt writing challenges, AI quizzes, and scenario exercises.",
    category: "Learn",
  },
  coach: {
    title: "Prompt Coach",
    subtitle: "Interactive prompt refinement and clarity coaching.",
    category: "Learn",
  },
  achievements: {
    title: "Achievements & Rewards",
    subtitle: "Track earned badges, learning streaks, milestones, and rewards.",
    category: "Learn",
  },
  usage: {
    title: "AI Usage & Credit Center",
    subtitle: "Transparent credit consumption, model breakdown, and plan allowance.",
    category: "Account",
  },
  billing: {
    title: "Subscription & Plans",
    subtitle: "Review Free Explorer and AI Plus plans, billing history, and invoices.",
    category: "Account",
    existingHref: "/#pricing",
  },
  profile: {
    title: "Profile & Settings",
    subtitle: "Manage your profile, interface preferences, security preview, and notifications.",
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
