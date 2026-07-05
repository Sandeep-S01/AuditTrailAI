import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  buildRiskSegments,
  getHealthStatusCopy,
  getTrendSummary,
} from "./dashboard-ui.ts";

test("buildRiskSegments returns percentages and totals for donut rendering", () => {
  assert.deepEqual(
    buildRiskSegments({ LOW: 5, MEDIUM: 3, HIGH: 4, CRITICAL: 0 }),
    {
      total: 12,
      alertTotal: 4,
      segments: [
        { key: "LOW", count: 5, percentage: 41.67 },
        { key: "MEDIUM", count: 3, percentage: 25 },
        { key: "HIGH", count: 4, percentage: 33.33 },
        { key: "CRITICAL", count: 0, percentage: 0 },
      ],
    },
  );
});

test("getTrendSummary returns human-readable summary for sparse series", () => {
  assert.deepEqual(
    getTrendSummary([
      { label: "Mon", count: 0 },
      { label: "Tue", count: 0 },
      { label: "Wed", count: 1 },
      { label: "Thu", count: 4 },
    ]),
    {
      peakLabel: "Thu",
      peakCount: 4,
      deltaFromPrevious: 3,
      direction: "up",
    },
  );
});

test("getHealthStatusCopy maps risk and alert state to dashboard subtitle copy", () => {
  assert.deepEqual(getHealthStatusCopy({ avgRiskScore: 22, alertLogs: 4 }), {
    tone: "watch",
    title: "Stable with active alerts",
    detail: "Average risk is controlled, but recent high-severity activity needs review.",
  });
});

test("buildRiskSegments keeps zero-count categories for legends", () => {
  const result = buildRiskSegments({ LOW: 0, MEDIUM: 0, HIGH: 2, CRITICAL: 0 });

  assert.equal(result.segments.length, 4);
  assert.equal(result.alertTotal, 2);
  assert.deepEqual(
    result.segments.map((segment) => segment.key),
    ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
  );
});

test("globals.css contains dashboard redesign layout classes", () => {
  const css = readFileSync("src/app/globals.css", "utf8");

  assert.match(css, /\.dashboard-hero/);
  assert.match(css, /\.dashboard-metrics-grid/);
  assert.match(css, /\.dashboard-insight-grid/);
  assert.match(css, /\.dashboard-action-grid/);
  assert.match(css, /\.logs-toolbar/);
  assert.match(css, /\.logs-summary-row/);
  assert.match(css, /\.manager-header/);
  assert.match(css, /\.manager-list/);
  assert.match(css, /\.stack-actions/);
  assert.match(css, /\.mobile-header/);
  assert.match(css, /\.sidebar-toggle/);
  assert.match(css, /@media \(max-width: 960px\)/);
});
