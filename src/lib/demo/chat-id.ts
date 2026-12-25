const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function generateSecureUuid(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
      "",
    );
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  throw new Error("Cryptographically secure UUID generator is unavailable.");
}

/**
 * Generates a unique, cryptographically secure UUID v4 public conversation
 * identifier (e.g. `6b23e924-7f04-83ee-b264-fac28788cc07`), collision-checked.
 */
export function generatePublicChatId(
  existingIds?: ReadonlySet<string>,
): string {
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const candidate = generateSecureUuid();
    if (!existingIds || !existingIds.has(candidate)) {
      return candidate;
    }
  }
  throw new Error("Failed to generate a unique public conversation UUID.");
}

export function isValidPublicChatId(value: string): boolean {
  return UUID_V4_REGEX.test(value);
}
