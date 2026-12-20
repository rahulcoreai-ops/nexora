import type { PromptLibraryTemplate } from "@/config/prompt-library";

export const LIBRARY_FAVORITES_STORAGE_KEY = "nexora:prompt-library-favorites";
export const LIBRARY_CUSTOM_STORAGE_KEY = "nexora:prompt-library-custom";
export const WORKSPACE_HANDOFF_KEY = "nexora:workspace-library-handoff";
export const PLAYGROUND_HANDOFF_KEY = "nexora:playground-library-handoff";

export interface LibraryHandoffPayload {
  title: string;
  category: string;
  prompt: string;
  transferredAt: string;
}

const EMPTY_IDS: string[] = [];
const EMPTY_CUSTOM: PromptLibraryTemplate[] = [];
const favListeners = new Set<() => void>();
const customListeners = new Set<() => void>();

let cachedFavRaw: string | null | undefined;
let cachedFavIds: string[] = EMPTY_IDS;

let cachedCustomRaw: string | null | undefined;
let cachedCustomList: PromptLibraryTemplate[] = EMPTY_CUSTOM;

function parseStringArray(raw: string | null): string[] {
  if (!raw) return EMPTY_IDS;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : EMPTY_IDS;
  } catch {
    return EMPTY_IDS;
  }
}

function parseCustomArray(raw: string | null): PromptLibraryTemplate[] {
  if (!raw) return EMPTY_CUSTOM;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is PromptLibraryTemplate =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof (item as PromptLibraryTemplate).id === "string" &&
            typeof (item as PromptLibraryTemplate).title === "string" &&
            typeof (item as PromptLibraryTemplate).prompt === "string",
        )
      : EMPTY_CUSTOM;
  } catch {
    return EMPTY_CUSTOM;
  }
}

export function getLibraryFavoritesSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(LIBRARY_FAVORITES_STORAGE_KEY);
    if (raw !== cachedFavRaw) {
      cachedFavRaw = raw;
      cachedFavIds = parseStringArray(raw);
    }
    return cachedFavIds;
  } catch {
    return cachedFavIds;
  }
}

export function getServerEmptyIds(): string[] {
  return EMPTY_IDS;
}

export function subscribeLibraryFavorites(cb: () => void): () => void {
  favListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === LIBRARY_FAVORITES_STORAGE_KEY) {
      cachedFavRaw = undefined;
      cb();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    favListeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function toggleFavoriteLibraryPrompt(id: string): string[] {
  const current = getLibraryFavoritesSnapshot();
  const exists = current.includes(id);
  const next = exists ? current.filter((x) => x !== id) : [...current, id];
  try {
    const serialized = JSON.stringify(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LIBRARY_FAVORITES_STORAGE_KEY, serialized);
    }
    cachedFavRaw = serialized;
  } catch {
    // Fallback cleanly in memory
  }
  cachedFavIds = next;
  for (const listener of favListeners) listener();
  return next;
}

export function getCustomLibrarySnapshot(): PromptLibraryTemplate[] {
  if (typeof window === "undefined") return EMPTY_CUSTOM;
  try {
    const raw = window.localStorage.getItem(LIBRARY_CUSTOM_STORAGE_KEY);
    if (raw !== cachedCustomRaw) {
      cachedCustomRaw = raw;
      cachedCustomList = parseCustomArray(raw);
    }
    return cachedCustomList;
  } catch {
    return cachedCustomList;
  }
}

export function getServerEmptyCustom(): PromptLibraryTemplate[] {
  return EMPTY_CUSTOM;
}

export function subscribeCustomLibrary(cb: () => void): () => void {
  customListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === LIBRARY_CUSTOM_STORAGE_KEY) {
      cachedCustomRaw = undefined;
      cb();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    customListeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function saveCustomLibraryPrompt(
  entry: Omit<PromptLibraryTemplate, "id" | "isUserCreated">,
): PromptLibraryTemplate {
  const created: PromptLibraryTemplate = {
    ...entry,
    id: `custom-${Date.now().toString(36)}`,
    isUserCreated: true,
  };
  const next = [created, ...getCustomLibrarySnapshot()];
  try {
    const serialized = JSON.stringify(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LIBRARY_CUSTOM_STORAGE_KEY, serialized);
    }
    cachedCustomRaw = serialized;
  } catch {
    // Fallback cleanly in memory
  }
  cachedCustomList = next;
  for (const listener of customListeners) listener();
  return created;
}

export function writeWorkspaceLibraryHandoff(
  template: Pick<PromptLibraryTemplate, "title" | "category" | "prompt">,
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: LibraryHandoffPayload = {
      title: template.title,
      category: template.category,
      prompt: template.prompt,
      transferredAt: new Date().toISOString(),
    };
    window.sessionStorage.setItem(WORKSPACE_HANDOFF_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage unavailability
  }
}

export function readWorkspaceLibraryHandoff(): LibraryHandoffPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(WORKSPACE_HANDOFF_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LibraryHandoffPayload;
  } catch {
    return null;
  }
}

export function writePlaygroundLibraryHandoff(
  template: Pick<PromptLibraryTemplate, "title" | "category" | "prompt">,
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: LibraryHandoffPayload = {
      title: template.title,
      category: template.category,
      prompt: template.prompt,
      transferredAt: new Date().toISOString(),
    };
    window.sessionStorage.setItem(PLAYGROUND_HANDOFF_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage unavailability
  }
}

export function readPlaygroundLibraryHandoff(): LibraryHandoffPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PLAYGROUND_HANDOFF_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LibraryHandoffPayload;
  } catch {
    return null;
  }
}
