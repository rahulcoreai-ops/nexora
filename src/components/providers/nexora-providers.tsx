"use client";

import {
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { AuthModalProvider } from "@/components/auth/auth-modal-provider";
import { FloatingChatbot } from "@/components/chatbot/floating-chatbot";

interface PreloaderOverlayContextValue {
  isPreloaderActive: boolean;
  setPreloaderActive: (active: boolean) => void;
}

const NOOP_PRELOADER_OVERLAY: PreloaderOverlayContextValue = {
  isPreloaderActive: false,
  setPreloaderActive: () => {},
};

const PreloaderOverlayContext =
  createContext<PreloaderOverlayContextValue>(NOOP_PRELOADER_OVERLAY);

export function usePreloaderOverlay(): PreloaderOverlayContextValue {
  return useContext(PreloaderOverlayContext);
}

interface NexoraProvidersProps {
  children: ReactNode;
}

export function NexoraProviders({ children }: NexoraProvidersProps) {
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <PreloaderOverlayContext.Provider value={NOOP_PRELOADER_OVERLAY}>
          <AuthModalProvider>
            <div data-nexora-app-shell="">{children}</div>
            <div data-nexora-chatbot-shell="">
              <FloatingChatbot />
            </div>
          </AuthModalProvider>
        </PreloaderOverlayContext.Provider>
      </MotionConfig>
    </ThemeProvider>
  );
}
