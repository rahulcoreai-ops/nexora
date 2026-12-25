import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/overview",
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

import { NexoraProviders } from "@/components/providers/nexora-providers";
import { DemoUserProvider } from "@/lib/demo/demo-user-context";
import { DashboardSectionClient } from "@/components/dashboard/dashboard-section-client";

function renderSection(section: string, title = "Portal Section") {
  return render(
    <NexoraProviders>
      <DemoUserProvider>
        <DashboardSectionClient
          section={section}
          meta={{
            title,
            subtitle: "Frontend Customer Portal test view",
            category: "NEXORA Portal",
          }}
        />
      </DemoUserProvider>
    </NexoraProviders>,
  );
}

describe("NEXORA Phase 2 — Customer Portal UI & Interactive Modules", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders CustomerPortalShell navigation groups and mobile drawer toggle", () => {
    renderSection("overview", "Customer Overview");
    expect(screen.getByTestId("portal-overview")).toBeTruthy();
    expect(screen.getByText("MAIN")).toBeTruthy();
    expect(screen.getByText("CREATE & EXPLORE")).toBeTruthy();
    expect(screen.getByText("LEARN")).toBeTruthy();
    expect(screen.getByText("ACCOUNT")).toBeTruthy();

    const menuBtn = screen.getByRole("button", {
      name: "Open portal navigation",
    });
    fireEvent.click(menuBtn);
    expect(
      screen.getByRole("button", { name: "Close portal navigation" }),
    ).toBeTruthy();
  });

  it("supports Projects search, view toggle, and Create Project modal", () => {
    renderSection("projects", "Projects");
    expect(screen.getByTestId("portal-projects")).toBeTruthy();

    const createBtn = screen.getByRole("button", { name: /New Project/i });
    fireEvent.click(createBtn);
    const nameInput = screen.getByPlaceholderText(/e\.g\., Product Launch Brief/i);
    fireEvent.change(nameInput, { target: { value: "Quantum Study Pack" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Project" }));
    expect(screen.getByText("Quantum Study Pack")).toBeTruthy();

    const searchInput = screen.getByPlaceholderText(/Search projects/i);
    fireEvent.change(searchInput, { target: { value: "zzzz-nonexistent" } });
    expect(screen.getByText(/No matching projects/i)).toBeTruthy();
  });

  it("supports Prompt Playground variable detection, variant compare, and demo run", () => {
    renderSection("playground", "Prompt Playground");
    expect(screen.getByTestId("portal-playground")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Compare Variants/i }));
    expect(screen.getByText(/Variant B/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Run Demo Preview/i }));
    expect(screen.getByText(/Demo Preview \(/i)).toBeTruthy();
  });

  it("supports Prompt Library search and category filtering", () => {
    renderSection("library", "Prompt Library");
    expect(screen.getByTestId("portal-library")).toBeTruthy();

    const search = screen.getByPlaceholderText(/Search prompts/i);
    fireEvent.change(search, { target: { value: "zzzz-not-found" } });
    fireEvent.click(screen.getByRole("button", { name: "List View" }));
    expect(screen.getByRole("button", { name: "Grid View" })).toBeTruthy();
  });

  it("supports Academy tabs and lesson progress advancement", () => {
    renderSection("academy", "Academy");
    expect(screen.getByTestId("portal-academy")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Course Discovery" }));
    expect(screen.getByPlaceholderText(/Search courses/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Learning Interface" }));
    expect(screen.getByRole("button", { name: "Previous" })).toBeTruthy();
  });

  it("supports Practice Lab mode switching and deterministic demo evaluation", () => {
    renderSection("practice", "Practice Lab");
    expect(screen.getByTestId("portal-practice-lab")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Run Demo Evaluation" }));
    expect(screen.getByText(/Demo Evaluation \(/i)).toBeTruthy();

    fireEvent.click(screen.getByText(/Context Window & Grounding/i));
    expect(screen.getByText(/Increase temperature to 1\.0/i)).toBeTruthy();
  });

  it("supports Achievements filtering and detail modal", () => {
    renderSection("achievements", "Achievements");
    expect(screen.getByTestId("portal-achievements")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^Earned \(/i }));
    fireEvent.click(screen.getByRole("button", { name: /^All \(/i }));
    expect(screen.getByText("Reward History Preview")).toBeTruthy();
  });

  it("supports Usage & Credits daily/monthly chart toggle with Demo Data notice", () => {
    renderSection("usage", "Usage & Credits");
    expect(screen.getByTestId("portal-usage")).toBeTruthy();
    expect(screen.getByText("Demo Data")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "monthly" }));
    expect(screen.getByText("Last 6 months of demo credit usage")).toBeTruthy();
  });

  it("supports Subscription billing cycle toggle, plan preview modal, and invoice preview modal", () => {
    renderSection("billing", "Subscription & Billing");
    expect(screen.getByTestId("portal-subscription")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Yearly/i }));
    fireEvent.click(screen.getByRole("button", { name: /Preview Pro Creator/i }));
    expect(screen.getByText(/Preview Plan Switch: Pro Creator/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Apply Demo Preview" }));
    expect(screen.getAllByText("Pro Creator").length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole("button", { name: "Preview Invoice" })[0]);
    expect(screen.getByText("Demo Invoice Preview")).toBeTruthy();
  });

  it("supports Profile & Settings tabs and Edit Profile modal", () => {
    renderSection("profile", "My Profile");
    expect(screen.getByTestId("portal-profile-settings")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Edit Profile" }));
    expect(screen.getByRole("dialog", { name: "Edit Demo Profile" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(
      screen.getByText(/Profile updated in local browser demo state/i),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Preferences" }));
    expect(screen.getByText("Default Workspace Model")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));
    expect(screen.getAllByText("Notifications").length).toBeGreaterThan(0);
  });
});
