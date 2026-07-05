import crypto from "crypto";

const API_KEY_HASH_LENGTH = 64;

export function hashApiKey(key: string): string {
  return crypto.createHash("sha256").update(key).digest("hex");
}

export function getApiKeyLast4(key: string): string {
  return key.slice(-4);
}

export function maskApiKey(last4: string): string {
  return `at_live_${"x".repeat(20)}${last4}`;
}

export function getApiKeyLookupCandidates(key: string): string[] {
  return [hashApiKey(key), key];
}

export function isAllowedSlackWebhookUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "hooks.slack.com" && url.pathname.startsWith("/services/");
  } catch {
    return false;
  }
}

export function getCorsHeaders(origin: string | null, allowedOrigins: string[]): Record<string, string> {
  if (!origin || !allowedOrigins.includes(origin)) {
    return {};
  }

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
    Vary: "Origin",
  };
}

export function isHashedApiKey(value: string): boolean {
  return /^[a-f0-9]{64}$/i.test(value) && value.length === API_KEY_HASH_LENGTH;
}
