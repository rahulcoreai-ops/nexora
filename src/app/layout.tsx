import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { NexoraProviders } from "@/components/providers/nexora-providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXORA — Adaptive AI Workspace & Prompt Academy",
  description:
    "An adaptive AI workspace that understands your goals, improves your prompts, and helps you learn, create, and build faster.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-nx-bg text-nx-text-primary antialiased">
        <NexoraProviders>{children}</NexoraProviders>
      </body>
    </html>
  );
}
