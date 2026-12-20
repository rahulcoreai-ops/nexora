import type { Metadata } from "next";
import { NavigationMenu } from "@/components/layout/navigation-menu";
import { SiteFooter } from "@/components/marketing/site-footer";
import { PromptLibraryApp } from "@/components/prompt-library/prompt-library-app";
import { RiverProvider } from "@/components/river/river-provider";
import { RiverRenderer } from "@/components/river/river-renderer";

export const metadata: Metadata = {
  title: "Prompt Library — NEXORA",
  description:
    "Discover, organize, save, and reuse structured prompt templates across Writing, Coding, Research, Business, Education, Marketing, Productivity, and Creative Work.",
};

export default function PromptLibraryPage() {
  return (
    <RiverProvider>
      <div className="relative min-h-dvh bg-nx-bg text-nx-text-primary">
        <RiverRenderer />
        <NavigationMenu />
        <main className="relative z-10">
          <PromptLibraryApp />
        </main>
        <SiteFooter />
      </div>
    </RiverProvider>
  );
}
