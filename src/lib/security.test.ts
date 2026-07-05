import test from "node:test";
import assert from "node:assert/strict";

import {
  getApiKeyLast4,
  getApiKeyLookupCandidates,
  getCorsHeaders,
  hashApiKey,
  isHashedApiKey,
  isAllowedSlackWebhookUrl,
  maskApiKey,
} from "./security.ts";

test("hashApiKey returns a stable sha256 hex digest", () => {
  const key = "at_live_1234567890abcdef";
  const first = hashApiKey(key);
  const second = hashApiKey(key);

  assert.equal(first, second);
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.notEqual(first, key);
  assert.equal(isHashedApiKey(first), true);
  assert.equal(isHashedApiKey(key), false);
});

test("api key helpers preserve only the last four characters for display", () => {
  const key = "at_live_1234567890abcdef";

  assert.equal(getApiKeyLast4(key), "cdef");
  assert.equal(maskApiKey("cdef"), "at_live_xxxxxxxxxxxxxxxxxxxxcdef");
});

test("lookup candidates support hashed lookups and legacy plaintext migration", () => {
  const key = "at_live_1234567890abcdef";

  assert.deepEqual(getApiKeyLookupCandidates(key), [hashApiKey(key), key]);
});

test("isAllowedSlackWebhookUrl only accepts official Slack webhook endpoints", () => {
  assert.equal(
    isAllowedSlackWebhookUrl("https://hooks.slack.com/services/T000/B000/secret"),
    true,
  );
  assert.equal(
    isAllowedSlackWebhookUrl("https://webhook.site/test"),
    false,
  );
  assert.equal(
    isAllowedSlackWebhookUrl("https://hooks.slack.com.example.com/services/T000/B000/secret"),
    false,
  );
});

test("getCorsHeaders only returns access-control headers for explicitly allowed origins", () => {
  assert.deepEqual(
    getCorsHeaders("https://app.example.com", ["https://app.example.com"]),
    {
      "Access-Control-Allow-Origin": "https://app.example.com",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
      Vary: "Origin",
    },
  );

  assert.deepEqual(getCorsHeaders("https://evil.example.com", ["https://app.example.com"]), {});
  assert.deepEqual(getCorsHeaders(null, ["https://app.example.com"]), {});
});
