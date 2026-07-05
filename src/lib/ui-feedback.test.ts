import test from "node:test";
import assert from "node:assert/strict";
import {
  getApiKeyStatusConfirmation,
  getMutationErrorMessage,
} from "./ui-feedback.ts";

test("getApiKeyStatusConfirmation returns revoke copy for active keys", () => {
  assert.deepEqual(getApiKeyStatusConfirmation(true), {
    title: "Revoke API key?",
    message: "AI agents using this key will immediately be blocked from ingesting logs.",
    confirmLabel: "Revoke key",
  });
});

test("getApiKeyStatusConfirmation returns enable copy for revoked keys", () => {
  assert.deepEqual(getApiKeyStatusConfirmation(false), {
    title: "Re-enable API key?",
    message: "Ingest operations using this key will resume immediately.",
    confirmLabel: "Re-enable key",
  });
});

test("getMutationErrorMessage returns a consistent user-facing fallback", () => {
  assert.equal(
    getMutationErrorMessage("agent status", "update"),
    "Unable to update agent status. Please try again.",
  );
});
