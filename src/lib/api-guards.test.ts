import assert from "node:assert/strict";
import test from "node:test";

import {
  ValidationError,
  createRateLimiter,
  parseAgentCreateBody,
  parseApiKeyCreateBody,
  parseApiKeyUpdateBody,
  parseIngestBody,
  parseSettingsBody,
} from "./api-guards.ts";

test("parseIngestBody enforces required fields and normalizes optional values", () => {
  const parsed = parseIngestBody({
    agentId: "550e8400-e29b-41d4-a716-446655440000",
    action: "run_report",
    input: "select * from logs",
    output: "done",
    riskLevel: "high",
    riskScore: "42",
    humanApproval: true,
    toolUsed: "sql",
    userRequest: "run report",
    metadata: { env: "prod" },
  });

  assert.equal(parsed.agentId, "550e8400-e29b-41d4-a716-446655440000");
  assert.equal(parsed.action, "run_report");
  assert.equal(parsed.riskLevel, "HIGH");
  assert.equal(parsed.riskScore, 42);
  assert.equal(parsed.humanApproval, true);
});

test("parseIngestBody rejects invalid risk score and empty required strings", () => {
  assert.throws(
    () =>
      parseIngestBody({
        agentId: "",
        action: "x",
        input: "a",
        output: "b",
      }),
    ValidationError,
  );

  assert.throws(
    () =>
      parseIngestBody({
        agentId: "550e8400-e29b-41d4-a716-446655440000",
        action: "run_report",
        input: "a",
        output: "b",
        riskScore: 101,
      }),
    ValidationError,
  );
});

test("route body parsers validate and normalize agent, key, and settings payloads", () => {
  assert.deepEqual(parseApiKeyCreateBody({ name: " Production Gateway " }), {
    name: "Production Gateway",
  });

  assert.deepEqual(parseApiKeyUpdateBody({ id: "abc", active: 0 }), {
    id: "abc",
    active: false,
  });

  assert.deepEqual(parseAgentCreateBody({ name: "Support", status: "inactive" }).status, "INACTIVE");
  assert.deepEqual(parseSettingsBody({ slackWebhookUrl: "   " }), { slackWebhookUrl: null });

  assert.throws(() => parseApiKeyCreateBody({ name: "" }), ValidationError);
  assert.throws(() => parseAgentCreateBody({ name: "" }), ValidationError);
});

test("rate limiter blocks after the configured limit inside the window", () => {
  const limiter = createRateLimiter({ limit: 2, windowMs: 60_000 });

  assert.equal(limiter.check("tenant-a").allowed, true);
  assert.equal(limiter.check("tenant-a").allowed, true);
  const blocked = limiter.check("tenant-a");

  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSeconds, 60);
});
