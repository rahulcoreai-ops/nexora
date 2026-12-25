import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));
import { NexoraProviders } from "@/components/providers/nexora-providers";
import { DashboardWorkspaceApp } from "@/components/dashboard/dashboard-workspace-app";
import {
  createUserConversation,
  deleteUserConversation,
  getUserConversation,
  listUserConversations,
} from "@/lib/dashboard/store";

describe("NEXORA Customer Dashboard Phase 1", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/api/dashboard/conversations") && init?.method === "POST") {
          const body = JSON.parse(String(init.body ?? "{}")) as { prompt?: string };
          return new Response(
            JSON.stringify({
              conversation: {
                id: "conv-test-1",
                userId: "user-1",
                title: body.prompt?.slice(0, 30) || "New Conversation",
                pinned: false,
                archived: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                messages: [
                  {
                    id: "m1",
                    role: "user",
                    content: body.prompt ?? "",
                    createdAt: new Date().toISOString(),
                    status: "complete",
                  },
                  {
                    id: "m2",
                    role: "assistant",
                    content: "Preview mode response.",
                    createdAt: new Date().toISOString(),
                    status: "backend-unconfigured",
                  },
                ],
              },
            }),
            { status: 201 },
          );
        }
        if (url.includes("/api/dashboard/usage")) {
          return new Response(
            JSON.stringify({
              usage: {
                usedCredits: 0,
                totalCredits: 10000,
                planLabel: "Free Explorer",
                isLiveMetering: false,
              },
            }),
            { status: 200 },
          );
        }
        return new Response(JSON.stringify({ conversations: [] }), { status: 200 });
      }),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("enforces strict per-user ownership isolation in server conversation store", () => {
    const conv = createUserConversation("user-alpha", "Alpha Research");
    expect(listUserConversations("user-alpha").some((c) => c.id === conv.id)).toBe(true);
    expect(listUserConversations("user-beta").some((c) => c.id === conv.id)).toBe(false);
    expect(getUserConversation("user-beta", conv.id)).toBeNull();
    expect(deleteUserConversation("user-beta", conv.id)).toBe(false);
    expect(deleteUserConversation("user-alpha", conv.id)).toBe(true);
  });

  it("renders chat-first workspace, 4 feature cards, suggestions, composer, and collapses sidebar", async () => {
    render(
      <NexoraProviders>
        <DashboardWorkspaceApp
          userName="Rahul Karmakar"
          userEmail="rahul@nexora.ai"
        />
      </NexoraProviders>,
    );

    expect(screen.getByText(/How can I/i)).toBeTruthy();
    expect(screen.getByText("help you")).toBeTruthy();
    expect(screen.getByTestId("dashboard-feature-ai-workspace")).toBeTruthy();
    expect(screen.getByTestId("dashboard-feature-prompt-playground")).toBeTruthy();
    expect(screen.getByTestId("dashboard-feature-academy")).toBeTruthy();
    expect(screen.getByTestId("dashboard-feature-prompt-library")).toBeTruthy();

    // Clicking suggestion populates composer
    fireEvent.click(screen.getByRole("button", { name: /explain a concept/i }));
    const composerInput = screen.getByLabelText("Message NEXORA") as HTMLTextAreaElement;
    expect(composerInput.value).toContain("Explain this concept");

    // Sidebar collapse toggles data-collapsed and localStorage
    const sidebar = screen.getByTestId("dashboard-sidebar");
    expect(sidebar.getAttribute("data-collapsed")).toBe("false");
    fireEvent.click(screen.getByTestId("sidebar-collapse-btn"));
    expect(sidebar.getAttribute("data-collapsed")).toBe("true");
    expect(window.localStorage.getItem("nexora-dashboard-sidebar-collapsed")).toBe("true");

    // Submitting a message transitions into conversation mode
    fireEvent.change(composerInput, { target: { value: "Build a GIS workflow" } });
    fireEvent.click(screen.getByTestId("composer-send-btn"));
    await waitFor(() => {
      expect(screen.getByTestId("dashboard-conversation-view")).toBeTruthy();
    });
  });

  it("opens customer profile dropdown with zero admin controls and closes on Escape", async () => {
    render(
      <NexoraProviders>
        <DashboardWorkspaceApp
          userName="Rahul Karmakar"
          userEmail="rahul@nexora.ai"
        />
      </NexoraProviders>,
    );

    fireEvent.click(screen.getByTestId("dashboard-profile-trigger"));
    const menu = screen.getByTestId("dashboard-profile-dropdown");
    expect(menu).toBeTruthy();
    expect(within(menu).getByText("Rahul Karmakar")).toBeTruthy();
    expect(within(menu).getByText("rahul.coreai@gmail.com")).toBeTruthy();
    expect(within(menu).getByText("Free Explorer")).toBeTruthy();

    // Zero admin controls exposed to customers
    expect(screen.queryByText(/Admin Dashboard/i)).toBeNull();
    expect(screen.queryByText(/User Management/i)).toBeNull();
    expect(screen.queryByText(/Subscription Management/i)).toBeNull();

    // Escape closes dropdown
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByTestId("dashboard-profile-dropdown")).toBeNull();
    });
  });

  it("seeds demo customer idempotently, verifies password & student role, enforces prod guard, and isolates cross-user conversations", async () => {
    const {
      _getAuthStoreTestHelpers,
      authenticateWithPassword,
      isDemoSeedAllowed,
    } = await import("@/lib/auth/store");
    const { runDemoCustomerSeed } = await import("@/scripts/seed-demo-customer");
    const {
      DEMO_CUSTOMER_EMAIL,
      DEMO_CUSTOMER_ID,
    } = await import("@/lib/demo/demo-data");
    const { getDemoUsageForUser } = await import("@/lib/demo/demo-data-adapter");
    const { groupConversationByDate } = await import("@/lib/dashboard/store");

    const helpers = _getAuthStoreTestHelpers();
    helpers.reset();

    const prevPw = process.env.NEXORA_DEMO_USER_PASSWORD;
    const prevEnv = process.env.NODE_ENV;
    process.env.NEXORA_DEMO_USER_PASSWORD = "UnitDemoPassword#2026";

    try {
      expect(isDemoSeedAllowed()).toBe(true);
      const firstSeed = runDemoCustomerSeed();
      expect(firstSeed.ok).toBe(true);
      expect(firstSeed.conversationsAdded).toBe(18);

      // Idempotent re-run adds 0 duplicates
      const secondSeed = runDemoCustomerSeed();
      expect(secondSeed.ok).toBe(true);
      expect(secondSeed.conversationsAdded).toBe(0);

      // Authenticate with demo credentials -> student role + verified email, no passwordHash leaked
      const authOk = authenticateWithPassword(
        DEMO_CUSTOMER_EMAIL,
        "UnitDemoPassword#2026",
      );
      expect(authOk.ok).toBe(true);
      if (authOk.ok) {
        expect(authOk.user.role).toBe("student");
        expect(authOk.user.emailVerified).toBe(true);
        expect(authOk.user.name).toBe("Rahul Karmakar");
        expect("passwordHash" in authOk.user).toBe(false);
      }

      const authBad = authenticateWithPassword(
        DEMO_CUSTOMER_EMAIL,
        "WrongPassword123",
      );
      expect(authBad.ok).toBe(false);

      // Verify 18 conversations distributed across Today, Yesterday, Previous 7 Days, Older
      const rahulConvs = listUserConversations(DEMO_CUSTOMER_ID);
      expect(rahulConvs.length).toBe(18);
      const groups = new Set(
        rahulConvs.map((c) => groupConversationByDate(c.updatedAt)),
      );
      expect(groups.has("Today")).toBe(true);
      expect(groups.has("Yesterday")).toBe(true);
      expect(groups.has("Previous 7 Days")).toBe(true);
      expect(groups.has("Older")).toBe(true);

      // Cross-user isolation
      expect(listUserConversations("other-customer-99").length).toBe(0);
      expect(getUserConversation("other-customer-99", "demo-conv-01")).toBeNull();
      expect(deleteUserConversation("other-customer-99", "demo-conv-01")).toBe(false);

      // Derived usage calculations
      const usage = getDemoUsageForUser(DEMO_CUSTOMER_ID)!;
      expect(usage.usedCredits).toBe(2450);
      expect(usage.remainingCredits).toBe(7550);
      expect(usage.usagePercentage).toBe(24.5);
      expect(usage.totalPrompts).toBe(86);
      expect(usage.totalConversations).toBe(18);
      expect(usage.averageDailyUsage).toBe(350);

      // Production seed protection
      vi.stubEnv("NODE_ENV", "production");
      expect(isDemoSeedAllowed()).toBe(false);
      const blocked = runDemoCustomerSeed();
      expect(blocked.ok).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      if (prevPw === undefined) delete process.env.NEXORA_DEMO_USER_PASSWORD;
      else process.env.NEXORA_DEMO_USER_PASSWORD = prevPw;
      if (prevEnv !== undefined) vi.stubEnv("NODE_ENV", prevEnv);
    }
  });

  it("validates centralized JSON dataset, enforces customer isolation, and supports frontend CRUD, localStorage recovery & reset", async () => {
    const {
      DEMO_CUSTOMER_ID,
      DEMO_DATASET,
      DEMO_DATASET_VERSION,
      validateDemoDataset,
    } = await import("@/lib/demo/demo-data");
    const {
      getDemoAchievementsForUser,
      getDemoConversationsForUser,
      getDemoLearningForUser,
      getDemoNotificationsForUser,
      getDemoProjectsForUser,
      getDemoUsageForUser,
      getDemoUsers,
    } = await import("@/lib/demo/demo-data-adapter");
    const { sanitizeLocalDemoStorage } = await import(
      "@/lib/demo/demo-data-utils"
    );
    const { DEMO_LOCAL_STORAGE_KEY, DemoUserProvider, useDemoUser } =
      await import("@/lib/demo/demo-user-context");

    // 1. Dataset schema & ownership validation
    expect(() => validateDemoDataset(DEMO_DATASET)).not.toThrow();
    const users = getDemoUsers();
    expect(users.length).toBeGreaterThanOrEqual(5);
    expect(users.every((u) => u.role !== "admin")).toBe(true);

    // 2. Customer isolation: Rahul vs Alex
    const rahulConvs = getDemoConversationsForUser(DEMO_CUSTOMER_ID);
    const alexConvs = getDemoConversationsForUser("demo-customer-alex");
    expect(rahulConvs.length).toBe(18);
    expect(alexConvs.length).toBe(5);
    expect(rahulConvs.every((c) => c.userId === DEMO_CUSTOMER_ID)).toBe(true);
    expect(alexConvs.every((c) => c.userId === "demo-customer-alex")).toBe(true);
    expect(getDemoProjectsForUser("demo-customer-alex").length).toBe(3);
    expect(getDemoLearningForUser("demo-customer-alex")?.courses.length).toBe(2);
    expect(getDemoAchievementsForUser("demo-customer-alex").length).toBe(3);
    expect(getDemoNotificationsForUser("demo-customer-alex").length).toBe(2);
    expect(getDemoUsageForUser("demo-customer-alex")?.totalCredits).toBe(25000);
    expect(getDemoConversationsForUser("non-existent-user")).toEqual([]);

    // 3. Invalid localStorage recovery
    const validIds = new Set(users.map((u) => u.id));
    expect(
      sanitizeLocalDemoStorage("{broken-json", DEMO_DATASET_VERSION, validIds, DEMO_CUSTOMER_ID),
    ).toBeNull();
    expect(
      sanitizeLocalDemoStorage(
        JSON.stringify({ version: "0.0.0", activeUserId: DEMO_CUSTOMER_ID, overlaysByUser: {} }),
        DEMO_DATASET_VERSION,
        validIds,
        DEMO_CUSTOMER_ID,
      ),
    ).toBeNull();

    // 4. Context switching, CRUD, notifications, preferences, and reset
    window.localStorage.removeItem(DEMO_LOCAL_STORAGE_KEY);
    function Probe() {
      const ctx = useDemoUser();
      return (
        <div>
          <span data-testid="probe-user">{ctx.activeUser.id}</span>
          <span data-testid="probe-count">{ctx.conversations.length}</span>
          <span data-testid="probe-unread">
            {ctx.notifications.filter((n) => !n.read).length}
          </span>
          <span data-testid="probe-compact">
            {String(ctx.preferences.compactMode)}
          </span>
          <button
            type="button"
            onClick={() =>
              ctx.createDemoConversation({
                title: "Phase 4 Probe Chat",
                initialPrompt: "Test prompt",
              })
            }
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => ctx.renameDemoConversation("demo-conv-01", "Renamed Title")}
          >
            Rename
          </button>
          <button
            type="button"
            onClick={() => ctx.togglePinDemoConversation("demo-conv-03")}
          >
            Pin
          </button>
          <button
            type="button"
            onClick={() => ctx.archiveDemoConversation("demo-conv-04")}
          >
            Archive
          </button>
          <button
            type="button"
            onClick={() => ctx.deleteDemoConversation("demo-conv-05")}
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => ctx.markNotificationRead("notif-03")}
          >
            ReadNotif
          </button>
          <button
            type="button"
            onClick={() => ctx.updateDemoPreferences({ compactMode: true })}
          >
            ToggleCompact
          </button>
          <button
            type="button"
            onClick={() => ctx.switchDemoUser("demo-customer-alex")}
          >
            SwitchAlex
          </button>
          <button type="button" onClick={() => ctx.resetDemoData()}>
            Reset
          </button>
        </div>
      );
    }

    render(
      <DemoUserProvider>
        <Probe />
      </DemoUserProvider>,
    );

    expect(screen.getByTestId("probe-user").textContent).toBe(DEMO_CUSTOMER_ID);
    expect(screen.getByTestId("probe-count").textContent).toBe("18");

    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(screen.getByTestId("probe-count").textContent).toBe("19");

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByTestId("probe-count").textContent).toBe("17");

    fireEvent.click(screen.getByRole("button", { name: "ReadNotif" }));
    expect(screen.getByTestId("probe-unread").textContent).toBe("2");

    fireEvent.click(screen.getByRole("button", { name: "ToggleCompact" }));
    expect(screen.getByTestId("probe-compact").textContent).toBe("true");

    // Switch to Alex -> count updates to Alex's 5 conversations
    fireEvent.click(screen.getByRole("button", { name: "SwitchAlex" }));
    expect(screen.getByTestId("probe-user").textContent).toBe("demo-customer-alex");
    expect(screen.getByTestId("probe-count").textContent).toBe("5");

    // Reset restores Rahul's original 18 conversations
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByTestId("probe-user").textContent).toBe(DEMO_CUSTOMER_ID);
    expect(screen.getByTestId("probe-count").textContent).toBe("18");
  });

  it("renders Streamdown Markdown, ThinkingPanel, Smart Composer tools/attachments, Image Generation Studio, and Artifact Panel", async () => {
    const { ThinkingPanel } = await import(
      "@/components/dashboard/chat/thinking-panel"
    );
    const { ImageGenerationPanel } = await import(
      "@/components/dashboard/chat/image-generation-panel"
    );
    const { ArtifactPanel } = await import(
      "@/components/dashboard/chat/artifact-panel"
    );
    const { MarkdownRenderer } = await import(
      "@/components/dashboard/chat/markdown-renderer"
    );

    // 1. MarkdownRenderer + ThinkingPanel
    const { unmount } = render(
      <div>
        <ThinkingPanel
          trace={{
            state: "Completed",
            durationMs: 850,
            steps: [
              {
                id: "s1",
                label: "Understanding request",
                detail: "Parsed prompt",
                status: "completed",
              },
            ],
          }}
        />
        <MarkdownRenderer content={"# Heading\n\n| A | B |\n|---|---|\n| 1 | 2 |"} />
      </div>,
    );
    expect(screen.getByTestId("thinking-panel")).toBeTruthy();
    fireEvent.click(screen.getByTestId("thinking-panel-toggle"));
    expect(screen.getByText(/Parsed prompt/i)).toBeTruthy();
    expect(screen.getByTestId("nx-markdown-renderer").textContent).toContain("Heading");
    unmount();

    // 2. Smart Composer tool selection + Image Generation Studio + Artifact Panel
    render(
      <NexoraProviders>
        <DashboardWorkspaceApp
          userName="Rahul Karmakar"
          userEmail="rahul.coreai@gmail.com"
        />
      </NexoraProviders>,
    );

    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    expect(screen.getByTestId("composer-tools-menu")).toBeTruthy();
    fireEvent.click(screen.getByTestId("composer-tool-code"));
    expect(screen.getByTestId("active-composer-tool").textContent).toContain("Code");

    // Select Image Generation tool, submit a prompt -> transitions to conversation & opens Image Generation Studio
    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    fireEvent.click(screen.getByTestId("composer-tool-image-generation"));
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Image Generation",
    );
    expect(screen.queryByTestId("image-generation-panel")).toBeNull();
    const imgInput = screen.getByLabelText("Message NEXORA");
    fireEvent.change(imgInput, {
      target: { value: "Obsidian glass workspace concept" },
    });
    fireEvent.keyDown(imgInput, { key: "Enter", shiftKey: false });
    expect(screen.getByTestId("image-generation-panel")).toBeTruthy();

    // Inspect image in Artifact Panel and close it
    fireEvent.click(screen.getByRole("button", { name: "Inspect" }));
    expect(screen.getByTestId("artifact-panel")).toBeTruthy();
    fireEvent.click(screen.getByTestId("artifact-panel-close"));
    expect(screen.queryByTestId("artifact-panel")).toBeNull();

    // 3. Direct ArtifactPanel code rendering
    const artClose = vi.fn();
    render(
      <ArtifactPanel
        artifact={{
          id: "art-test",
          title: "sample.ts",
          kind: "code",
          language: "typescript",
          content: "const x: number = 42;",
          createdAt: new Date().toISOString(),
        }}
        onClose={artClose}
      />,
    );
    expect(screen.getByText("sample.ts")).toBeTruthy();

    // 4. Direct ImageGenerationPanel aspect ratios
    render(<ImageGenerationPanel onClose={vi.fn()} onOpenArtifact={vi.fn()} />);
    expect(screen.getAllByRole("option", { name: "16:9" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("option", { name: "9:16" }).length).toBeGreaterThan(0);
  });

  it("persists selectedTool across menu close, multiple messages, conversation switches, and clears on New Chat", async () => {
    window.localStorage.removeItem("nexora.demo.state.v1");
    render(
      <NexoraProviders>
        <DashboardWorkspaceApp
          userName="Rahul Karmakar"
          userEmail="rahul.coreai@gmail.com"
        />
      </NexoraProviders>,
    );

    // A. Select Web Search -> menu closes, pill remains, menu check indicator persists
    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    fireEvent.click(screen.getByTestId("composer-tool-web-search"));
    expect(screen.queryByTestId("composer-tools-menu")).toBeNull();
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Web Search",
    );

    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    expect(
      screen.getByTestId("composer-tool-web-search").getAttribute("aria-checked"),
    ).toBe("true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Web Search",
    );

    // B. Submit two prompts -> Web Search stays active for both
    const input = screen.getByLabelText("Message NEXORA");
    fireEvent.change(input, { target: { value: "First web search prompt" } });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: false });
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Web Search",
    );

    // Switch to another conversation -> tool resets to that conversation's persisted tool (none)
    fireEvent.click(screen.getByText("How to build an AI SaaS platform"));
    expect(screen.queryByTestId("active-composer-tool")).toBeNull();

    // Reopen the newly created conversation -> Web Search is restored!
    fireEvent.click(screen.getByText(/First web search prompt/i));
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Web Search",
    );

    // C. Switch to Code -> replaces Web Search
    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    fireEvent.click(screen.getByTestId("composer-tool-code"));
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Code",
    );

    // D. Clear tool -> returns to default mode
    fireEvent.click(screen.getByLabelText("Clear Code tool"));
    expect(screen.queryByTestId("active-composer-tool")).toBeNull();

    // F. Select tool then open New Chat -> clears selection
    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    fireEvent.click(screen.getByTestId("composer-tool-deep-research"));
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Deep Research",
    );
    fireEvent.click(screen.getByTestId("new-chat-btn"));
    expect(screen.queryByTestId("active-composer-tool")).toBeNull();
  });

  it("generates UUID v4 publicChatIds, displays Chat ID pill only in active conversations, and rejects invalid/cross-user IDs", async () => {
    const { generatePublicChatId, isValidPublicChatId } = await import(
      "@/lib/demo/chat-id"
    );
    const { getDemoConversationById } = await import(
      "@/lib/demo/demo-data-adapter"
    );

    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    // 1. CSPRNG UUID v4 uniqueness & format (no prefix, no userId/email leakage)
    const ids = new Set<string>();
    for (let i = 0; i < 50; i += 1) {
      const id = generatePublicChatId(ids);
      expect(isValidPublicChatId(id)).toBe(true);
      expect(uuidV4Regex.test(id)).toBe(true);
      expect(id.startsWith("nx_chat_")).toBe(false);
      expect(id).not.toContain("rahul");
      expect(id).not.toContain("demo-conv");
      ids.add(id);
    }
    expect(ids.size).toBe(50);

    // 2. Welcome screen has NO Chat ID pill
    const { unmount } = render(
      <NexoraProviders>
        <DashboardWorkspaceApp
          userName="Rahul Karmakar"
          userEmail="rahul.coreai@gmail.com"
        />
      </NexoraProviders>,
    );
    expect(screen.queryByTestId("conversation-public-chat-id")).toBeNull();

    // Open an existing conversation -> Chat ID pill + Copy button appear
    fireEvent.click(screen.getByText("How to build an AI SaaS platform"));
    const chatIdEl = screen.getByTestId("conversation-public-chat-id");
    expect(isValidPublicChatId(chatIdEl.textContent ?? "")).toBe(true);
    expect(screen.getByTestId("copy-chat-id-btn")).toBeTruthy();
    unmount();

    // 3. Cross-user isolation & invalid ID alert
    const rahulConv = getDemoConversationById(
      "demo-customer-rahul",
      "demo-conv-01",
    )!;
    expect(
      getDemoConversationById("demo-customer-alex", rahulConv.publicChatId),
    ).toBeNull();

    render(
      <NexoraProviders>
        <DashboardWorkspaceApp
          userName="Rahul Karmakar"
          userEmail="rahul.coreai@gmail.com"
          initialConversationId="00000000-0000-4000-8000-000000000000"
        />
      </NexoraProviders>,
    );
    expect(screen.getByTestId("chat-not-found-alert")).toBeTruthy();
  });

  it("supports user message Copy, Share (navigator.share + clipboard fallback), Edit + Cancel, Edit + Save & Resend without duplicate conversation, and mobile menu dismissal", async () => {
    Element.prototype.scrollTo = vi.fn();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });
    const shareMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: shareMock,
      configurable: true,
    });

    const { getDemoConversationById } = await import(
      "@/lib/demo/demo-data-adapter"
    );
    const conv = getDemoConversationById("demo-customer-rahul", "demo-conv-01")!;
    const firstUserMsg = conv.messages.find((m) => m.role === "user")!;

    render(
      <NexoraProviders>
        <DashboardWorkspaceApp
          userName="Rahul Karmakar"
          userEmail="rahul.coreai@gmail.com"
          initialConversation={conv}
        />
      </NexoraProviders>,
    );

    // Select a tool so we can verify selectedTool is preserved across Edit & Resend
    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    fireEvent.click(screen.getByTestId("composer-tool-deep-research"));
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Deep Research",
    );

    const actionsContainer = screen.getByTestId(
      `user-message-actions-${firstUserMsg.id}`,
    );
    expect(actionsContainer).toBeTruthy();

    // Copy action
    const copyBtns = screen.getAllByRole("button", { name: "Copy message" });
    fireEvent.click(copyBtns[0]);
    expect(writeTextMock).toHaveBeenCalledWith(firstUserMsg.content);

    // Share action via navigator.share
    const shareBtns = screen.getAllByRole("button", { name: "Share message" });
    fireEvent.click(shareBtns[0]);
    await waitFor(() => {
      expect(shareMock).toHaveBeenCalledWith(
        expect.objectContaining({
          text: firstUserMsg.content,
          url: expect.stringContaining(`/dashboard/chat/${conv.publicChatId}`),
        }),
      );
    });

    // Share fallback to clipboard when navigator.share is unavailable
    Object.defineProperty(navigator, "share", {
      value: undefined,
      configurable: true,
    });
    fireEvent.click(shareBtns[0]);
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(
        expect.stringContaining(`/dashboard/chat/${conv.publicChatId}`),
      );
    });

    // Mobile ... menu open & Escape dismissal
    const mobileMenuBtn = screen.getByTestId(
      `user-message-mobile-menu-btn-${firstUserMsg.id}`,
    );
    fireEvent.click(mobileMenuBtn);
    expect(
      screen.getByTestId(`user-message-mobile-menu-${firstUserMsg.id}`),
    ).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByTestId(`user-message-mobile-menu-${firstUserMsg.id}`),
    ).toBeNull();

    // Edit + Cancel restores original prompt
    const editBtns = screen.getAllByRole("button", { name: "Edit message" });
    fireEvent.click(editBtns[0]);
    const editInput = screen.getByLabelText("Edit prompt") as HTMLTextAreaElement;
    fireEvent.change(editInput, { target: { value: "Temporary unsaved edit" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText(firstUserMsg.content)).toBeTruthy();
    expect(screen.queryByText("Temporary unsaved edit")).toBeNull();

    // Edit + Save & Resend updates prompt in place, removes stale replies, preserves publicChatId & tool
    const initialCount = screen.getAllByText(conv.title).length;
    fireEvent.click(screen.getAllByRole("button", { name: "Edit message" })[0]);
    const editInput2 = screen.getByLabelText("Edit prompt") as HTMLTextAreaElement;
    fireEvent.change(editInput2, {
      target: { value: "Updated prompt for AI SaaS architecture" },
    });
    fireEvent.submit(editInput2.closest("form")!);

    await waitFor(() => {
      expect(
        screen.getAllByText("Updated prompt for AI SaaS architecture").length,
      ).toBeGreaterThanOrEqual(1);
    });
    expect(screen.queryByText(firstUserMsg.content)).toBeNull();
    expect(screen.getByTestId("conversation-public-chat-id").textContent).toBe(
      conv.publicChatId,
    );
    expect(screen.getByTestId("active-composer-tool").textContent).toContain(
      "Deep Research",
    );
    expect(screen.getAllByText(conv.title).length).toBe(initialCount);
  });

  it("renders tool-specific Generative UI payloads (Deep Research citations/plan/insights, Code diff/approval state transitions)", async () => {
    Element.prototype.scrollTo = vi.fn();

    render(
      <NexoraProviders>
        <DashboardWorkspaceApp
          userName="Rahul Karmakar"
          userEmail="rahul.coreai@gmail.com"
        />
      </NexoraProviders>,
    );

    // 1. Select Deep Research and submit prompt
    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    fireEvent.click(screen.getByTestId("composer-tool-deep-research"));
    const input = screen.getByLabelText("Message NEXORA");
    fireEvent.change(input, {
      target: { value: "Evaluate multi-agent orchestration patterns" },
    });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: false });

    await waitFor(() => {
      expect(screen.getByTestId("tool-execution-deep-research")).toBeTruthy();
      expect(screen.getByTestId("task-plan-card")).toBeTruthy();
      expect(screen.getByTestId("research-citations-panel")).toBeTruthy();
      expect(screen.getByTestId("insight-cards")).toBeTruthy();
    });

    // Click citation [2] and verify detail card updates
    fireEvent.click(screen.getByTestId("citation-chip-2"));
    expect(screen.getByTestId("citation-detail-card").textContent).toContain(
      "Workflow Determinism & Human Approval Patterns",
    );

    await waitFor(
      () => {
        expect(
          screen.getAllByTestId("thinking-panel")[0].textContent,
        ).toContain("Completed");
      },
      { timeout: 3000 },
    );

    // 2. Switch to Code tool and submit prompt -> DiffTable + ApprovalCard
    fireEvent.click(screen.getByTestId("composer-tools-btn"));
    fireEvent.click(screen.getByTestId("composer-tool-code"));
    const input2 = screen.getByLabelText("Message NEXORA");
    fireEvent.change(input2, {
      target: { value: "Build a typed workspace planner" },
    });
    fireEvent.keyDown(input2, { key: "Enter", shiftKey: false });

    await waitFor(
      () => {
        expect(screen.getByTestId("tool-execution-code")).toBeTruthy();
        expect(screen.getByTestId("diff-table")).toBeTruthy();
      },
      { timeout: 3000 },
    );

    const approveBtn = document.querySelector(
      '[data-testid^="approval-approve-"]',
    ) as HTMLButtonElement;
    expect(approveBtn).toBeTruthy();
    fireEvent.click(approveBtn);
    const statusBadge = document.querySelector(
      '[data-testid^="approval-status-"]',
    );
    expect(statusBadge?.textContent).toContain("Approved (Local UI State)");
  });

  it("supports upgraded ImageGenerationPanel with 8 styles, advanced parameters, compare variations, and Escape lightbox close", async () => {
    const { ImageGenerationPanel } = await import(
      "@/components/dashboard/chat/image-generation-panel"
    );

    render(
      <ImageGenerationPanel
        initialPrompt="Obsidian studio architecture"
        onClose={vi.fn()}
        onOpenArtifact={vi.fn()}
      />,
    );

    // Verify all 8 style presets exist
    const styleOptions = Array.from(
      screen.getByLabelText("Style").querySelectorAll("option"),
    ).map((o) => o.textContent);
    expect(styleOptions).toEqual([
      "Photorealistic",
      "Editorial",
      "Cinematic",
      "Minimalist",
      "Architectural",
      "Illustration",
      "Abstract",
      "Product Photography",
    ]);

    // Toggle advanced parameters
    fireEvent.click(screen.getByTestId("image-advanced-toggle"));
    expect(screen.getByTestId("image-advanced-panel")).toBeTruthy();
    expect(screen.getByLabelText(/Guidance Scale/i)).toBeTruthy();

    // Generate 2 new previews -> Compare Variations becomes available
    fireEvent.click(screen.getByTestId("image-generate-btn"));
    await waitFor(() => {
      expect(screen.getByTestId("image-compare-toggle")).toBeTruthy();
    });
    fireEvent.click(screen.getByTestId("image-compare-toggle"));
    expect(screen.getByTestId("image-compare-view")).toBeTruthy();

    // Open lightbox and dismiss with Escape
    const thumbBtn = screen.getAllByRole("button", {
      name: /Open lightbox for/i,
    })[0];
    fireEvent.click(thumbBtn);
    expect(screen.getByTestId("image-lightbox")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByTestId("image-lightbox")).toBeNull();
  });
});
