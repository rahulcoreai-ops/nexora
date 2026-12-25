import rawDataset from "@/data/demo/demo-dataset.json";
import { isValidPublicChatId } from "@/lib/demo/chat-id";
import type { DemoDataset } from "@/lib/demo/demo-data-types";

export const DEMO_DATASET_VERSION = "1.0.0";
export const DEMO_CUSTOMER_ID = "demo-customer-rahul";
export const DEMO_CUSTOMER_EMAIL = "rahul.coreai@gmail.com";

export function validateDemoDataset(candidate: unknown): DemoDataset {
  if (!candidate || typeof candidate !== "object") {
    throw new Error("Invalid demo dataset: root must be an object.");
  }
  const ds = candidate as Partial<DemoDataset>;
  if (
    typeof ds.version !== "string" ||
    !Array.isArray(ds.demoUsers) ||
    !Array.isArray(ds.conversations) ||
    !Array.isArray(ds.messages) ||
    !Array.isArray(ds.usage) ||
    !Array.isArray(ds.projects) ||
    !Array.isArray(ds.learning) ||
    !Array.isArray(ds.achievements) ||
    !Array.isArray(ds.notifications) ||
    !Array.isArray(ds.preferences) ||
    !Array.isArray(ds.subscriptions)
  ) {
    throw new Error("Invalid demo dataset: missing required top-level arrays.");
  }

  const userIds = new Set<string>();
  for (const user of ds.demoUsers) {
    if (!user.id || userIds.has(user.id)) {
      throw new Error(`Invalid or duplicate demo user id: ${user.id}`);
    }
    if (user.role === "admin") {
      throw new Error(`Demo user ${user.id} must never have admin role.`);
    }
    userIds.add(user.id);
  }

  const convOwner = new Map<string, string>();
  const publicChatIds = new Set<string>();
  for (const conv of ds.conversations) {
    if (!conv.id || convOwner.has(conv.id)) {
      throw new Error(`Invalid or duplicate conversation id: ${conv.id}`);
    }
    if (
      !conv.publicChatId ||
      !isValidPublicChatId(conv.publicChatId) ||
      publicChatIds.has(conv.publicChatId)
    ) {
      throw new Error(
        `Invalid or duplicate publicChatId on conversation ${conv.id}`,
      );
    }
    if (!userIds.has(conv.userId)) {
      throw new Error(`Conversation ${conv.id} references unknown user ${conv.userId}`);
    }
    convOwner.set(conv.id, conv.userId);
    publicChatIds.add(conv.publicChatId);
  }

  for (const msg of ds.messages) {
    const owner = convOwner.get(msg.conversationId);
    if (!owner || owner !== msg.userId) {
      throw new Error(
        `Message ${msg.id} has mismatched conversation/user ownership.`,
      );
    }
  }

  return ds as DemoDataset;
}

export const DEMO_DATASET: DemoDataset = validateDemoDataset(rawDataset);
