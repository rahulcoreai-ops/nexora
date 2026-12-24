"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/sign-out", { method: "POST" });
      router.push("/auth/sign-in");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleSignOut}
      className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-nx-border-strong bg-nx-surface px-5 text-sm font-medium text-nx-text-primary transition-colors hover:border-nx-accent hover:text-nx-accent disabled:opacity-60"
    >
      {loading ? "Signing out..." : "Sign Out"}
    </button>
  );
}
