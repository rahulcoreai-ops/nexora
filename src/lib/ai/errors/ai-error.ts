export type AIGatewayErrorCode =
  | "UNAUTHORIZED"
  | "INVALID_REQUEST"
  | "PROVIDER_NOT_CONFIGURED"
  | "MODEL_UNAVAILABLE"
  | "RATE_LIMITED"
  | "TIMEOUT"
  | "PROVIDER_ERROR"
  | "VALIDATION_ERROR"
  | "SSRF_BLOCKED"
  | "APPROVAL_REQUIRED"
  | "CANCELLED";

const STATUS_BY_CODE: Record<AIGatewayErrorCode, number> = {
  UNAUTHORIZED: 401,
  INVALID_REQUEST: 400,
  VALIDATION_ERROR: 400,
  SSRF_BLOCKED: 403,
  APPROVAL_REQUIRED: 409,
  MODEL_UNAVAILABLE: 404,
  RATE_LIMITED: 429,
  TIMEOUT: 504,
  PROVIDER_NOT_CONFIGURED: 503,
  PROVIDER_ERROR: 502,
  CANCELLED: 499,
};

export function sanitizeErrorMessage(raw: string): string {
  return raw
    .replace(/\b(sk-[A-Za-z0-9_-]{8,}|AIza[A-Za-z0-9_-]{8,}|tvly-[A-Za-z0-9_-]{8,})\b/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]")
    .slice(0, 280);
}

export class AIGatewayError extends Error {
  readonly code: AIGatewayErrorCode;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(
    code: AIGatewayErrorCode,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(sanitizeErrorMessage(message));
    this.name = "AIGatewayError";
    this.code = code;
    this.status = STATUS_BY_CODE[code];
    this.details = details;
  }
}
