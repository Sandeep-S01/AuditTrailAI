import test from "node:test";
import assert from "node:assert/strict";

import {
  assertDatabaseEnv,
  assertServerEnv,
  getRuntimeConfigStatus,
} from "./env.ts";

test("getRuntimeConfigStatus reports required configuration gaps", () => {
  assert.deepEqual(
    getRuntimeConfigStatus({
      DATABASE_URL: "",
      CLERK_SECRET_KEY: "sk_test_123",
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: undefined,
      NODE_ENV: "development",
    }),
    {
      missingRequired: ["DATABASE_URL", "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"],
      warnings: [],
    },
  );
});

test("getRuntimeConfigStatus warns when ingest origins are not configured in production", () => {
  const result = getRuntimeConfigStatus({
    DATABASE_URL: "postgres://example",
    CLERK_SECRET_KEY: "sk_test_123",
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_123",
    NODE_ENV: "production",
    ALLOWED_INGEST_ORIGINS: "",
  });

  assert.deepEqual(result.missingRequired, []);
  assert.equal(result.warnings.length, 1);
});

test("assertServerEnv throws a helpful startup error for missing required values", () => {
  assert.throws(
    () =>
      assertServerEnv({
        DATABASE_URL: "postgres://example",
      }),
    /Missing required environment variables: CLERK_SECRET_KEY, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY/,
  );
});

test("assertDatabaseEnv only requires the database connection string", () => {
  assert.doesNotThrow(() =>
    assertDatabaseEnv({
      DATABASE_URL: "postgres://example",
    }),
  );

  assert.throws(() => assertDatabaseEnv({}), /DATABASE_URL/);
});
