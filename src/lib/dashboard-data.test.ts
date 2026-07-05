import assert from "node:assert/strict";
import test from "node:test";

import {
  buildLogFiltersFromSearchParams,
  buildLogWhereClause,
  createDailyWindows,
} from "./dashboard-data.ts";

test("buildLogFiltersFromSearchParams normalizes search, risks, agent, and page", () => {
  const filters = buildLogFiltersFromSearchParams(
    new URLSearchParams({
      q: "  bypass  ",
      agentId: "agent-1",
      risk: "high,critical,INVALID",
      page: "3",
    }),
  );

  assert.deepEqual(filters, {
    search: "bypass",
    agentId: "agent-1",
    riskLevels: ["HIGH", "CRITICAL"],
    page: 3,
    pageSize: 25,
  });
});

test("buildLogFiltersFromSearchParams falls back to defaults on invalid values", () => {
  const filters = buildLogFiltersFromSearchParams(
    new URLSearchParams({
      q: "   ",
      risk: "",
      page: "0",
    }),
  );

  assert.deepEqual(filters, {
    search: "",
    agentId: "",
    riskLevels: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
    page: 1,
    pageSize: 25,
  });
});

test("buildLogWhereClause scopes search and filters to the company", () => {
  const where = buildLogWhereClause("company-1", {
    search: "refund",
    agentId: "agent-1",
    riskLevels: ["HIGH"],
    page: 1,
    pageSize: 25,
  });

  assert.equal(where.companyId, "company-1");
  assert.deepEqual(where.riskLevel, { in: ["HIGH"] });
  assert.equal(where.agentId, "agent-1");
  assert.equal(Array.isArray(where.OR), true);
});

test("createDailyWindows returns seven chronological day windows", () => {
  const baseDate = new Date("2026-07-05T12:00:00.000Z");
  const windows = createDailyWindows(baseDate, 7);

  assert.equal(windows.length, 7);
  assert.equal(windows[0].start.getUTCDate(), 29);
  assert.equal(windows[6].end.getUTCDate(), 5);
  assert.equal(windows[0].start.getUTCHours(), 0);
  assert.equal(windows[6].end.getUTCHours(), 23);
});
