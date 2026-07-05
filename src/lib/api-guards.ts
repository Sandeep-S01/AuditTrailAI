import type { Prisma } from "@prisma/client";

const INGEST_RISK_LEVELS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
const AGENT_STATUSES = ["ACTIVE", "INACTIVE"] as const;

type IngestRiskLevel = (typeof INGEST_RISK_LEVELS)[number];
type AgentStatus = (typeof AGENT_STATUSES)[number];

export class ValidationError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ValidationError";
    this.status = status;
  }
}

type IngestBody = {
  agentId: string;
  action: string;
  input: string;
  output: string;
  userRequest?: string | null;
  toolUsed?: string | null;
  riskLevel?: IngestRiskLevel;
  riskScore?: number;
  humanApproval?: boolean;
  metadata?: Prisma.JsonValue;
};

type ApiKeyCreateBody = { name: string };
type ApiKeyUpdateBody = { id: string; active: boolean };
type AgentCreateBody = { name: string; description?: string | null; systemPrompt?: string | null; status: AgentStatus };
type AgentUpdateBody = { id: string; status: AgentStatus };
type SettingsBody = { slackWebhookUrl: string | null };

function ensureObject(value: unknown, message = "Request body must be a JSON object."): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ValidationError(message);
  }
  return value as Record<string, unknown>;
}

function requireTrimmedString(value: unknown, fieldName: string, maxLength: number): string {
  if (typeof value !== "string") {
    throw new ValidationError(`${fieldName} must be a string.`);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new ValidationError(`${fieldName} is required.`);
  }
  if (trimmed.length > maxLength) {
    throw new ValidationError(`${fieldName} must be ${maxLength} characters or fewer.`);
  }
  return trimmed;
}

function optionalTrimmedString(value: unknown, fieldName: string, maxLength: number): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new ValidationError(`${fieldName} must be a string.`);
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > maxLength) {
    throw new ValidationError(`${fieldName} must be ${maxLength} characters or fewer.`);
  }
  return trimmed;
}

function optionalBoolean(value: unknown, fieldName: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "boolean") return value;
  if (typeof value === "number" && (value === 0 || value === 1)) return Boolean(value);
  throw new ValidationError(`${fieldName} must be a boolean.`);
}

function parseEnumValue<T extends readonly string[]>(
  value: unknown,
  allowedValues: T,
  fieldName: string,
): T[number] {
  if (typeof value !== "string") {
    throw new ValidationError(`${fieldName} must be a string.`);
  }

  const normalized = value.trim().toUpperCase();
  if (!allowedValues.includes(normalized)) {
    throw new ValidationError(`${fieldName} must be one of: ${allowedValues.join(", ")}.`);
  }
  return normalized as T[number];
}

function optionalNumberInRange(value: unknown, fieldName: string, min: number, max: number): number | undefined {
  if (value === undefined) return undefined;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    throw new ValidationError(`${fieldName} must be a number between ${min} and ${max}.`);
  }
  return parsed;
}

function optionalJsonValue(value: unknown, fieldName: string): Prisma.JsonValue | undefined {
  if (value === undefined) return undefined;
  try {
    return JSON.parse(JSON.stringify(value)) as Prisma.JsonValue;
  } catch {
    throw new ValidationError(`${fieldName} must be valid JSON data.`);
  }
}

export function parseIngestBody(value: unknown): IngestBody {
  const body = ensureObject(value);
  return {
    agentId: requireTrimmedString(body.agentId, "agentId", 128),
    action: requireTrimmedString(body.action, "action", 120),
    input: requireTrimmedString(body.input, "input", 20_000),
    output: requireTrimmedString(body.output, "output", 20_000),
    userRequest: optionalTrimmedString(body.userRequest, "userRequest", 20_000),
    toolUsed: optionalTrimmedString(body.toolUsed, "toolUsed", 200),
    riskLevel: body.riskLevel === undefined ? undefined : parseEnumValue(body.riskLevel, INGEST_RISK_LEVELS, "riskLevel"),
    riskScore: optionalNumberInRange(body.riskScore, "riskScore", 0, 100),
    humanApproval: optionalBoolean(body.humanApproval, "humanApproval"),
    metadata: optionalJsonValue(body.metadata, "metadata"),
  };
}

export function parseApiKeyCreateBody(value: unknown): ApiKeyCreateBody {
  const body = ensureObject(value);
  return {
    name: requireTrimmedString(body.name, "Key name", 120),
  };
}

export function parseApiKeyUpdateBody(value: unknown): ApiKeyUpdateBody {
  const body = ensureObject(value);
  return {
    id: requireTrimmedString(body.id, "Key ID", 128),
    active: optionalBoolean(body.active, "active") ?? (() => {
      throw new ValidationError("active is required.");
    })(),
  };
}

export function parseAgentCreateBody(value: unknown): AgentCreateBody {
  const body = ensureObject(value);
  return {
    name: requireTrimmedString(body.name, "Agent name", 120),
    description: optionalTrimmedString(body.description, "description", 500),
    systemPrompt: optionalTrimmedString(body.systemPrompt, "systemPrompt", 10_000),
    status: body.status === undefined ? "ACTIVE" : parseEnumValue(body.status, AGENT_STATUSES, "status"),
  };
}

export function parseAgentUpdateBody(value: unknown): AgentUpdateBody {
  const body = ensureObject(value);
  return {
    id: requireTrimmedString(body.id, "Agent ID", 128),
    status: parseEnumValue(body.status, AGENT_STATUSES, "status"),
  };
}

export function parseSettingsBody(value: unknown): SettingsBody {
  const body = ensureObject(value);
  return {
    slackWebhookUrl: optionalTrimmedString(body.slackWebhookUrl, "slackWebhookUrl", 500) ?? null,
  };
}

type RateLimiterConfig = { limit: number; windowMs: number };
type RateLimiterResult = { allowed: boolean; retryAfterSeconds: number };

export function createRateLimiter({ limit, windowMs }: RateLimiterConfig) {
  const hits = new Map<string, number[]>();

  return {
    check(key: string): RateLimiterResult {
      const now = Date.now();
      const windowStart = now - windowMs;
      const nextHits = (hits.get(key) ?? []).filter((timestamp) => timestamp > windowStart);

      if (nextHits.length >= limit) {
        const retryAfterSeconds = Math.max(1, Math.ceil((nextHits[0] + windowMs - now) / 1000));
        hits.set(key, nextHits);
        return { allowed: false, retryAfterSeconds };
      }

      nextHits.push(now);
      hits.set(key, nextHits);
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
