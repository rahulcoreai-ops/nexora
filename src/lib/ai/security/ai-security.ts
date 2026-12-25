import { AIGatewayError } from "@/lib/ai/errors/ai-error";

export const MAX_PROMPT_CHARS = 16_000;
export const MAX_HISTORY_MESSAGES = 24;

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

export function checkAIRateLimit(
  key: string,
  limit = 30,
  windowMs = 60_000,
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = rateBuckets.get(key);
  if (!existing || now >= existing.resetAt) {
    const next: RateBucket = { count: 1, resetAt: now + windowMs };
    rateBuckets.set(key, next);
    return { allowed: true, remaining: limit - 1, resetAt: next.resetAt };
  }
  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }
  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

export function resetAIRateLimitsForTests(): void {
  rateBuckets.clear();
}

const PRIVATE_HOST_RE =
  /^(localhost|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+|169\.254\.\d+\.\d+|0\.0\.0\.0|\[?::1\]?|\[?fe80:.*|\[?fc00:.*|\[?fd00:.*)$/i;

export function validateExternalUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new AIGatewayError("VALIDATION_ERROR", "Invalid URL format.");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new AIGatewayError(
      "SSRF_BLOCKED",
      "Only http and https URLs are permitted.",
    );
  }

  if (parsed.username || parsed.password) {
    throw new AIGatewayError(
      "SSRF_BLOCKED",
      "Credentials in URLs are not allowed.",
    );
  }

  if (
    PRIVATE_HOST_RE.test(parsed.hostname) ||
    parsed.hostname.endsWith(".local") ||
    parsed.hostname.endsWith(".internal")
  ) {
    throw new AIGatewayError(
      "SSRF_BLOCKED",
      "Requests to private or loopback addresses are blocked.",
    );
  }

  return parsed;
}
