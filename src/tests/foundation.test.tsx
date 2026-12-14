import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NexoraProviders } from "@/components/providers/nexora-providers";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AnimatedIcon } from "@/components/ui/animated-icon";

describe("NEXORA foundation", () => {
  it("renders accessible ThemeToggle and switches between light and dark themes", () => {
    render(
      <NexoraProviders>
        <ThemeToggle />
      </NexoraProviders>,
    );

    const button = screen.getByRole("button", { name: /switch to dark theme/i });
    expect(button.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(button);

    const updated = screen.getByRole("button", { name: /switch to light theme/i });
    expect(updated.getAttribute("aria-pressed")).toBe("true");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("renders monochrome AnimatedIcon inside MotionConfig reduced-motion provider", () => {
    render(
      <NexoraProviders>
        <AnimatedIcon name="terminal" label="Terminal icon" />
      </NexoraProviders>,
    );

    const icon = screen.getByRole("img", { name: "Terminal icon" });
    expect(icon).toBeTruthy();
  });

  it("defines all required NEXORA Dark and Light CSS tokens", () => {
    const tokensCss = fs.readFileSync(
      path.resolve(process.cwd(), "src/styles/tokens.css"),
      "utf-8",
    );

    const requiredHexes = [
      "#0b0d0c",
      "#101411",
      "#141816",
      "#252b27",
      "#f3f5f2",
      "#a5ada7",
      "#2b332e",
      "#c7f36b",
      "#d5f995",
      "#f6f7f3",
      "#f0f2ed",
      "#ffffff",
      "#ecefe8",
      "#171b17",
      "#59635b",
      "#dce2d8",
      "#526b2d",
      "#405522",
    ];

    const normalized = tokensCss.toLowerCase();
    for (const hex of requiredHexes) {
      expect(normalized).toContain(hex);
    }
  });
});
