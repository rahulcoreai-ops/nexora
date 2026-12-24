"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { AuthModal } from "@/components/auth/auth-modal";
import type { AuthMode } from "@/lib/auth/types";

export interface OpenAuthModalOptions {
  mode?: AuthMode;
  email?: string;
  token?: string;
  callbackUrl?: string;
}

interface AuthModalContextValue {
  isOpen: boolean;
  mode: AuthMode;
  openAuthModal: (options?: OpenAuthModalOptions) => void;
  closeAuthModal: () => void;
}

const NOOP_AUTH_MODAL: AuthModalContextValue = {
  isOpen: false,
  mode: "sign-in",
  openAuthModal: () => {},
  closeAuthModal: () => {},
};

const AuthModalContext =
  createContext<AuthModalContextValue>(NOOP_AUTH_MODAL);

export function useAuthModal(): AuthModalContextValue {
  return useContext(AuthModalContext);
}

interface AuthModalProviderProps {
  children: ReactNode;
}

export function AuthModalProvider({ children }: AuthModalProviderProps) {
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [initialEmail, setInitialEmail] = useState("");
  const [initialToken, setInitialToken] = useState("");
  const [callbackUrl, setCallbackUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);

  const triggerElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setIsSubmitting(false);
      setIsOpen(false);
      triggerElementRef.current = null;
    }
  }, [pathname]);

  const openAuthModal = useCallback((options?: OpenAuthModalOptions) => {
    if (typeof document !== "undefined") {
      const active = document.activeElement;
      triggerElementRef.current =
        active instanceof HTMLElement ? active : null;
    }
    setMode(options?.mode ?? "sign-in");
    setInitialEmail(options?.email ?? "");
    setInitialToken(options?.token ?? "");
    setCallbackUrl(options?.callbackUrl ?? "");
    setSessionKey((k) => k + 1);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || pathname !== "/") return;
    const params = new URLSearchParams(window.location.search);
    const authParam = params.get("auth");
    const validModes: AuthMode[] = [
      "sign-in",
      "sign-up",
      "forgot-password",
      "verify-email",
      "verify-otp",
    ];
    if (!authParam || !validModes.includes(authParam as AuthMode)) return;

    const nextOptions: OpenAuthModalOptions = {
      mode: authParam as AuthMode,
      callbackUrl: params.get("callbackUrl") ?? undefined,
      email: params.get("email") ?? undefined,
      token: params.get("token") ?? undefined,
    };
    window.history.replaceState(null, "", window.location.pathname);
    const rafId = window.requestAnimationFrame(() => {
      openAuthModal(nextOptions);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname, openAuthModal]);

  const closeAuthModal = useCallback(() => {
    if (isSubmitting) return;
    setIsOpen(false);
    const trigger = triggerElementRef.current;
    triggerElementRef.current = null;
    if (trigger && typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        if (trigger.isConnected) {
          trigger.focus({ preventScroll: true });
        }
      });
    }
  }, [isSubmitting]);

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isOpen]);

  return (
    <AuthModalContext.Provider
      value={{ isOpen, mode, openAuthModal, closeAuthModal }}
    >
      {children}
      <AuthModal
        isOpen={isOpen}
        mode={mode}
        initialEmail={initialEmail}
        initialToken={initialToken}
        callbackUrl={callbackUrl}
        sessionKey={sessionKey}
        isSubmitting={isSubmitting}
        onSubmittingChange={setIsSubmitting}
        onClose={closeAuthModal}
      />
    </AuthModalContext.Provider>
  );
}
